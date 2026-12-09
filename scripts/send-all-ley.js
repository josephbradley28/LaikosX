
const { ethers } = require("hardhat");
require("dotenv").config();

const TOKEN_ABI = [
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function decimals() view returns (uint8)",
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)"
];
const KNOWN_LEY_ADDRESSES = {
  "1": "0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d",
  "11155111": "0x899FF3B027580d439A6789D87f673C2820Fe85Ff"
};

async function main() {
  const recipient = process.env.LEY_RECIPIENT;
  const contractAddress = process.env.LEY_TOKEN_ADDRESS;
  if (!recipient || !ethers.isAddress(recipient)) {
    throw new Error("Set LEY_RECIPIENT to the exact recipient address after independently checking it.");
  }
  if (!contractAddress || !ethers.isAddress(contractAddress)) {
    throw new Error("Set LEY_TOKEN_ADDRESS to the exact LEY token contract for the selected network.");
  }
  if (process.env.CONFIRM_SEND_ALL_LEY !== "I_UNDERSTAND") {
    throw new Error("This sends the sender's entire LEY balance. Review the network, token and recipient, then set CONFIRM_SEND_ALL_LEY=I_UNDERSTAND to proceed.");
  }

  const token = new ethers.Contract(contractAddress, TOKEN_ABI, ethers.provider);
  const [sender] = await ethers.getSigners();
  if (!sender) throw new Error("No signer is configured for this network.");
  const network = await ethers.provider.getNetwork();
  const expectedTokenAddress = KNOWN_LEY_ADDRESSES[network.chainId.toString()];
  if (!expectedTokenAddress || contractAddress.toLowerCase() !== expectedTokenAddress.toLowerCase()) {
    throw new Error("This helper only supports the project's recorded LEY addresses on Ethereum Mainnet and Sepolia. Check the contract and network before using another process.");
  }
  const code = await ethers.provider.getCode(contractAddress);
  if (code === "0x") throw new Error("No contract code exists at LEY_TOKEN_ADDRESS on the selected network.");
  const [name, symbol, decimals] = await Promise.all([token.name(), token.symbol(), token.decimals()]);
  if (name !== "Laikos" || symbol !== "LEY" || Number(decimals) !== 18) {
    throw new Error("The selected contract does not identify as the expected Ley Koin contract (on-chain Laikos, ticker LEY, 18 decimals).");
  }

  const balance = await token.balanceOf(sender.address);

  if (balance === 0n) {
    console.log("⚠️ No LEY tokens to send.");
    return;
  }

  console.log("Review the full-balance transfer before signing:");
  console.log("Chain ID:", network.chainId.toString());
  console.log("Token:", contractAddress);
  console.log("Sender:", sender.address);
  console.log("Recipient:", recipient);
  console.log("Amount:", ethers.formatUnits(balance, 18), "LEY");

  const tx = await token.connect(sender).transfer(recipient, balance);
  await tx.wait();

  console.log(`✅ Sent ${ethers.formatUnits(balance, 18)} LEY to ${recipient}`);
  console.log(`🔗 Transaction hash: ${tx.hash}`);
}

main().catch((error) => {
  console.error("❌ Transfer failed:", error);
  process.exitCode = 1;
});
