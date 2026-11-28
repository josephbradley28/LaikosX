# LaikosX Wallet and Trading Roadmap

## Product goal

Build LaikosX into a polished self-custody wallet with broad crypto swapping. Users keep control of their wallet and approve transactions themselves. Bitcoin, Solana and EVM assets are the first coverage target; additional networks and assets should be enabled only when their wallet support, route quality and recovery experience are clear.

“Most cryptocurrencies” cannot be promised as a fixed list. Assets, chains, liquidity and routes change, and a supported token may not have a usable market at a given time. Measure coverage by working routes and quote quality, not by the number of token names displayed.

## Current step: multi-chain swaps

The wallet app now has an integration point for the SwapKit widget. The provider advertises a non-custodial widget with quotes, wallet connection, transaction review and status tracking across 30+ networks, including Bitcoin and Solana. The project owner still needs to create the widget, choose the allowed assets and wallets, and restrict the widget key to the app's exact domains before the panel can go live.

The widget connects compatible wallets itself. It does not currently use the recovery phrase held by LaikosX's embedded wallet. That avoids giving an external integration access to the app's in-browser signing keys, while leaving a product gap: the built-in wallet and trade panel are not yet one connected experience. A later native integration should use audited chain-specific signing adapters and explicit per-trade approval, after a threat model and security review.

## Prioritized work

### 1. Finish and secure the provider setup

- Create a LaikosX widget and enable Bitcoin, Solana and selected high-liquidity assets first.
- Restrict widget credentials to production and development domains; do not use an unrestricted key.
- Configure the brand, fees (if any), available wallets, and allowed chains in the provider dashboard.
- Confirm quote details show the route, minimum received, price impact, provider and network fees, estimated time, and slippage before a user signs.
- Add clear pending, completed, refunded and failed states, with a link to the provider's tracking page.
- Keep unsupported routes visibly unavailable; never imply that every asset can be traded.

### 2. Make the wallet safer and easier to recover

- Commission independent reviews of key derivation, encrypted storage, transaction construction and dependency updates before real funds are recommended.
- Add hardware-wallet support and standard wallet connections such as WalletConnect where they fit the supported chains.
- Improve recovery guidance, encrypted backup export, account naming, and warnings before replacing a stored wallet.
- Add address book, recent recipients, copy-address checks and clearer network labels to reduce misdirected transfers.
- Simulate or inspect transactions before signing, and warn about unusual approvals, unlimited token allowances and suspicious destination contracts.

### 3. Make balances and activity useful

- Add reliable token discovery and verified token lists instead of relying on unchecked manual contract entry.
- Add transaction history with confirmations, fees, status, and explorer links across every enabled network.
- Add portfolio totals in a chosen fiat currency, asset allocation, and optional price alerts.
- Use reliable, monitored RPC and market-data providers with fallback behavior, rate limits and clear outage messages.

### 4. Add buying and selling with a regulated partner

- Treat card/bank purchases, cash withdrawals and a central order book as a separate product integration from decentralized swaps.
- Compare providers by countries served, fees, settlement time, identity checks, customer support, asset availability and custody model.
- Coinbase access requires the appropriate business onboarding and API permissions; a LaikosX wallet integration does not make LEY or another token Coinbase-listed.
- Before offering the service in the UK, obtain legal and compliance advice on the exact product, promotional pages and partner arrangement. FCA rules cover crypto financial promotions, and in-scope exchange or custody activity may require registration.

### 5. Earn trust before claiming “better”

- Benchmark executed quote quality, all-in cost, route success, completion time and asset coverage against established alternatives.
- Publish security review results, supported-network status, service uptime and incident response contacts.
- Add accessible mobile layouts, localization, support workflows and privacy-preserving analytics.
- Avoid a “better than established exchanges” claim until those measurements and security reviews support it.

## Release gates

1. **Prototype:** widget configured on a development domain, with small test transactions on supported routes.
2. **Limited beta:** domain-restricted provider credentials, reviewed disclosures, transaction tracking, support and independent security review.
3. **Public launch:** legal/compliance review for target countries, operational monitoring, incident response, partner agreements, and evidence that the product's security and quote quality meet its stated claims.

No release gate deploys or changes the Laikos token contracts. Token deployment, liquidity creation and centralized exchange listing are separate projects.

## References

- [SwapKit Widget](https://www.swapkit.dev/swap-widget/) — provider's widget coverage, wallet connections and setup model.
- [SwapKit API](https://www.swapkit.dev/swap-api/) — quoting, swap construction, status tracking and current provider limits/fees.
- [FCA: Who needs to register](https://www.fca.org.uk/firms/cryptoassets/who-needs-register) — UK crypto registration scope and financial promotions notes.
- [Coinbase Developer Platform](https://docs.cdp.coinbase.com/) — Coinbase developer and business onboarding documentation.
