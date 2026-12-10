const { ethers, network: hardhatNetwork } = require("hardhat");
const routes = require("./base-route.json");
require("dotenv").config();

async function main() {
  const { chainId } = await ethers.provider.getNetwork();
  if (chainId === 1n) {
    throw new Error("Ethereum must use the existing LEY token and its one LaikosOFTAdapter. Do not deploy a fresh OFT on Ethereum.");
  }

  const endpoint = process.env.OFT_ENDPOINT_ADDRESS;
  const delegate = process.env.OFT_DELEGATE_ADDRESS;
  if (!endpoint || !ethers.isAddress(endpoint)) {
    throw new Error("Set OFT_ENDPOINT_ADDRESS to the verified LayerZero endpoint for this network.");
  }
  if (!delegate || !ethers.isAddress(delegate)) {
    throw new Error("Set OFT_DELEGATE_ADDRESS to the intended owner/delegate, preferably a reviewed multisig.");
  }

  const baseTarget = Object.entries(routes).find(([, route]) => chainId === BigInt(route.destination.chainId));
  if (baseTarget) {
    const [stage, { destination }] = baseTarget;
    const approvalFlag = stage === "mainnet" ? "ALLOW_MAINNET_DEPLOYMENT" : "ALLOW_TESTNET_DEPLOYMENT";
    if (process.env[approvalFlag] !== "true") {
      throw new Error(destination.name + " deployment is blocked. Enable " + approvalFlag + " only after review.");
    }
    if (endpoint.toLowerCase() !== destination.endpoint.toLowerCase()) {
      throw new Error("OFT_ENDPOINT_ADDRESS must match the verified LayerZero endpoint on " + destination.name + ".");
    }
    const endpointContract = new ethers.Contract(endpoint, ["function eid() view returns (uint32)"], ethers.provider);
    if (await endpointContract.eid() !== BigInt(destination.eid)) {
      throw new Error("The LayerZero endpoint reported an unexpected endpoint ID.");
    }
  }

  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer signer is configured for this network.");

  console.log("Deploying a zero-supply Laikos satellite OFT...");
  console.log("Network:", hardhatNetwork.name, "EVM chain ID:", chainId.toString());
  console.log("Deployer:", deployer.address);
  console.log("Delegate:", delegate);

  const LaikosOFT = await ethers.getContractFactory("LaikosOFT");
  const laikos = await LaikosOFT.deploy("Laikos", "LEY", endpoint, delegate);
  await laikos.waitForDeployment();

  const address = await laikos.getAddress();
  const supply = await laikos.totalSupply();
  if (supply !== 0n) throw new Error("Satellite OFT must start with zero supply.");

  console.log("Satellite OFT deployed. Configure its LayerZero peer with the Ethereum adapter and configure the reciprocal route.");
  console.log(JSON.stringify({
    network: hardhatNetwork.name,
    evmChainId: chainId.toString(),
    laikosOFT: address,
    endpoint,
    delegate,
    initialSupply: ethers.formatUnits(supply, 18),
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  }, null, 2));
}

main().catch((error) => {
  console.error("Satellite OFT deployment failed:", error.message);
  process.exitCode = 1;
});
