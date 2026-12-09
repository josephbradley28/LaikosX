
const { ethers } = require("hardhat");
require("dotenv").config();

// Uniswap V3 Contract Addresses (Mainnet)
const UNISWAP_V3_FACTORY = "0x1F98431c8aD98523631AE4a59f267346ea31F984";
const UNISWAP_V3_POSITION_MANAGER = "0xC36442b4a4522E871399CD717aBDD847Ab11FE88";
const WETH_ADDRESS = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";

async function addLiquidityToUniswap() {
  if (process.env.CONFIRM_LEY_LIQUIDITY !== "I_UNDERSTAND") {
    throw new Error("Liquidity provisioning requires separate review and explicit confirmation.");
  }
  const { chainId } = await ethers.provider.getNetwork();
  if (chainId !== 1n) {
    throw new Error("This legacy Uniswap example uses Ethereum Mainnet contracts.");
  }
  const [deployer] = await ethers.getSigners();
  
  console.log("🦄 Adding Ley Koin/WETH liquidity to Uniswap V3...");
  console.log("👤 Account:", deployer.address);

  const LAIKOS_ADDRESS = "0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d";

  // Connect to contracts
  const laikosContract = await ethers.getContractAt("IERC20", LAIKOS_ADDRESS);
  const positionManager = await ethers.getContractAt(
    "INonfungiblePositionManager", 
    UNISWAP_V3_POSITION_MANAGER
  );

  // Amounts to add (adjust as needed)
  const laikosAmount = ethers.parseUnits("1000000", 18); // 1M LEY
  const wethAmount = ethers.parseEther("1.0"); // 1 ETH

  console.log("💰 Adding liquidity:");
  console.log("   LEY Amount:", ethers.formatUnits(laikosAmount, 18));
  console.log("   WETH Amount:", ethers.formatEther(wethAmount));

  // Approve tokens
  console.log("✅ Approving LEY...");
  await laikosContract.approve(UNISWAP_V3_POSITION_MANAGER, laikosAmount);

  // Pool parameters for 0.3% fee tier
  const fee = 3000; // 0.3%
  const tickLower = -887220; // Full range
  const tickUpper = 887220;  // Full range

  const mintParams = {
    token0: LAIKOS_ADDRESS < WETH_ADDRESS ? LAIKOS_ADDRESS : WETH_ADDRESS,
    token1: LAIKOS_ADDRESS < WETH_ADDRESS ? WETH_ADDRESS : LAIKOS_ADDRESS,
    fee: fee,
    tickLower: tickLower,
    tickUpper: tickUpper,
    amount0Desired: LAIKOS_ADDRESS < WETH_ADDRESS ? laikosAmount : wethAmount,
    amount1Desired: LAIKOS_ADDRESS < WETH_ADDRESS ? wethAmount : laikosAmount,
    amount0Min: 0,
    amount1Min: 0,
    recipient: deployer.address,
    deadline: Math.floor(Date.now() / 1000) + 1800 // 30 minutes
  };

  console.log("🏊 Creating liquidity position...");
  const tx = await positionManager.mint(mintParams, {
    value: wethAmount // Send ETH for WETH
  });

  console.log("⏳ Waiting for confirmation...");
  const receipt = await tx.wait();

  console.log("✅ Liquidity added successfully!");
  console.log("🔗 Transaction hash:", receipt.hash);
  console.log(`🦄 View on Uniswap: https://app.uniswap.org/#/pool/${receipt.logs[0].topics[1]}`);
}

// For manual execution
if (require.main === module) {
  addLiquidityToUniswap()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("❌ Error adding liquidity:", error);
      process.exit(1);
    });
}

module.exports = { addLiquidityToUniswap };
