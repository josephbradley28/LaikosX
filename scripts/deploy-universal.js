const { ethers, network: hardhatNetwork } = require("hardhat");
require("dotenv").config();

const TOTAL_SUPPLY = ethers.parseUnits("8231613070", 18);

async function main() {
  const { chainId } = await ethers.provider.getNetwork();

  if (chainId === 1n && process.env.ALLOW_MAINNET_DEPLOYMENT !== "true") {
    throw new Error(
      "Mainnet deployment is disabled by default. Set ALLOW_MAINNET_DEPLOYMENT=true only after reviewing the deployment plan."
    );
  }

  if (!process.env.PRIVATE_KEY || process.env.PRIVATE_KEY === "your_wallet_private_key_without_0x") {
    throw new Error("Set PRIVATE_KEY in your local .env file before deploying.");
  }

  const endpoint = process.env.OFT_ENDPOINT_ADDRESS;
  if (!endpoint || !ethers.isAddress(endpoint)) {
    throw new Error("Set OFT_ENDPOINT_ADDRESS to the verified LayerZero endpoint for this network.");
  }

  const delegate = process.env.OFT_DELEGATE_ADDRESS;
  if (!delegate || !ethers.isAddress(delegate)) {
    throw new Error("Set OFT_DELEGATE_ADDRESS to the intended LayerZero delegate.");
  }

  const configuredSupplyChain = process.env.OFT_SUPPLY_CHAIN_ID;
  if (!configuredSupplyChain || !/^\d+$/.test(configuredSupplyChain)) {
    throw new Error("Set OFT_SUPPLY_CHAIN_ID to the single chain that will hold the initial supply.");
  }

  const mintFlag = process.env.OFT_MINT_INITIAL_SUPPLY;
  if (mintFlag !== "true" && mintFlag !== "false") {
    throw new Error("Set OFT_MINT_INITIAL_SUPPLY explicitly to true or false.");
  }

  const supplyChainId = BigInt(configuredSupplyChain);
  const isSupplyChain = chainId === supplyChainId;
  const shouldMint = mintFlag === "true";
  if (shouldMint !== isSupplyChain) {
    throw new Error(
      "Supply-chain mismatch: mint the initial supply only on OFT_SUPPLY_CHAIN_ID, and use false on every satellite chain."
    );
  }

  const initialSupply = shouldMint ? TOTAL_SUPPLY : 0n;
  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error("No deployer signer is configured for this network.");
  }

  console.log("Deploying Laikos OFT...");
  console.log("Network:", hardhatNetwork.name, "Chain ID:", chainId.toString());
  console.log("Deployer:", deployer.address);
  console.log("Delegate:", delegate);
  console.log("Initial supply on this chain:", ethers.formatUnits(initialSupply, 18), "LEY");

  const LaikosOFT = await ethers.getContractFactory("LaikosOFT");
  const laikos = await LaikosOFT.deploy("Laikos", "LEY", endpoint, delegate, initialSupply);
  await laikos.waitForDeployment();

  const contractAddress = await laikos.getAddress();
  const totalSupply = await laikos.totalSupply();
  if (totalSupply !== initialSupply) {
    throw new Error("Post-deployment supply does not match the configured initial supply.");
  }

  const deploymentInfo = {
    network: hardhatNetwork.name,
    chainId: chainId.toString(),
    contractAddress,
    totalSupply: ethers.formatUnits(totalSupply, 18),
    layerZeroEndpoint: endpoint,
    delegate,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    isSupplyChain
  };

  console.log("OFT deployment confirmed:");
  console.log(JSON.stringify(deploymentInfo, null, 2));
  return deploymentInfo;
}

main().catch((error) => {
  console.error("OFT deployment failed:", error);
  process.exitCode = 1;
});
