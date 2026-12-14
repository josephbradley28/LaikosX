const { expect } = require("chai");
const { ethers } = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-network-helpers");

const ETHEREUM_EID = 30101;
const BASE_EID = 30184;
const FIXED_SUPPLY = ethers.parseEther("8231613070");
const AMOUNT = ethers.parseEther("100.25");

function peerAddress(address) {
  return ethers.zeroPadValue(address, 32);
}

async function setupRoute() {
  const [owner, delegate, recipient] = await ethers.getSigners();
  const sourceEndpoint = await ethers.deployContract("LocalOFTEndpoint");
  const baseEndpoint = await ethers.deployContract("LocalOFTEndpoint");
  const token = await ethers.deployContract("Laikos");
  const adapter = await ethers.deployContract("LaikosOFTAdapter", [
    await token.getAddress(),
    await sourceEndpoint.getAddress(),
    delegate.address
  ]);
  const base = await ethers.deployContract("LaikosOFT", [
    "Ley Koin",
    "LEY",
    await baseEndpoint.getAddress(),
    delegate.address
  ]);

  await adapter.connect(delegate).setPeer(BASE_EID, peerAddress(await base.getAddress()));
  await base.connect(delegate).setPeer(ETHEREUM_EID, peerAddress(await adapter.getAddress()));

  return { owner, delegate, recipient, sourceEndpoint, baseEndpoint, token, adapter, base };
}

async function sendPacket(oft, sender, endpoint, dstEid, recipient, amount = AMOUNT, minimum = amount) {
  const parameters = [dstEid, peerAddress(recipient), amount, minimum, "0x", "0x", "0x"];
  const { nativeFee, lzTokenFee } = await oft.quoteSend(parameters, false);
  const transaction = await oft.connect(sender).send(parameters, [nativeFee, lzTokenFee], sender.address);
  const receipt = await transaction.wait();
  const packet = receipt.logs.find((log) => log.topics[0] === endpoint.interface.getEvent("PacketSent").topicHash);
  return endpoint.interface.parseLog(packet).args;
}

describe("Ethereum to Base LEY contract flow", function () {
  it("initialises the adapter and zero-supply satellite with the assigned owner and delegate", async function () {
    const { owner, delegate, sourceEndpoint, baseEndpoint, token, adapter, base } = await loadFixture(setupRoute);
    expect(await adapter.token()).to.equal(await token.getAddress());
    expect(await token.totalSupply()).to.equal(FIXED_SUPPLY);
    expect(await base.totalSupply()).to.equal(0n);
    expect(await base.symbol()).to.equal("LEY");
    expect(await base.decimals()).to.equal(await token.decimals());
    expect(await adapter.owner()).to.equal(delegate.address);
    expect(await base.owner()).to.equal(delegate.address);
    expect(await sourceEndpoint.delegates(await adapter.getAddress())).to.equal(delegate.address);
    expect(await baseEndpoint.delegates(await base.getAddress())).to.equal(delegate.address);
    await expect(adapter.connect(owner).setPeer(BASE_EID, ethers.ZeroHash))
      .to.be.revertedWithCustomError(adapter, "OwnableUnauthorizedAccount").withArgs(owner.address);
  });

  it("escrows and mints outbound, then burns and releases on return", async function () {
    const { owner, recipient, sourceEndpoint, baseEndpoint, token, adapter, base } = await loadFixture(setupRoute);
    await token.approve(await adapter.getAddress(), AMOUNT);
    const outbound = await sendPacket(adapter, owner, sourceEndpoint, BASE_EID, recipient.address);
    expect(outbound.receiver).to.equal(peerAddress(await base.getAddress()));
    expect(await token.balanceOf(await adapter.getAddress())).to.equal(AMOUNT);

    await baseEndpoint.deliver(await base.getAddress(), [
      ETHEREUM_EID, peerAddress(outbound.sender), outbound.nonce
    ], outbound.guid, outbound.payload);
    expect(await base.balanceOf(recipient.address)).to.equal(AMOUNT);
    expect(await base.totalSupply()).to.equal(await token.balanceOf(await adapter.getAddress()));

    const inbound = await sendPacket(base, recipient, baseEndpoint, ETHEREUM_EID, owner.address);
    expect(inbound.receiver).to.equal(peerAddress(await adapter.getAddress()));
    expect(await base.totalSupply()).to.equal(0n);
    await sourceEndpoint.deliver(await adapter.getAddress(), [
      BASE_EID, peerAddress(inbound.sender), inbound.nonce
    ], inbound.guid, inbound.payload);
    expect(await token.balanceOf(await adapter.getAddress())).to.equal(0n);
    expect(await token.balanceOf(owner.address)).to.equal(FIXED_SUPPLY);
    expect(await token.totalSupply()).to.equal(FIXED_SUPPLY);
  });

  it("rejects direct delivery and packets from an untrusted peer", async function () {
    const { owner, recipient, sourceEndpoint, baseEndpoint, token, adapter, base } = await loadFixture(setupRoute);
    await token.approve(await adapter.getAddress(), AMOUNT);
    const packet = await sendPacket(adapter, owner, sourceEndpoint, BASE_EID, recipient.address);
    const correctOrigin = [ETHEREUM_EID, peerAddress(packet.sender), packet.nonce];

    await expect(base.lzReceive(correctOrigin, packet.guid, packet.payload, owner.address, "0x"))
      .to.be.revertedWithCustomError(base, "OnlyEndpoint").withArgs(owner.address);
    const wrongPeer = peerAddress(owner.address);
    await expect(baseEndpoint.deliver(await base.getAddress(), [ETHEREUM_EID, wrongPeer, packet.nonce],
      packet.guid, packet.payload))
      .to.be.revertedWithCustomError(base, "OnlyPeer").withArgs(ETHEREUM_EID, wrongPeer);
    expect(await base.totalSupply()).to.equal(0n);
  });

  it("preserves escrow when delivery fails and credits the recipient after the peer is corrected", async function () {
    const { owner, delegate, recipient, sourceEndpoint, baseEndpoint, token, adapter, base } = await loadFixture(setupRoute);
    const adapterAddress = await adapter.getAddress();
    const baseAddress = await base.getAddress();
    await base.connect(delegate).setPeer(ETHEREUM_EID, peerAddress(delegate.address));
    await token.approve(adapterAddress, AMOUNT);

    const packet = await sendPacket(adapter, owner, sourceEndpoint, BASE_EID, recipient.address);
    const origin = [ETHEREUM_EID, peerAddress(packet.sender), packet.nonce];
    await expect(baseEndpoint.deliver(baseAddress, origin, packet.guid, packet.payload))
      .to.be.revertedWithCustomError(base, "OnlyPeer").withArgs(ETHEREUM_EID, peerAddress(adapterAddress));
    expect(await token.balanceOf(adapterAddress)).to.equal(AMOUNT);
    expect(await base.totalSupply()).to.equal(0n);

    await base.connect(delegate).setPeer(ETHEREUM_EID, peerAddress(adapterAddress));
    await baseEndpoint.deliver(baseAddress, origin, packet.guid, packet.payload);
    expect(await token.balanceOf(owner.address)).to.equal(FIXED_SUPPLY - AMOUNT);
    expect(await token.balanceOf(adapterAddress)).to.equal(AMOUNT);
    expect(await base.balanceOf(recipient.address)).to.equal(AMOUNT);
    expect(await base.totalSupply()).to.equal(AMOUNT);
  });

  it("keeps unbridgeable precision in the sender's balance and enforces the minimum received", async function () {
    const { owner, recipient, sourceEndpoint, baseEndpoint, token, adapter, base } = await loadFixture(setupRoute);
    // LEY has 18 local decimals. The bridge carries 6 shared decimals.
    const requested = AMOUNT + ethers.parseUnits("0.000000999999", 18);
    const adapterAddress = await adapter.getAddress();
    await token.approve(adapterAddress, requested);

    const strictMinimum = [BASE_EID, peerAddress(recipient.address), requested, requested, "0x", "0x", "0x"];
    await expect(adapter.send(strictMinimum, [0n, 0n], owner.address))
      .to.be.revertedWithCustomError(adapter, "SlippageExceeded").withArgs(AMOUNT, requested);
    expect(await token.balanceOf(owner.address)).to.equal(FIXED_SUPPLY);
    expect(await token.balanceOf(adapterAddress)).to.equal(0n);
    expect(await token.allowance(owner.address, adapterAddress)).to.equal(requested);

    const packet = await sendPacket(adapter, owner, sourceEndpoint, BASE_EID, recipient.address, requested, AMOUNT);
    await baseEndpoint.deliver(await base.getAddress(), [
      ETHEREUM_EID, peerAddress(packet.sender), packet.nonce
    ], packet.guid, packet.payload);
    expect(await token.balanceOf(owner.address)).to.equal(FIXED_SUPPLY - AMOUNT);
    expect(await token.balanceOf(adapterAddress)).to.equal(AMOUNT);
    expect(await base.balanceOf(recipient.address)).to.equal(AMOUNT);
    expect(await base.totalSupply()).to.equal(AMOUNT);
  });
});
