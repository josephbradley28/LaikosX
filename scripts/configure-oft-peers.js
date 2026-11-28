const { ethers, network: hardhatNetwork } = require("hardhat");
require("dotenv").config();

const ABI = [
  "function owner() view returns (address)",
  "function peers(uint32 eid) view returns (bytes32)",
  "function setPeer(uint32 eid, bytes32 peer)"
];

async function main() {
  const contractAddress = process.env.OFT_CONTRACT_ADDRESS;
  const localEidText = process.env.OFT_LOCAL_ENDPOINT_ID;
  const peersText = process.env.OFT_PEERS_JSON;
  if (!contractAddress || !ethers.isAddress(contractAddress)) {
    throw new Error("Set OFT_CONTRACT_ADDRESS to the adapter or OFT deployed on this network.");
  }
  if (!localEidText || !/^\\d+$/.test(localEidText)) {
    throw new Error("Set OFT_LOCAL_ENDPOINT_ID to this chain's LayerZero endpoint ID (EID), not its EVM chain ID.");
  }
  if (!peersText) throw new Error("Set OFT_PEERS_JSON to a JSON object mapping remote LayerZero EIDs to peer contract addresses.");

  const localEid = BigInt(localEidText);
  const peers = JSON.parse(peersText);
  if (!peers || Array.isArray(peers) || typeof peers !== "object" || Object.keys(peers).length === 0) {
    throw new Error('OFT_PEERS_JSON must be a non-empty JSON object, for example {"30101":"0x..."}.');
  }
  const entries = Object.entries(peers);
  for (const [eidText, address] of entries) {
    if (!/^\\d+$/.test(eidText) || BigInt(eidText) === 0n || BigInt(eidText) === localEid) {
      throw new Error("Invalid remote LayerZero EID: " + eidText);
    }
    if (!ethers.isAddress(address)) throw new Error("Invalid peer address for EID " + eidText);
  }

  const [signer] = await ethers.getSigners();
  if (!signer) throw new Error("No signer is configured for this network.");
  const contract = new ethers.Contract(contractAddress, ABI, signer);
  const owner = await contract.owner();
  if (owner.toLowerCase() !== signer.address.toLowerCase()) {
    throw new Error("Signer " + signer.address + " is not the owner " + owner + "; only the owner can configure peers.");
  }

  console.log("Network:", hardhatNetwork.name, "EVM chain ID:", (await ethers.provider.getNetwork()).chainId.toString());
  console.log("Local LayerZero EID:", localEid.toString());
  for (const [eidText, address] of entries) {
    const peer = ethers.zeroPadValue(address, 32);
    const existing = await contract.peers(BigInt(eidText));
    if (existing.toLowerCase() === peer.toLowerCase()) {
      console.log("Peer " + eidText + " is already configured.");
      continue;
    }
    console.log("Setting peer for remote EID " + eidText + " to " + address + "...");
    const tx = await contract.setPeer(BigInt(eidText), peer);
    console.log("Transaction:", tx.hash);
    await tx.wait();
    console.log("Confirmed peer for EID " + eidText + ".");
  }
  console.log("Peer setup finished. Configure and verify route security settings separately on both chains before transferring tokens.");
}

main().catch((error) => {
  console.error("LayerZero peer setup failed:", error.message);
  process.exitCode = 1;
});
