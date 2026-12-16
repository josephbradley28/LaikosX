const { ethers, network: hardhatNetwork } = require("hardhat");
const routes = require("./base-route.json");
require("dotenv").config();

const EXPECTED_TOTAL_SUPPLY = ethers.parseUnits("8231613070", 18);
const TOKEN_ABI = [
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)"
];

async function main() {
  const { chainId } = await ethers.provider.getNetwork();
  const rehearsal = chainId === BigInt(routes.testnet.source.chainId);
  const route = rehearsal ? routes.testnet : routes.mainnet;
  const approvalFlag = rehearsal ? "ALLOW_TESTNET_DEPLOYMENT" : "ALLOW_MAINNET_DEPLOYMENT";
  if (chainId !== BigInt(route.source.chainId)) {
    throw new Error("The source adapter is restricted to Ethereum Mainnet and Ethereum Sepolia.");
  }
  if (process.env[approvalFlag] !== "true") {
    throw new Error(route.source.name + " deployment is blocked. Enable " + approvalFlag + " only after review.");
  }

  const tokenAddress = process.env.LAIKOS_TOKEN_ADDRESS;
  if (!tokenAddress || !ethers.isAddress(tokenAddress) || tokenAddress.toLowerCase() !== route.source.token.toLowerCase()) {
    throw new Error("LAIKOS_TOKEN_ADDRESS must match the recorded LEY contract on " + route.source.name + ".");
  }
  const tokenCode = await ethers.provider.getCode(tokenAddress);
  if (tokenCode === "0x") throw new Error("No contract code exists at LAIKOS_TOKEN_ADDRESS on this network.");

  const token = new ethers.Contract(tokenAddress, TOKEN_ABI, ethers.provider);
  const [decimals, totalSupply] = await Promise.all([token.decimals(), token.totalSupply()]);
  if (decimals !== 18n && decimals !== 18) throw new Error("The existing LEY contract does not report 18 decimals.");
  if (totalSupply !== EXPECTED_TOTAL_SUPPLY) throw new Error("The existing LEY contract supply does not match the expected fixed supply.");

  const endpoint = process.env.OFT_ENDPOINT_ADDRESS;
  const delegate = process.env.OFT_DELEGATE_ADDRESS;
  if (!endpoint || !ethers.isAddress(endpoint) || endpoint.toLowerCase() !== route.source.endpoint.toLowerCase()) {
    throw new Error("OFT_ENDPOINT_ADDRESS must match the verified LayerZero endpoint on " + route.source.name + ".");
  }
  const endpointContract = new ethers.Contract(endpoint, ["function eid() view returns (uint32)"], ethers.provider);
  if (await endpointContract.eid() !== BigInt(route.source.eid)) {
    throw new Error("The LayerZero endpoint reported an unexpected endpoint ID.");
  }
  if (!delegate || !ethers.isAddress(delegate) || delegate === ethers.ZeroAddress) {
    throw new Error("Set OFT_DELEGATE_ADDRESS to the intended owner/delegate, preferably a reviewed multisig.");
  }

  const [deployer] = await ethers.getSigners();
  if (!deployer) throw new Error("No deployer signer is configured.");

  console.log("Deploying the one Laikos source adapter...");
  console.log("Network:", hardhatNetwork.name, "Chain ID:", chainId.toString());
  console.log("Existing LEY token:", tokenAddress);
  console.log("Delegate:", delegate);

  const Adapter = await ethers.getContractFactory("LaikosOFTAdapter");
  const adapter = await Adapter.deploy(tokenAddress, endpoint, delegate);
  await adapter.waitForDeployment();

  const adapterAddress = await adapter.getAddress();
  if ((await adapter.token()).toLowerCase() !== tokenAddress.toLowerCase()) {
    throw new Error("Adapter token verification failed after deployment.");
  }

  console.log("Adapter deployed. Record this address as the Ethereum peer on every satellite chain:");
  console.log(JSON.stringify({
    network: hardhatNetwork.name,
    chainId: chainId.toString(),
    existingToken: tokenAddress,
    adapterAddress,
    endpoint,
    delegate,
    supply: ethers.formatUnits(totalSupply, 18),
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  }, null, 2));
}

main().catch((error) => {
  console.error("Adapter deployment failed:", error.message);
  process.exitCode = 1;
});
