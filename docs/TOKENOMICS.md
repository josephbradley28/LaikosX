# Ley Koin (LEY): token facts and open decisions

This document describes what the repository's contracts implement. It separates those facts from ideas that have not been built, deployed, audited, or approved. It does not make a claim about LEY's price or investment value.

## Implemented in the standard Ethereum token source

| Item | Current source-code fact |
| --- | --- |
| Public display name | Ley Koin |
| Deployed ERC-20 name and symbol | Laikos (LEY) |
| Standard | ERC-20 |
| Decimals | 18 |
| Initial supply | 8,231,613,070 LEY |
| Minting | The constructor mints the initial supply once to the deployer. The standard token source has no public mint function. |
| Token holder rights | The ERC-20 contract itself does not implement voting, staking, dividends, or a claim on company assets. |

The standard token contract is [`contracts/Laikos.sol`](../contracts/Laikos.sol). The contract source does not promise that LEY will have a market, liquidity, exchange listing, or practical use.

## Addresses recorded by the project

The repository currently lists these addresses. Check the network and contract source in the relevant explorer before sending, importing, or trading tokens. A project README entry is not itself an independent audit or proof of exchange support.

| Network | Address | Explorer |
| --- | --- | --- |
| Ethereum Mainnet | `0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d` | [Open on Etherscan](https://etherscan.io/token/0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d) |
| Sepolia test network | `0x899FF3B027580d439A6789D87f673C2820Fe85Ff` | [Open on Sepolia Etherscan](https://sepolia.etherscan.io/token/0x899FF3B027580d439A6789D87f673C2820Fe85Ff) |

Sepolia is for testing; its tokens are not the Ethereum Mainnet asset and have no intended real-world value.

## Cross-chain status

The repository contains a LayerZero adapter design for locking the existing Ethereum LEY and zero-starting destination OFTs for supported EVM networks. These source files are not proof that the adapter, destination tokens, or pathways have been deployed or configured. Each route needs its own deployment, reciprocal peer setup, security settings, testing, verification, and monitoring. See the [deployment notes](DEPLOYMENT_GUIDE.md) and [official LayerZero documentation](https://docs.layerzero.network/v2).

No Solana LEY token is defined by these EVM contracts. A Solana representation would require a separate design, supply controls, independent review, and an explicitly chosen bridge or issuance model. Do not describe it as available until that work is complete.

## Distribution, liquidity, and trading

The standard contract sends the initial supply to the deployment address. This repository does not provide a verified current holder distribution, vesting schedule, treasury allocation, market-maker agreement, liquidity commitment, or exchange listing. Those details should be published only after they are confirmed with on-chain records and signed agreements where relevant.

Wallet support, token deployment on a chain, a trading route, liquidity, and a centralized-exchange listing are different things. None automatically creates the others. In particular, a Coinbase listing or trading availability must not be claimed unless Coinbase itself confirms it.

## Utility and governance

The ERC-20 source does not implement governance, staking rewards, dividends, fee discounts, or other product utility. These are possible future product ideas only. Before announcing one, document what it does, who operates it, how it is funded, what users must do, and whether it requires a contract change or compliance review.

## Trust and launch gates

Before expanding the token to other networks or promoting a new use:

1. Publish and keep current the official contract addresses and explorer links.
2. Publish confirmed supply, treasury, distribution, and any vesting addresses with evidence.
3. Complete an independent audit of the token and bridge contracts and publish the report and fixes.
4. Test each cross-chain route, including failure and recovery cases, before mainnet use.
5. Name a real user purpose and publish accurate risk and availability information.
6. Confirm the legal, financial-promotion, partner, and exchange requirements for each target market.

Until these gates are met, LEY should be presented as an existing Ethereum ERC-20 with a proposed, not live, cross-chain design. No price, return, adoption, or listing outcome is promised.
