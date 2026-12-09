# Ley Koin (LEY) and LaikosX project review

Review date: 29 November 2026

This is a manual source review of the repository. It is not a smart-contract audit, mobile application penetration test, legal opinion, or assurance that funds are safe. No mainnet transaction or deployment was run. Automated tests and builds were not run as part of this review.

## Findings and fixes in this update

| Priority | Finding | Action |
| --- | --- | --- |
| High | The existing repository history contains a previously exposed Alchemy credential, as recorded in the pull request. Removing a credential from current files does not revoke it or erase it from Git history. | Revoke and replace that credential in the Alchemy account. Keep the replacement out of Git. Consider repository history cleanup only as a separately planned operation because it rewrites commit history. |
| High | The wallet handles recovery phrases and signs transactions in application JavaScript. A compromised device, injected dependency, browser extension, or malicious app update could put an unlocked wallet at risk. | Keep this wallet in prototype status. Obtain an independent wallet security review, test on real devices with low-value test funds, and do not use it for significant funds until findings are fixed. |
| Medium | The peer-configuration script used an incorrectly escaped digit pattern, so normal numeric LayerZero endpoint IDs were rejected. | Corrected the endpoint-ID validation. |
| High | The full-balance LEY helper had fixed recipient and contract addresses and would transfer the signer's entire token balance without a dedicated confirmation guard. | Removed the defaults. It now requires explicit environment values, the project's recorded Ethereum or Sepolia token address, and `CONFIRM_SEND_ALL_LEY=I_UNDERSTAND`; it prints the chain, token, sender, recipient and amount before asking the wallet to sign. |
| Medium | An external wallet could switch to an unsupported chain while the app kept showing the last supported network, creating a misleading transfer context. An account or chain switch could also leave an old transfer review open. | LaikosX now closes the review on account or chain changes and disconnects an external wallet after an unsupported chain switch. |
| Medium | A recovery phrase could remain in temporary UI state if the user backed out of wallet creation or import before finishing. | LaikosX now clears phrase/setup state when those flows are cancelled or the wallet is locked. |
| Medium | The ordinary ERC-20 deployment script could be invoked on an arbitrary network and create another token with the same name and ticker. | Restricted this helper to Sepolia. The existing Ethereum token remains the source token; deploying a replacement requires a separate reviewed plan. |

## Remaining release blockers

- **Credential response:** Revoke the previously exposed Alchemy credential promptly. Check the account for unusual usage. Rewriting repository history is a separate, disruptive cleanup and must be coordinated with anyone using the repository.
- **Wallet safety:** Encrypted storage and confirmation screens are useful protections, but they do not replace an independent review of key derivation, storage, recovery, transaction construction, dependencies, and native-device behavior.
- **Cross-chain safety:** The Ethereum adapter and satellite OFTs are source code only. The owner/delegate can configure peers; use a reviewed multisig, verify the endpoint and peer addresses independently, and review LayerZero message security on every route before any deployment or transfer.
- **Trade availability:** The market table is a watchlist using public Binance spot reference prices. A Buy/Swap action depends on the configured SwapKit widget, a supported route, sufficient liquidity, and a compatible wallet. It is not a bank/card on-ramp or a centralized exchange order book. The built-in recovery-phrase wallet is not connected to the widget.
- **Privacy:** Balance checks send public wallet addresses to the selected RPC or blockchain API provider. Publish a clear privacy notice and let production builds use reviewed, rate-limited providers.
- **Legal/store readiness:** Confirm the publisher's legal position, jurisdictional requirements, provider terms, and Google Play / Apple Store requirements before offering exchange or fiat functions or distributing the app.

## Recommended next improvements

1. Revoke the exposed provider credential and record the replacement only in a private secret manager or local environment.
2. Add automated contract tests, wallet flow tests, dependency scanning, secret scanning, and a required CI build before merging changes.
3. Obtain independent smart-contract and wallet audits; publish the reports and remediation decisions.
4. Add testnet-only end-to-end coverage for OFT deployment, reciprocal peers, message security, failed transfers, recovery, and return transfers before considering mainnet routes.
5. Add transaction simulation, live fee/quote expiry, address-book checks, biometric/app-lock options, and a complete on-chain activity history before wider user testing.
6. Expand supported assets from a verified provider catalogue, not a manually assumed list. Add clear stale-price and source/route information, and show a live provider quote before any user approval.
7. Treat fiat purchases, order-book trading, custody, and exchange listings as separate partner, compliance, and product projects.

## Scope note

The existing fixed-supply ERC-20 was not changed. No token, bridge, market listing, liquidity pool, store release, or deployment was created by this review.
