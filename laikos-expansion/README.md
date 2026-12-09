
# Ley Koin (LEY) Token Expansion Package 🚀

This package contains planning material. The [current token facts](../docs/TOKENOMICS.md) list the recorded LEY addresses, and the [deployment guide](../docs/DEPLOYMENT_GUIDE.md) records cross-chain readiness.

Complete infrastructure for scaling Laikos across multiple blockchains, exchanges, and governance platforms.

## 📁 Package Structure

```
laikos-expansion/
├── cross-chain/              # Multi-blockchain deployment tools
├── dex-listing/              # DEX integration & liquidity tools  
├── registry-submissions/     # Exchange & wallet listing templates
├── bridge-integrations/      # Cross-chain bridge solutions
├── metadata/                 # IPFS assets & token metadata
├── governance-prep/          # DAO governance infrastructure
└── README.md                 # This overview
```

## 🎯 Deployment Roadmap

### Phase 1: Multi-Chain Native (Q1 2025) ✅
- ✅ **Ethereum Mainnet:** `0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d`
- 🚀 **BSC Mainnet:** Ready to deploy
- 🚀 **Polygon Mainnet:** Ready to deploy

### Phase 2: DEX Liquidity (Q1-Q2 2025)
- 🦄 **Uniswap V3:** Ethereum primary DEX
- 🥞 **PancakeSwap V3:** BSC primary DEX  
- ⚡ **QuickSwap V3:** Polygon primary DEX

### Phase 3: Exchange Listings (Q2 2025)
- 📊 **CoinGecko:** Market data aggregation
- 🪙 **CoinMarketCap:** Price tracking
- 🦊 **MetaMask:** Wallet integration
- 📱 **Trust Wallet:** Mobile wallet support

### Phase 4: Bridge Infrastructure (Q3 2025)
- 🌉 **Wormhole Integration:** Cross-chain transfers
- 🔗 **LayerZero:** Omnichain messaging
- 🌐 **Multi-chain Liquidity:** Unified token experience

### Phase 5: Governance Launch (Q4 2025)
- 🗳️ **Snapshot Governance:** Community voting
- 🏛️ **DAO Infrastructure:** Decentralized management
- 📈 **Treasury Management:** Community fund oversight

## 🌐 Target Networks

### Layer 1 Blockchains
| Network | Chain ID | Status | Deploy Cost |
|---------|----------|--------|-------------|
| Ethereum | 1 | ✅ Live | ~$50-200 |
| BSC | 56 | 🚀 Ready | ~$3-8 |
| Polygon | 137 | 🚀 Ready | ~$0.10-2 |

### Layer 2 Solutions  
| Network | Chain ID | Status | Target Date |
|---------|----------|--------|-------------|
| Arbitrum | 42161 | 📋 Planned | Q2 2025 |
| Optimism | 10 | 📋 Planned | Q2 2025 |
| Base | 8453 | 📋 Planned | Q2 2025 |

## 🏛️ Token Economics

### Multi-Chain Strategy
- **Fixed Supply per Chain:** 8,231,613,070 LEY
- **Independent Economics:** Separate price discovery
- **Future Bridge Option:** Unified liquidity when demand exists

### Distribution Model
```
Per-Chain Supply: 8.2B LEY
├── Core Team: 20% (1.6B LEY)
├── Development: 15% (1.2B LEY)  
├── Community: 40% (3.3B LEY)
├── Liquidity: 15% (1.2B LEY)
└── Reserve: 10% (823M LEY)
```

## 🔧 Quick Start Commands

### Deploy to New Network
```bash
# BSC Deployment
npx hardhat run scripts/deploy.js --network bsc --config laikos-expansion/cross-chain/hardhat.config.bsc.js

# Polygon Deployment  
npx hardhat run scripts/deploy.js --network polygon --config laikos-expansion/cross-chain/hardhat.config.polygon.js
```

### Add DEX Liquidity
```bash
# Uniswap V3 (Ethereum)
npx hardhat run laikos-expansion/dex-listing/uniswap-add-liquidity.js --network mainnet

# PancakeSwap V3 (BSC)
npx hardhat run laikos-expansion/dex-listing/pancake-liquidity.js --network bsc
```

### Upload Assets to IPFS
```bash
# Install Pinata CLI
npm install -g @pinata/cli

# Upload metadata & logos
pinata upload laikos-expansion/metadata/
```

## 📊 Integration Targets

### DEX Platforms
- **Ethereum:** Uniswap V3, SushiSwap, Balancer
- **BSC:** PancakeSwap V3, Biswap, ApeSwap
- **Polygon:** QuickSwap V3, SushiSwap, Balancer

### Registry Submissions
- **Market Data:** CoinGecko, CoinMarketCap
- **Token Lists:** Uniswap, PancakeSwap, community lists
- **Wallets:** MetaMask, Trust Wallet, Rainbow

### Bridge Solutions
- **Wormhole:** Primary cross-chain bridge
- **LayerZero:** Omnichain messaging
- **Axelar:** Universal interoperability

## 💰 Estimated Costs

### Deployment Costs
| Action | Ethereum | BSC | Polygon | Total |
|--------|----------|-----|---------|-------|
| Contract Deploy | $50-200 | $3-8 | $0.10-2 | $53-210 |
| Verify Contract | $0 | $0 | $0 | $0 |
| Add Liquidity | $100-300 | $2-5 | $0.20-1 | $102-306 |
| **Total per Chain** | **$150-500** | **$5-13** | **$0.30-3** | **$155-516** |

### Ongoing Costs
- **IPFS Hosting:** $0-20/month (Pinata free tier sufficient initially)
- **API Services:** $0-50/month (most services free for basic usage)
- **Gas for Updates:** $10-100/month (depending on activity)

## 🚀 Launch Sequence

### Week 1: Infrastructure
1. ✅ Complete Ethereum mainnet deployment
2. 🔧 Set up IPFS hosting for assets
3. 📝 Prepare all submission templates

### Week 2: Multi-Chain Deployment
1. 🚀 Deploy to BSC mainnet
2. 🚀 Deploy to Polygon mainnet  
3. ✅ Verify all contracts on explorers

### Week 3: DEX Integration
1. 💧 Add Uniswap V3 liquidity (Ethereum)
2. 💧 Add PancakeSwap V3 liquidity (BSC)
3. 💧 Add QuickSwap V3 liquidity (Polygon)

### Week 4: Registry Submissions
1. 📊 Submit to CoinGecko
2. 📱 Submit to wallet token lists
3. 🦄 Submit to DEX token lists

## 📚 Documentation & Resources

### Developer Resources
- **Contract Source:** Available in `contracts/Laikos.sol`
- **Test Suite:** Comprehensive tests in `test/`
- **Deployment Scripts:** Network-specific in `scripts/`

### Community Resources
- **Token Lists:** Ready-to-submit JSON files
- **Logo Assets:** IPFS-hosted, multiple formats
- **Governance Docs:** Snapshot configuration & guidelines

### Integration Guides
- **Wallet Integration:** MetaMask & Trust Wallet setup
- **DEX Integration:** Liquidity provision guides
- **Bridge Integration:** Cross-chain transfer setup

## 🔒 Security Considerations

### Smart Contract Security
- ✅ **OpenZeppelin Standards:** Battle-tested contracts
- ✅ **No Mint/Burn:** Fixed supply prevents inflation attacks
- ✅ **Ownership Model:** Standard Ownable pattern

### Bridge Security (Future)
- 🔍 **Audit Requirements:** Full security audit before bridge deployment
- ⏸️ **Emergency Pause:** Ability to halt bridge in emergencies
- 🎯 **Transfer Limits:** Gradual increase in bridge limits

### Governance Security
- 🗳️ **Proposal Thresholds:** Prevent spam proposals
- ⏰ **Time Delays:** Allow community review period
- 🚨 **Emergency Multisig:** For critical security decisions

## 🎯 Success Metrics

### Technical Metrics
- **Multi-Chain Deployment:** Target 3+ networks by Q2 2025
- **DEX Integration:** Target 6+ major DEXs
- **Bridge Volume:** Target $1M+ monthly cross-chain volume

### Community Metrics
- **Governance Participation:** Target 30%+ voter turnout
- **Community Growth:** Target 10,000+ token holders
- **Developer Adoption:** Target 5+ community-built tools

## 🤝 Contributing

This expansion package is designed for community contribution:

1. **Submit Network Requests:** Propose new blockchain integrations
2. **Add DEX Integrations:** Create liquidity provision scripts
3. **Improve Documentation:** Enhance guides and tutorials
4. **Build Tools:** Develop community utilities

## 📞 Support & Contact

- **Documentation:** Available in each subfolder
- **GitHub Issues:** For technical problems
- **Community Discord:** For general discussion
- **Governance Forum:** For proposal discussions

---

**Ley Koin (LEY) is ready for global expansion across multiple blockchains!** 🌍

This expansion package provides everything needed to scale from a single-chain token to a multi-chain ecosystem with full DEX integration, exchange listings, and community governance.

Start with the `cross-chain/` folder to deploy to additional networks, then proceed through DEX listings, registry submissions, and governance setup as your community grows.

**The future of Laikos is multi-chain!** 🚀🌐
