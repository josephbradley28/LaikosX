# Laikos Shekels

Laikos Shekels (SHKL) is a separate ERC-20 design. The owner specified a total of **20,072,026,000,000 SHKL**. The prototype uses 18 decimals and modelled issuance in an in-process Hardhat network.

## Supply and treasury

Both options use **20,072,026,000,000 SHKL** as the final supply limit.

| Decision | A. Full supply issued to treasury | B. Capped issuance in stages |
| --- | --- | --- |
| At deployment | The full amount is issued once to a chosen treasury. | A chosen initial amount is issued. The rest stays unissued. |
| Later distribution | Treasury signers distribute tokens already held by the treasury. | Authorised minter signers issue further tranches up to the cap, following an approved schedule. |
| Ongoing control | The treasury holds the reserve. There is no minting role. | A minting role stays active until issuance ends. Use a multisignature role and publish the issuance schedule and mint events. |
| Trade-off | Simpler contract and a predictable total supply. The treasury must secure the full reserve from day one. | Later issuance can follow demand. More privileged operations and tests are needed. |

The current source implements **option A as a prototype**. A fixed on-chain supply can still be distributed gradually. The production choice, treasury, and distribution policy are open. Option B would need a separate implementation and tests for the cap, authorised minting, and role transfer.

## Proposed first use

Start with a small **testnet community rewards pilot** for useful LaikosX bug reports or documentation contributions. The maintainer verifies a contribution, grants a test reward from a limited budget, and tracks duplicate claims. Participants see SHKL in the wallet and can try a testnet transfer. This gives SHKL a concrete job and lets the team measure participation and wallet usability before planning any production allocation.

If the first use should instead be payments, define what the app accepts SHKL for, who receives it, and how refunds work before adding a checkout flow. Both use cases fit either supply design. Take the use case and treasury decision before planning a live rollout.

## Network rollout

1. Test the source token on Sepolia after explicit test deployment approval. The source-chain proposal is Ethereum.
2. Design a Base destination on Base Sepolia. The proposed bridge locks existing source tokens for each destination representation and burns destination units on return before releasing the matching source units. Test both directions and failure handling before approving a live route.
3. Treat each additional chain as a separate interoperability and custody decision. Verify the destination contract, peers, recovery process, and supply accounting. A non-EVM destination needs its own reviewed implementation.

The prototype contains the source ERC-20 and tests. Deployment, bridge configuration, liquidity and listings require separate decisions and approvals. Lay out the public launch by chain ID and verified contract address once a deployment exists.
