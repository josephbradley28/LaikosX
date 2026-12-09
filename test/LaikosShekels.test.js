const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Laikos Shekels prototype", function () {
  it("issues the exact fixed supply to the specified treasury", async function () {
    const [deployer, treasury] = await ethers.getSigners();
    const token = await ethers.deployContract("LaikosShekels", [treasury.address]);
    const initialSupply = ethers.parseUnits("20072026000000", 18);

    expect(await token.name()).to.equal("Laikos Shekels");
    expect(await token.symbol()).to.equal("SHKL");
    expect(await token.decimals()).to.equal(18n);
    expect(await token.totalSupply()).to.equal(initialSupply);
    expect(await token.balanceOf(treasury.address)).to.equal(initialSupply);
    expect(await token.balanceOf(deployer.address)).to.equal(0n);
    expect(token.interface.hasFunction("mint")).to.equal(false);
    expect(token.interface.hasFunction("owner")).to.equal(false);
  });

  it("rejects the zero address as treasury", async function () {
    const factory = await ethers.getContractFactory("LaikosShekels");

    await expect(factory.deploy(ethers.ZeroAddress))
      .to.be.revertedWithCustomError(factory, "ERC20InvalidReceiver")
      .withArgs(ethers.ZeroAddress);
  });

  it("preserves supply when the treasury transfers tokens", async function () {
    const [, treasury, recipient] = await ethers.getSigners();
    const token = await ethers.deployContract("LaikosShekels", [treasury.address]);
    const initialSupply = await token.totalSupply();
    const amount = ethers.parseUnits("25", 18);

    await expect(token.connect(treasury).transfer(recipient.address, amount))
      .to.changeTokenBalances(token, [treasury, recipient], [-amount, amount]);
    expect(await token.totalSupply()).to.equal(initialSupply);
  });
});
