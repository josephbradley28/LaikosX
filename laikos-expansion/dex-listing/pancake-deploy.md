
# PancakeSwap Listing Guide for Ley Koin (LEY)

## 🥞 PancakeSwap Integration Steps

### Phase 1: Deploy to BSC
1. Deploy Laikos contract to BSC using cross-chain scripts
2. Verify contract on BscScan
3. Test token functionality

### Phase 2: Add Liquidity
```bash
# Use PancakeSwap V3 for better capital efficiency
npx hardhat run laikos-expansion/dex-listing/pancake-liquidity.js --network bsc
```

### Phase 3: Submit to PancakeSwap Token List

**Submission Repository:** https://github.com/pancakeswap/token-list

**Required Files:**
- `tokens/bsc/0x[CONTRACT_ADDRESS].json`
- Logo files (256x256 PNG)

### Phase 4: Create Trading Pair

**PancakeSwap V3 Factory:** `0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865`

**Recommended Parameters:**
- **Fee Tier:** 0.25% (2500)
- **Initial Price Range:** Full range for initial liquidity
- **Minimum Liquidity:** 1000 LEY + 0.1 BNB

## 💰 Cost Estimates (BSC)

| Action | BNB Cost | USD (approx) |
|--------|----------|--------------|
| Contract Deployment | ~0.01 BNB | ~$3 |
| Add Liquidity | ~0.005 BNB | ~$1.50 |
| Initial Trading | ~0.002 BNB | ~$0.60 |
| **Total** | **~0.017 BNB** | **~$5.10** |

## 📋 PancakeSwap Token List Format

```json
{
  "name": "Ley Koin",
  "symbol": "LEY", 
  "address": "0x[BSC_CONTRACT_ADDRESS]",
  "chainId": 56,
  "decimals": 18,
  "logoURI": "https://tokens.pancakeswap.finance/images/0x[CONTRACT_ADDRESS].png"
}
```

## 🔗 Useful Links

- **PancakeSwap App:** https://pancakeswap.finance/
- **Analytics:** https://info.pancakeswap.finance/
- **Token List Repo:** https://github.com/pancakeswap/token-list
- **BSC Explorer:** https://bscscan.com/

## ⚡ Quick Start Commands

```bash
# 1. Deploy to BSC
npx hardhat run scripts/deploy.js --network bsc --config laikos-expansion/cross-chain/hardhat.config.bsc.js

# 2. Verify contract
npx hardhat verify --network bsc [CONTRACT_ADDRESS]

# 3. Add initial liquidity
npx hardhat run laikos-expansion/dex-listing/pancake-liquidity.js --network bsc
```

Your Laikos token will be ready for PancakeSwap trading! 🥞✨
