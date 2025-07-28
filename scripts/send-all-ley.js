
const { ethers } = require("hardhat");

async function main() {
  const recipient = "0x6250dF78fe66559a24A11C83c0ae37645C7A088e";
  const contractAddress = "0x2d13cAbE811A17f9Ab97Dd9bDa9548f1E9B214Dd";

  // Connect to the deployed token contract
  const token = await ethers.getContractAt("Laikos", contractAddress);
  const [sender] = await ethers.getSigners();

  // Fetch deployer's full token balance
  const balance = await token.balanceOf(sender.address);

  if (balance === 0n) {
    console.log("⚠️ No LEY tokens to send.");
    return;
  }

  // Transfer all LEY tokens
  const tx = await token.transfer(recipient, balance);
  await tx.wait();

  console.log(`✅ Sent ${ethers.formatUnits(balance, 18)} LEY to ${recipient}`);
  console.log(`🔗 Transaction hash: ${tx.hash}`);
}

main().catch((error) => {
  console.error("❌ Transfer failed:", error);
  process.exitCode = 1;
});
