const { ethers, network: hardhatNetwork } = require("hardhat");
require("dotenv").config();

const MAINNET_CHAIN_ID = 1n;
const EXISTING_LAIKOS_ADDRESS = "0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d";
const EXPECTED_TOTAL_SUPPLY = ethers.parseUnits("8231613070", 18);
const TOKEN_ABI = [
  "function decimals() view returns (uint8)",
  "function totalSupply() view returns (uint256)"
];

async function main() {
  const { chainId } = await ethers.provider.getNetwork();
  if (chainId !== MAINNET_CHAIN_ID) {
    throw new Error("The source adapter must be deployed once on Ethereum Mainnet (chain ID 1).");
  }
  if (process.env.ALLOW_MAINNET_DEPLOYMENT !== "true") {
    throw new Error("Mainnet deployment is blocked. Set ALLOW_MAINNET_DEPLOYMENT=true only after review.");
  }

  const tokenAddress = process.env.LAIKOS_TOKEN_ADDRESS;
  if (!tokenAddress || !ethers.isAddress(tokenAddress) || tokenAddress.toLowerCase() !== EXISTING_LAIKOS_ADDRESS.toLowerCase()) {
    throw new Error("LAIKOS_TOKEN_ADDRESS must match the existing Ethereum LEY contract address in the README.");
  }
  const tokenCode = await ethers.provider.getCode(tokenAddress);
  if (tokenCode === "0x") throw new Error("No contract code exists at LAIKOS_TOKEN_ADDRESS on this network.");

  const token = new ethers.Contract(tokenAddress, TOKEN_ABI, ethers.provider);
  const [decimals, totalSupply] = await Promise.all([token.decimals(), token.totalSupply()]);
  if (decimals !== 18n && decimals !== 18) throw new Error("The existing LEY contract does not report 18 decimals.");
  if (totalSupply !== EXPECTED_TOTAL_SUPPLY) throw new Error("The existing LEY contract supply does not match the expected fixed supply.");

  const endpoint = process.env.OFT_ENDPOINT_ADDRESS;
  const delegate = process.env.OFT_DELEGATE_ADDRESS;
  if (!endpoint || !ethers.isAddress(endpoint)) throw new Error("Set OFT_ENDPOINT_ADDRESS to the verified Ethereum LayerZero endpoint.");
  if (!delegate || !ethers.isAddress(delegate)) throw new Error("Set OFT_DELEGATE_ADDRESS to the intended owner/delegate, preferably a reviewed multisig.");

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
