const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
  const [deployer] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();

  console.log("🔨 Deploying Laikos token...");
  console.log("📍 Network:", network.name, "Chain ID:", network.chainId);
  console.log("👤 Deployer:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Balance:", ethers.formatEther(balance), "ETH");

  // Check if we have enough balance for mainnet deployment
  if (balance < ethers.parseEther("0.05")) {
    console.warn("⚠️ Warning: Low balance for mainnet deployment!");
    console.warn("💡 Mainnet deployment typically costs 0.02-0.05 ETH");
  }

  const Laikos = await ethers.getContractFactory("Laikos");

  console.log("🚀 Deploying contract to MAINNET...");
  const laikos = await Laikos.deploy();

  console.log("⏳ Waiting for deployment confirmation...");
  await laikos.waitForDeployment();

  const contractAddress = await laikos.getAddress();
  console.log("✅ Laikos deployed to MAINNET:", contractAddress);

  // Verify deployment
  const totalSupply = await laikos.totalSupply();
  const owner = await laikos.owner();

  console.log("📊 MAINNET Contract Details:");
  console.log("   Total Supply:", ethers.formatUnits(totalSupply, 18), "LEY");
  console.log("   Owner:", owner);
  console.log("   Name:", await laikos.name());
  console.log("   Symbol:", await laikos.symbol());

  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    contractAddress: contractAddress,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    txHash: laikos.deploymentTransaction().hash
  };

  console.log("💾 MAINNET Deployment Info:", JSON.stringify(deploymentInfo, null, 2));
  console.log(`🔗 View on Etherscan: https://etherscan.io/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });