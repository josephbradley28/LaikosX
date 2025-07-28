
# Laikos (LEY) Token - Universal Multi-Chain Implementation

## 🌍 About Laikos
Laikos (LEY) represents every person on Earth with a fixed supply of **8,231,613,070 tokens** - matching the global population. This ERC20 token is designed for universal adoption across multiple blockchain networks.

## 📊 Token Details
- **Name:** Laikos
- **Symbol:** LEY  
- **Total Supply:** 8,231,613,070 (Fixed)
- **Decimals:** 18
- **Standard:** ERC20 + LayerZero OFT

## 🚀 Live Deployments

| Network | Contract Address | Status |
|---------|------------------|--------|
| **Ethereum Mainnet** | `0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d` | ✅ Live |
| **Sepolia Testnet** | `0x899FF3B027580d439A6789D87f673C2820Fe85Ff` | ✅ Live |

## 📁 Project Structure

```
Laikos-Project/
├── contracts/
│   ├── Laikos.sol                 # Standard ERC20 implementation
│   └── LaikosOFT.sol             # LayerZero universal token
├── scripts/
│   ├── deploy.js                 # Multi-network deployment
│   ├── deploy-universal.js       # LayerZero deployment
│   ├── verify.js                 # Contract verification
│   └── deployment-check.js       # Pre-deployment validation
├── test/
│   └── Laikos.test.js           # Comprehensive test suite
├── laikos-expansion/            # Multi-chain expansion tools
├── marketing/                   # Launch materials
├── token-integration/          # Registry submissions
└── registry-submissions/       # Exchange applications
```

## 🛠️ Quick Start

### Prerequisites
- Node.js v18+
- npm or yarn
- Ethereum wallet with ETH for gas

### Installation

```bash
# Clone the repository
git clone https://github.com/josephbradley28/LaikosX.git
cd LaikosX

# Install dependencies
npm install

# Create environment file
cp .env.example .env
# Add your private key and RPC URLs to .env
```

### Environment Setup

Create `.env` file with:

```bash
PRIVATE_KEY=your_wallet_private_key
MAINNET_RPC_URL=your_ethereum_rpc_url
SEPOLIA_RPC_URL=your_sepolia_rpc_url
ETHERSCAN_API_KEY=your_etherscan_api_key
ALCHEMY_API_KEY=your_alchemy_api_key
```

## 🚀 Deployment

### Compile Contracts
```bash
npx hardhat compile
```

### Run Tests
```bash
npx hardhat test
```

### Deploy to Networks
```bash
# Deploy to Sepolia testnet
npx hardhat run scripts/deploy.js --network sepolia

# Deploy to Ethereum mainnet
npx hardhat run scripts/deploy.js --network mainnet

# Deploy LayerZero universal version
npx hardhat run scripts/deploy-universal.js --network sepolia
```

### Verify Contracts
```bash
npx hardhat run scripts/verify.js --network mainnet
```

## 🌐 Multi-Chain Expansion

The project includes expansion tools for deploying to 30+ networks:

- **Ethereum** (Mainnet, Sepolia)
- **Polygon** (Mainnet, Mumbai)  
- **BSC** (Binance Smart Chain)
- **Arbitrum** (One, Nova)
- **Base** (Coinbase L2)
- **Avalanche** (C-Chain)
- **Blast**, **Linea**, and more

See `/laikos-expansion/` for network-specific configurations.

## 📈 Token Economics

- **Fixed Supply:** No minting or burning capabilities
- **Fair Distribution:** Designed for global accessibility
- **Cross-Chain:** LayerZero integration for seamless transfers
- **Security:** OpenZeppelin standards with comprehensive testing

## 🔗 Important Links

- **Website:** https://laikos.world
- **Ethereum Contract:** https://etherscan.io/address/0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d
- **Sepolia Contract:** https://sepolia.etherscan.io/address/0x899FF3B027580d439A6789D87f673C2820Fe85Ff
- **Documentation:** See `/docs/` directory

## 🧪 Testing

Comprehensive test suite covering:
- Basic ERC20 functionality
- Ownership management  
- Transfer restrictions
- Edge cases and security

```bash
npx hardhat test
```

## 🔐 Security

- **OpenZeppelin:** Battle-tested contract standards
- **Fixed Supply:** Prevents inflation attacks
- **Ownership:** Standard Ownable pattern
- **Auditing:** Ready for professional security audits

## 📝 Development

### Adding New Networks

1. Update `hardhat.config.js` with network configuration
2. Add RPC URL to `.env`
3. Configure block explorer API key
4. Test deployment on testnet first

### Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Community

- **GitHub:** https://github.com/josephbradley28/LaikosX
- **Issues:** Report bugs and request features via GitHub Issues
- **Discussions:** Join community discussions in GitHub Discussions

---

**Laikos (LEY) - Connecting Every Person on Earth Through Blockchain** 🌍
