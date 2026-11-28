const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
  console.log("Checking deployment readiness...");

  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey || privateKey === "your_wallet_private_key_without_0x" || privateKey === "your_wallet_private_key_here") {
    throw new Error("PRIVATE_KEY is missing or still a placeholder in your local .env file.");
  }

  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer signer is available. Check PRIVATE_KEY and network configuration.");

  const network = await ethers.provider.getNetwork();
  console.log("Network:", network.name, "Chain ID:", network.chainId.toString());
  console.log("Deployer address:", deployer.address);

  if (network.chainId === 1n && process.env.ALLOW_MAINNET_DEPLOYMENT !== "true") {
    throw new Error("Mainnet deployment is disabled. Set ALLOW_MAINNET_DEPLOYMENT=true only after reviewing the deployment plan.");
  }

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Native balance:", ethers.formatEther(balance));
  if (balance === 0n) throw new Error("Deployer has no native balance for transaction fees.");

  console.log("Deployment readiness check completed.");
}

main().catch((error) => {
  console.error("Deployment check failed:", error.message);
  process.exitCode = 1;
});
