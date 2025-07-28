const { ethers } = require("hardhat");
require("dotenv").config();

async function main() {
  const [deployer] = await ethers.getSigners();
  const network = await ethers.provider.getNetwork();

  console.log("🌐 Deploying Universal Laikos (LEY) Token");
  console.log("==========================================");
  console.log("📍 Network:", network.name, `(Chain ID: ${network.chainId})`);
  console.log("👤 Deployer:", deployer.address);

  // For now, use a placeholder LayerZero endpoint
  // These will be updated when LayerZero v2 is fully deployed
  const lzEndpoint = "0x1a44076050125825900e736c501f859c50fE728c";

  console.log("🔗 LayerZero Endpoint:", lzEndpoint);

  // Check if we have enough balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Deployer Balance:", ethers.formatEther(balance), "ETH");

  // Deploy the universal token
  const LaikosOFT = await ethers.getContractFactory("LaikosOFT");

  console.log("🚀 Deploying contract...");

  const laikos = await LaikosOFT.deploy(
    "Laikos",           // name
    "LEY",              // symbol  
    lzEndpoint,         // LayerZero endpoint
    deployer.address    // delegate (owner)
  );

  await laikos.waitForDeployment();
  const contractAddress = await laikos.getAddress();

  console.log("✅ Universal Laikos deployed successfully!");
  console.log("📄 Contract Address:", contractAddress);
  console.log("🪙 Total Supply: 8,231,613,070 LEY");
  console.log("🌐 Cross-chain enabled via LayerZero");

  // Verify total supply
  const totalSupply = await laikos.totalSupply();
  const formattedSupply = ethers.formatEther(totalSupply);

  console.log("✅ Verified Total Supply:", formattedSupply, "LEY");
  console.log("👑 Owner:", await laikos.owner());

  // Save deployment info
  const deploymentInfo = {
    network: network.name,
    chainId: network.chainId,
    contractAddress: contractAddress,
    totalSupply: formattedSupply,
    layerZeroEndpoint: lzEndpoint,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    isUniversal: true
  };

  console.log("\n📋 Deployment Summary:");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  return deploymentInfo;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });