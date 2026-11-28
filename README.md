# Laikos (LEY) Token

Laikos (LEY) is a fixed-supply token project with an existing ERC20 implementation and a separate LayerZero OFT implementation.

## Token details

- Name: Laikos
- Symbol: LEY
- Intended fixed supply: 8,231,613,070 tokens, with 18 decimals
- Existing ERC20: OpenZeppelin ERC20 in contracts/Laikos.sol
- Cross-chain implementation: LayerZero OFT in contracts/LaikosOFT.sol

## Existing ERC20 deployments

These addresses are preserved as listed in the existing project. They refer to the standard ERC20 implementation. The LayerZero OFT is separate and has not been deployed by this repository change.

| Network | Contract address | Listing |
| --- | --- | --- |
| Ethereum Mainnet | 0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d | Existing deployment |
| Sepolia | 0x899FF3B027580d439A6789D87f673C2820Fe85Ff | Existing deployment |

## Setup

Requirements: Node.js 18 or later and npm.

1. Run npm install.
2. Copy .env.example to .env.
3. Add only the RPC URLs and keys needed for your work to the local .env file.

Keep .env out of Git. Never commit private keys, RPC credentials, or wallet addresses you do not intend to publish. Any previously exposed provider credential should be revoked or rotated with its provider.

## Compile and inspect

- Compile: npx hardhat compile
- Deployment readiness: npx hardhat run scripts/deployment-check.js --network sepolia

The balance checker reads CHECK_WALLET_ADDRESS and configured *_RPC_URL variables from .env. It has no embedded project wallet or provider key.

## Standard ERC20 deployment

The deployment script defaults to Sepolia:

npx hardhat run scripts/deploy.js --network sepolia

Mainnet deployment is blocked unless ALLOW_MAINNET_DEPLOYMENT=true is set in the local environment. Review the network, signer, contract, gas cost, and deployment plan before enabling it.

## LayerZero OFT supply model

The OFT uses the LayerZero EVM OFT package pinned in package.json. Configure a verified OFT_ENDPOINT_ADDRESS, OFT_DELEGATE_ADDRESS, and one OFT_SUPPLY_CHAIN_ID in the local environment. Set OFT_MINT_INITIAL_SUPPLY=true only for that source-chain deployment; use false on every satellite deployment. The contract accepts either zero or the entire fixed supply, preventing the full supply from being minted independently on multiple chains.

This repository change does not deploy an OFT, configure LayerZero pathways, or alter any existing on-chain contract. Verify endpoint addresses and chain configuration against LayerZero's current official deployment documentation before a future deployment.

## Project layout

- contracts/: ERC20 and OFT contracts
- scripts/: deployment, verification, and wallet utilities
- test/: contract test suite
- laikos-expansion/: multi-chain project materials
- docs/: project documentation

Run npx hardhat test when ready to validate changes locally.

## License

MIT. See LICENSE.
