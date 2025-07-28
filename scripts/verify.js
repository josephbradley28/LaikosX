
const hre = require("hardhat");

async function main() {
  // Replace with your actual mainnet contract address after deployment
  const contractAddress = "0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d";
  
  console.log("🔍 Verifying Laikos contract on MAINNET Etherscan...");
  console.log("📍 Contract Address:", contractAddress);
  
  if (contractAddress === "YOUR_MAINNET_CONTRACT_ADDRESS") {
    console.error("❌ Please update contractAddress with your actual mainnet deployment address");
    return;
  }
  
  try {
    await hre.run("verify:verify", {
      address: contractAddress,
      constructorArguments: [],
    });
    
    console.log("✅ Contract verified successfully on MAINNET!");
    console.log(`🔗 View on Etherscan: https://etherscan.io/address/${contractAddress}`);
  } catch (error) {
    if (error.message.toLowerCase().includes("already verified")) {
      console.log("✅ Contract is already verified on MAINNET!");
    } else {
      console.error("❌ Verification failed:", error.message);
    }
  }
}

main().catch((error) => {
  console.error("❌ Verification process failed:", error);
  process.exitCode = 1;
});
