# Laikos Shekels

Laikos Shekels (SHKL) is a separate ERC-20 design. The owner specified a total of **20,072,026,000,000 SHKL**. The prototype uses 18 decimals and modelled issuance in an in-process Hardhat network.

## Supply and treasury

The fixed-supply prototype issues the full amount once to an explicitly supplied treasury address. Its interface has no administrative mint, freeze, or upgrade controls. The owner still needs to select the production supply rule, treasury custody, distribution, and first use. A staged-issuance design would instead need a hard cap and an explicitly reviewed minter role.

## Network rollout

1. Test the source token on Sepolia after explicit test deployment approval. The source-chain proposal is Ethereum.
2. Design a Base destination on Base Sepolia. The proposed bridge locks existing source tokens for each destination representation and burns destination units on return before releasing the matching source units. Test both directions and failure handling before approving a live route.
3. Treat each additional chain as a separate interoperability and custody decision. Verify the destination contract, peers, recovery process, and supply accounting. A non-EVM destination needs its own reviewed implementation.

The prototype contains the source ERC-20 and tests. Deployment, bridge configuration, liquidity and listings require separate decisions and approvals. Lay out the public launch by chain ID and verified contract address once a deployment exists.
