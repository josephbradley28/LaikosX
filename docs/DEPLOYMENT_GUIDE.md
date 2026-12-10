# LEY deployment and cross-chain status

This is a status and safety guide. It is not an instruction to deploy LEY or spend funds. The existing Ethereum token is the source asset; do not create a replacement token or another full supply.

## Current project record

The repository records an Ethereum Mainnet LEY address and a Sepolia test deployment in the [token facts page](TOKENOMICS.md). Confirm each address, chain, bytecode, and source in a trusted explorer before using it. The current repository changes do not deploy contracts, configure a live bridge, create liquidity, or list LEY.

## Cross-chain design in this repository

- `contracts/LaikosOFTAdapter.sol` is designed to wrap the existing Ethereum ERC-20 for LayerZero transfers.
- `contracts/LaikosOFT.sol` is designed as a zero-initial-supply representation for a supported destination EVM network.
- `scripts/deploy-oft-adapter.js`, `scripts/deploy-universal.js`, and `scripts/configure-oft-peers.js` contain guarded setup paths.

The design still needs a real deployment and security review before any route can be described as live. Every destination is a separate deployment and configuration. Solana is not an EVM network and is not covered by these contracts.

## Required review before any mainnet use

1. Confirm the source token and chain from the explorer and compare the address with the published project record.
2. Have an independent reviewer inspect the token adapter, destination OFTs, deployment scripts, owner/delegate controls, and recovery plan.
3. Select the exact LayerZero endpoint and message-security configuration for each chain from the [official LayerZero documentation](https://docs.layerzero.network/v2). Do not copy endpoint or security addresses from old notes.
4. Test the complete route on testnet, including return transfers, failed messages, retries, decimals, limits, and emergency response.
5. Use a reviewed multisignature wallet for delegates and peer changes where appropriate; document who can change peers and how changes are approved.
6. Verify deployed source code and addresses, then publish deployment transactions, security settings, route status, and a contact for incidents.
7. Obtain legal and compliance advice for the planned service and communications in each market.

## Running repository checks

Follow the commands in the root [README](../README.md) and the project-specific scripts. Keep private keys and RPC credentials in local environment variables; never put them in source files, screenshots, or Git. Review every network, address, signer, gas amount, and transaction before signing.

The ordinary ERC-20 deployment helper is restricted to Sepolia. It cannot deploy a replacement token on Ethereum Mainnet. The Ethereum Mainnet adapter and Base Mainnet OFT helpers require `ALLOW_MAINNET_DEPLOYMENT=true` after approval. The Sepolia adapter and Base Sepolia OFT helpers require `ALLOW_TESTNET_DEPLOYMENT=true` after rehearsal approval. See [Base route configuration](LAIKOS_LAUNCH_READINESS.md#base-route-configuration) for the read-only preflight, recorded contracts and approval details. Deployment, bridge configuration, exchange onboarding, and liquidity provision are separate actions and require separate decisions.
