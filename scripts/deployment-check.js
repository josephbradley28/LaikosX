
const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
  console.log("🔍 Checking deployment readiness...");
  
  // Check environment variables
  if (!process.env.PRIVATE_KEY || process.env.PRIVATE_KEY === 'your_wallet_private_key_here') {
    console.error("❌ PRIVATE_KEY not set in environment variables");
    process.exit(1);
  }
  
  console.log("✅ PRIVATE_KEY is configured");
  
  try {
    // Check wallet connection
    const [deployer] = await ethers.getSigners();
    console.log("👤 Deployer address:", deployer.address);
    
    const balance = await ethers.provider.getBalance(deployer.address);
    console.log("💰 Balance:", ethers.formatEther(balance), "ETH");
    
    if (balance < ethers.parseEther("0.01")) {
      console.warn("⚠️ Warning: Low balance! Need at least 0.01 ETH for deployment");
    } else {
      console.log("✅ Sufficient balance for deployment");
    }
    
    // Check network
    const network = await ethers.provider.getNetwork();
    console.log("🌐 Network:", network.name, "Chain ID:", network.chainId);
    
    console.log("✅ Deployment readiness check completed");
    
  } catch (error) {
    console.error("❌ Deployment check failed:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Check failed:", error);
    process.exit(1);
  });
