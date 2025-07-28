
const { ethers } = require("hardhat");
require("dotenv").config();

async function checkWalletBalances() {
  const walletAddress = "0x6250dF78fe66559a24A11C83c0ae37645C7A088e";
  console.log(`💰 Checking wallet balances for ${walletAddress} across networks...\n`);
  
  const networks = [
    { name: "Polygon", rpc: "https://polygon-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2", symbol: "MATIC", minBalance: "0.5" },
    { name: "Base", rpc: "https://base-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2", symbol: "ETH", minBalance: "0.005" },
    { name: "BSC", rpc: "https://bnb-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2", symbol: "BNB", minBalance: "0.01" },
    { name: "Arbitrum", rpc: "https://arb-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2", symbol: "ETH", minBalance: "0.003" },
    { name: "Avalanche", rpc: "https://avax-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2", symbol: "AVAX", minBalance: "0.1" }
  ];
  
  for (const network of networks) {
    try {
      const provider = new ethers.JsonRpcProvider(network.rpc);
      const balance = await provider.getBalance(walletAddress);
      const balanceFormatted = ethers.formatEther(balance);
      
      const isEnough = parseFloat(balanceFormatted) >= parseFloat(network.minBalance);
      const status = isEnough ? "✅" : "❌";
      
      console.log(`${status} ${network.name}: ${balanceFormatted} ${network.symbol} (min: ${network.minBalance})`);
    } catch (error) {
      console.log(`❌ ${network.name}: Connection failed`);
    }
  }
  
  console.log("\n📋 Next Steps:");
  console.log("1. Ensure you have sufficient balances above");
  console.log("2. Deploy to lowest-cost networks first (Polygon, BSC)");
  console.log("3. Use 'Deploy All Networks' workflow for batch deployment");
}

checkWalletBalances();
