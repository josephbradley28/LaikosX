
# 🚀 Laikos Token Deployment Guide

## Prerequisites

### Required Software
- Node.js 18+ and npm
- Git
- Code editor (VS Code recommended)

### Required Accounts
- Wallet with private key (MetaMask, etc.)
- Alchemy account (free tier works)
- Etherscan API account (free)

## Step 1: Environment Setup

### Clone Repository
```bash
git clone https://github.com/your-username/laikos-token
cd laikos-token
npm install
```

### Configure Environment
Create `.env` file:
```bash
# Wallet Configuration
PRIVATE_KEY=your_wallet_private_key_without_0x

# RPC URLs (Alchemy recommended)
MAINNET_RPC_URL=https://eth-mainnet.g.alchemy.com/v2/YOUR_API_KEY
SEPOLIA_RPC_URL=https://eth-sepolia.g.alchemy.com/v2/YOUR_API_KEY

# Block Explorer API Keys
ETHERSCAN_API_KEY=your_etherscan_api_key
POLYGONSCAN_API_KEY=your_polygonscan_api_key
BSCSCAN_API_KEY=your_bscscan_api_key
BASESCAN_API_KEY=your_basescan_api_key
ARBISCAN_API_KEY=your_arbiscan_api_key
```

## Step 2: Test Deployment

### Compile Contracts
```bash
npx hardhat compile
```

### Run Tests
```bash
npx hardhat test
```

### Deploy to Testnet First
```bash
# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia
```

## Step 3: Mainnet Deployment

### Pre-deployment Checklist
- [ ] Tests passing
- [ ] Environment variables set
- [ ] Wallet has sufficient ETH (0.05+ ETH recommended)
- [ ] Contract compiled successfully

### Deploy to Mainnet
```bash
npx hardhat run scripts/deploy.js --network mainnet
```

### Verify Contract
```bash
npx hardhat run scripts/verify.js --network mainnet
```

## Step 4: Multi-Network Deployment

### Available Networks
```bash
# Major EVM Networks
npx hardhat run scripts/deploy.js --network polygon
npx hardhat run scripts/deploy.js --network bsc
npx hardhat run scripts/deploy.js --network base
npx hardhat run scripts/deploy.js --network arbitrum
npx hardhat run scripts/deploy.js --network avalanche
```

### Gas Cost Estimates
- **Ethereum**: 0.02-0.05 ETH
- **Polygon**: 0.1-0.5 MATIC
- **BSC**: 0.01-0.03 BNB
- **Base**: 0.001-0.005 ETH
- **Arbitrum**: 0.001-0.003 ETH

## Step 5: Post-Deployment

### Verify Deployments
```bash
# Check wallet balances
npx hardhat run scripts/wallet-check.js --network mainnet
```

### Save Deployment Info
Record contract addresses in `deployments.json`:
```json
{
  "mainnet": {
    "address": "0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d",
    "deployer": "0x...",
    "blockNumber": 12345678,
    "timestamp": "2025-01-25T10:00:00Z"
  }
}
```

## Troubleshooting

### Common Issues
1. **Insufficient Gas**: Increase gas limit in hardhat.config.js
2. **Network Timeout**: Check RPC URL and network connectivity
3. **Verification Failed**: Ensure API keys are correct

### Gas Optimization
- Deploy during low network usage
- Use gas price tools (ethgasstation.info)
- Consider L2 networks for lower costs

## Security Best Practices

### Private Key Safety
- Never commit private keys to repositories
- Use hardware wallets for mainnet
- Consider multi-sig for large deployments

### Contract Verification
- Always verify contracts on block explorers
- Double-check constructor arguments
- Review source code before verification

## Next Steps

After successful deployment:
1. Submit to token registries (CoinGecko, CoinMarketCap)
2. Create liquidity pools on DEXs
3. Set up monitoring and analytics
4. Begin community marketing

---

*This guide covers standard ERC20 deployment. For LayerZero universal deployment, see the LayerZero documentation.*
