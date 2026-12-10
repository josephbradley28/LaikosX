# Laikos

<p align="center"><img src="wallet-app/assets/ley-coin.png" width="180" alt="Ley Koin artwork"></p>

Laikos is the cryptocurrency brand. Ley Koin (LEY) is its existing fixed-supply Ethereum token. LaikosX is the upcoming self-custody wallet.

See the [Laikos website](https://laikos-ley-koin.beigehill133.chatgpt.site) for the verified token address and a sample-data LaikosX walkthrough.

The image above is the official Ley Koin artwork. LaikosX uses a matching app mark made by rotating the green plus into an X. These are artwork assets; adding them does not change token metadata, exchange listings, or deployed contracts.

## Token details

- Public name: Ley Koin
- Deployed ERC-20 name: Laikos
- Symbol: LEY
- Fixed supply: 8,231,613,070 tokens, with 18 decimals
- Existing Ethereum token: contracts/Laikos.sol
- Ethereum bridge adapter: contracts/LaikosOFTAdapter.sol
- Destination-chain token: contracts/LaikosOFT.sol

## Existing deployments

These addresses refer to the standard ERC20 contracts already in the project. This change does not deploy or alter any on-chain contract.

| Network | Contract address | Status |
| --- | --- | --- |
| Ethereum Mainnet | 0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d | Existing deployment |
| Sepolia | 0x899FF3B027580d439A6789D87f673C2820Fe85Ff | Existing deployment |

## How cross-chain LEY works

The Ethereum LEY token stays the source coin. One LayerZero adapter is placed around it. When LEY moves from Ethereum to a connected chain, the adapter locks the original tokens and the destination token issues the matching representation. When LEY returns, that representation is burned and the locked Ethereum tokens are released. This avoids creating a second full supply.

Each destination chain gets a zero-supply OFT. The Ethereum adapter and destination OFTs must be set as trusted peers in both directions. LayerZero message security settings must also be reviewed for each route.

This supports EVM chains that LayerZero currently supports after each is individually deployed and configured. It does not automatically make LEY available on every chain. Non-EVM chains such as Solana need a separate implementation. Check current LayerZero endpoint support and addresses in its official docs before deployment.

## Setup

Requirements: Node.js 22 and npm.

1. Run `npm ci` from the repository root.
2. Copy .env.example to .env.
3. Add only the RPC URLs and keys needed for your work.

Keep .env out of Git. Never commit private keys or RPC credentials. Revoke or rotate any provider credential that was previously exposed in project history.

See the [Alchemy integration guide](docs/ALCHEMY_INTEGRATION.md) for Codex setup, credential cutover, and the ZetaChain dependency check.

## Compile and inspect

- Compile: npx hardhat compile
- Deployment readiness: npx hardhat run scripts/deployment-check.js --network sepolia

The balance checker reads CHECK_WALLET_ADDRESS and configured RPC URL variables from .env. It has no embedded project wallet or provider key.

## Standard ERC20 deployment

The standard token deployment script defaults to Sepolia:

npx hardhat run scripts/deploy.js --network sepolia

This helper is restricted to Sepolia. The Ethereum Mainnet adapter and Base Mainnet OFT are deployed separately and require `ALLOW_MAINNET_DEPLOYMENT=true` after independent review and approval.

## LayerZero rollout

The LayerZero OFT package version is pinned in package.json. Deploy the source adapter exactly once on Ethereum Mainnet, pointing it at the existing LEY token. The deployment script checks the address, contract code, decimals, and supply first:

LAIKOS_TOKEN_ADDRESS=0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d npx hardhat run scripts/deploy-oft-adapter.js --network mainnet

This requires ALLOW_MAINNET_DEPLOYMENT=true, the verified Ethereum OFT_ENDPOINT_ADDRESS, an OFT_DELEGATE_ADDRESS, and a configured signer. See the [Base route runbook](docs/LAIKOS_LAUNCH_READINESS.md#base-route-configuration) for the read-only preflight and Sepolia rehearsal requirements.

On each supported destination EVM network, configure its RPC, endpoint, and delegate, then deploy its zero-supply token:

npx hardhat run scripts/deploy-universal.js --network <network-name>

Set that chain's LayerZero endpoint ID (EID), which differs from its EVM chain ID. Set OFT_CONTRACT_ADDRESS to the adapter or OFT on the current network, and OFT_PEERS_JSON to a JSON map of remote EIDs to peer addresses. Then run:

npx hardhat run scripts/configure-oft-peers.js --network <network-name>

Peer setup is owner-only. Set reciprocal peers on every remote chain. Configure and review LayerZero send/receive security, DVNs, and executor settings separately on both sides. Test on testnet before any mainnet transfer. Verify deployments, peers, security settings, and recovery steps before a production launch.

This repository change does not deploy an OFT, configure live pathways, or alter existing on-chain contracts. Each chain still needs deployment, verification, funding, security review, and ongoing operations.

## LaikosX wallet app

The separate `wallet-app/` folder contains the LaikosX self-custody wallet. It can create or import a recovery phrase wallet and connect an existing browser wallet for EVM networks. On Android and iOS, the encrypted keystore is stored with the device KeyStore/Keychain through Capacitor Secure Storage; on the web it remains in browser local storage. The app supports Ethereum, Sepolia, Base, Polygon, Arbitrum One, Optimism, BNB Smart Chain, Avalanche C-Chain, Bitcoin mainnet, and Solana mainnet. Phrase wallets derive Bitcoin SegWit and Solana addresses from the same phrase and support native BTC and SOL balances and transfers. EVM networks support native coin balances and importing and sending ERC-20 tokens. Before sending, the app shows the recipient, asset, network, amount and an estimated network fee for review. It records recent sends locally and can export those recorded sends as CSV. A live market watchlist displays Binance spot prices in USDT, 24-hour movement and volume, refreshes every minute, and lets users save coins to a local watchlist. Buy/Swap actions can preselect supported assets in the SwapKit widget; that still requires a configured widget key and a compatible wallet. Market prices are references, not swap quotes. Existing Uniswap links remain as a fallback.

To run it locally:

```sh
cd wallet-app
npm install
npm run dev
```

This is an early, unaudited wallet prototype. Do not use it to store significant funds. Back up the recovery phrase offline; LaikosX cannot recover a lost password or phrase. Native secure storage and the wallet flows still need real-device testing and independent review. Imported token details are not verified; check contract addresses against trusted sources. Recent activity is stored on this device and only includes sends made through this app; it is not a complete transaction or tax statement. Bitcoin balance and broadcast requests use the public mempool.space API, and Solana requests use the configured Solana RPC. Public services can be unavailable or rate limited. The trade widget requires the project owner to create and domain-restrict its credentials, and users connect a wallet supported by the widget; it does not connect the built-in phrase wallet automatically. Routes depend on provider support and available liquidity. Building this app does not deploy tokens, create liquidity, or create exchange listings. See [`docs/LAIKOSX_PRODUCT_ROADMAP.md`](docs/LAIKOSX_PRODUCT_ROADMAP.md) for the next steps.

## Project layout

- contracts/: ERC20, adapter, and destination OFT
- scripts/: deployment, peer configuration, verification, and wallet utilities
- wallet-app/: LaikosX self-custody wallet for Ley Koin and other supported assets
- test/: contract test suite
- laikos-expansion/: multi-chain project materials
- docs/: project documentation
- docs/PROJECT_SECURITY_REVIEW.md: manual project security review and remaining release gates

## License

MIT. See LICENSE.
