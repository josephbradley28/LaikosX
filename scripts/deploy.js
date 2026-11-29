const { ethers, network: hardhatNetwork } = require("hardhat");
require("dotenv").config();

async function main() {
  const { chainId } = await ethers.provider.getNetwork();
  if (chainId !== 11155111n) {
    throw new Error(
      "This helper deploys only to Sepolia. The existing Ethereum Mainnet LEY token must not be replaced; any new mainnet token requires a separate reviewed deployment plan."
    );
  }

  if (
    !process.env.PRIVATE_KEY ||
    process.env.PRIVATE_KEY === "your_wallet_private_key_without_0x"
  ) {
    throw new Error("Set PRIVATE_KEY in your local .env file before deploying.");
  }

  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer signer is configured for this network.");
  }

  console.log("Deploying Laikos ERC-20 token...");
  console.log("Network:", hardhatNetwork.name, "Chain ID:", chainId.toString());
  console.log("Deployer:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Balance:", ethers.formatEther(balance), "native tokens");

  if (chainId === 1n && balance < ethers.parseEther("0.05")) {
    console.warn("Warning: deployer balance is below 0.05 ETH.");
  }

  const Laikos = await ethers.getContractFactory("Laikos");
  const laikos = await Laikos.deploy();

  console.log("Waiting for deployment confirmation...");
  await laikos.waitForDeployment();

  const contractAddress = await laikos.getAddress();
  const totalSupply = await laikos.totalSupply();
  const owner = await laikos.owner();
  const transaction = laikos.deploymentTransaction();

  const deploymentInfo = {
    network: hardhatNetwork.name,
    chainId: chainId.toString(),
    contractAddress,
    deployer: deployer.address,
    totalSupply: ethers.formatUnits(totalSupply, 18),
    owner,
    timestamp: new Date().toISOString(),
    txHash: transaction ? transaction.hash : null
  };

  console.log("Deployment confirmed:");
  console.log(JSON.stringify(deploymentInfo, null, 2));

  const explorerBase = chainId === 1n
    ? "https://etherscan.io"
    : chainId === 11155111n
      ? "https://sepolia.etherscan.io"
      : null;
  if (explorerBase) {
    console.log("Explorer:", explorerBase + "/address/" + contractAddress);
  }
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
