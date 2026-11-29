const { ethers } = require("hardhat");
require("dotenv").config();

const networks = [
  { name: "Polygon", rpcEnv: "POLYGON_RPC_URL", symbol: "POL", minBalance: "0.5" },
  { name: "Base", rpcEnv: "BASE_RPC_URL", symbol: "ETH", minBalance: "0.005" },
  { name: "BSC", rpcEnv: "BSC_RPC_URL", symbol: "BNB", minBalance: "0.01" },
  { name: "Arbitrum", rpcEnv: "ARBITRUM_RPC_URL", symbol: "ETH", minBalance: "0.003" },
  { name: "Avalanche", rpcEnv: "AVALANCHE_RPC_URL", symbol: "AVAX", minBalance: "0.1" }
];

async function checkWalletBalances() {
  const walletAddress = process.env.CHECK_WALLET_ADDRESS;
  if (!walletAddress || !ethers.isAddress(walletAddress)) {
    throw new Error("Set CHECK_WALLET_ADDRESS to a valid address in your local .env file.");
  }

  console.log("Checking configured wallet balances for " + walletAddress + "...\n");
  let checked = 0;

  for (const network of networks) {
    const rpcUrl = process.env[network.rpcEnv];
    if (!rpcUrl) {
      console.log("Skipped " + network.name + ": " + network.rpcEnv + " is not configured.");
      continue;
    }

    checked += 1;
    try {
      const provider = new ethers.JsonRpcProvider(rpcUrl);
      const balance = await provider.getBalance(walletAddress);
      const formatted = ethers.formatEther(balance);
      const enough = balance >= ethers.parseEther(network.minBalance);
      console.log((enough ? "OK" : "LOW") + " " + network.name + ": " + formatted + " " + network.symbol + " (guide: " + network.minBalance + ")");
      await provider.destroy();
    } catch (error) {
      console.log("Unavailable " + network.name + ": " + error.message);
    }
  }

  if (checked === 0) console.log("No checks ran. Configure one or more RPC URLs in .env.");
}

checkWalletBalances().catch((error) => {
  console.error("Wallet balance check failed:", error.message);
  process.exitCode = 1;
});
