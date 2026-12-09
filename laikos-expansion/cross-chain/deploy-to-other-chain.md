
# Ley Koin (LEY) Cross-Chain Deployment Guide

Legacy planning material. Use the [current deployment guide](../../docs/DEPLOYMENT_GUIDE.md) to assess any new route. The existing Ethereum token is the source supply.

## 🌐 Supported Networks

### Layer 1 Networks
- **Ethereum Mainnet** (Chain ID: 1) ✅ Ready
- **Binance Smart Chain** (Chain ID: 56) 🚀 Ready
- **Polygon** (Chain ID: 137) 🚀 Ready

### Layer 2 Networks
- **Arbitrum One** (Chain ID: 42161)
- **Optimism** (Chain ID: 10)
- **Base** (Chain ID: 8453)

## 📋 Pre-Deployment Checklist

### For BSC Deployment:
1. Get BNB for gas fees (~0.01 BNB)
2. Set `BSCSCAN_API_KEY` in environment
3. Use `hardhat.config.bsc.js`

### For Polygon Deployment:
1. Get MATIC for gas fees (~0.1 MATIC)
2. Set `POLYGONSCAN_API_KEY` in environment
3. Use `hardhat.config.polygon.js`

## 🚀 Deployment Commands

### BSC Mainnet
```bash
npx hardhat run scripts/deploy.js --network bsc --config laikos-expansion/cross-chain/hardhat.config.bsc.js
```

### Polygon Mainnet
```bash
npx hardhat run scripts/deploy.js --network polygon --config laikos-expansion/cross-chain/hardhat.config.polygon.js
```

### Testnet Deployments
```bash
# BSC Testnet
npx hardhat run scripts/deploy.js --network bscTestnet --config laikos-expansion/cross-chain/hardhat.config.bsc.js

# Polygon Mumbai
npx hardhat run scripts/deploy.js --network polygonMumbai --config laikos-expansion/cross-chain/hardhat.config.polygon.js
```

## 🔧 Environment Variables Required

```env
# Existing
PRIVATE_KEY=your_private_key
ETHERSCAN_API_KEY=your_etherscan_key

# New for Cross-Chain
BSCSCAN_API_KEY=your_bscscan_key
POLYGONSCAN_API_KEY=your_polygonscan_key
```

## 📊 Expected Contract Addresses

Contract addresses will be different on each network due to different nonce/creation contexts.

- **Ethereum:** `0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d`
- **BSC:** TBD after deployment
- **Polygon:** TBD after deployment

## ⚠️ Important Notes

1. **Same Contract Code**: All deployments use identical Laikos.sol
2. **Fixed Supply**: Each network gets separate 8.2B LEY supply
3. **Independent**: Tokens on different chains are separate assets
4. **Bridging**: Use bridge contracts for cross-chain transfers
5. **Verification**: Remember to verify on each network's explorer

Your Laikos token is ready for multi-chain expansion! 🌐
