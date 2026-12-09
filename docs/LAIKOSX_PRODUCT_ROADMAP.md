# LaikosX and Ley Koin: work completed and next gates

This roadmap separates changes made in the project from work that depends on external providers, auditors, legal advice or on-chain operations. A wallet that can display or send an asset does not mean the asset is listed, liquid, bridged, or available to trade everywhere.

## App improvements completed in the project

1. **Safer key storage path:** native Android/iOS builds use Keychain/KeyStore-backed secure storage for the encrypted wallet keystore. On first startup, an existing browser-stored keystore is copied and verified before its old copy is removed; on a verification failure the old copy is retained. The web build continues to use browser storage. This is not a security audit or device validation.
2. **Recovery backup check:** new wallet creation asks the user to verify two randomly selected recovery words before it saves the encrypted wallet.
3. **Transfer review:** send flow estimates the network fee, then shows asset, network, recipient, amount and fee before the user confirms. Estimates are not final quotes; transactions can be irreversible.
4. **Recent sends and export:** successful sends recorded by this app are kept locally, with explorer links and a CSV export. This is not full chain history or tax reporting.
5. **Trading readiness:** the app keeps a provider-widget integration point for supported swaps and explains that the owner must configure restricted credentials. It does not claim that every asset has a route, or connect the provider widget to the built-in recovery-phrase wallet.
6. **Live market watch:** the app displays current Binance spot USDT reference prices, 24-hour movement and volume for a selected group of major assets, refreshes once per minute, and saves a user watchlist on-device. A market action can preselect a supported SwapKit output asset. The displayed exchange price is not the actual swap quote.

## Ley Koin improvements completed in the project

1. **Clear token description:** documentation states that LEY is an ERC-20 token and distinguishes it from the LaikosX app.
2. **Supply clarity:** documentation records the fixed 8,231,613,070 LEY supply with 18 decimals and explains that the standard contract mints once at deployment. No automatic deflation, staking, dividend, governance vote or asset claim is promised by that contract.
3. **Cross-chain safety description:** documentation explains the intended lock/mint and burn/release model and states that a bridge route only exists after deployment, peer configuration, security settings and testing. It does not claim Solana or every chain is already supported.
4. **Utility honesty:** possible uses are described as future ideas unless implemented; no utility is represented as live solely because it appears on a roadmap.
5. **Market status honesty:** the project does not claim verified liquidity, market makers, exchange listings or Coinbase support without evidence.

## Remaining gates before real funds or public trading

- Commission an independent mobile-app and smart-contract security review, then fix and retest every finding.
- Build and validate signed Android/iOS apps on real devices, including secure storage migration and recovery scenarios.
- Configure the swap provider, restrict its key to exact domains, and run small test transactions on explicitly enabled routes.
- Review a commercial market-data license and service terms before public launch; the current Binance feed is a single-exchange reference, not a cross-market aggregated quote.
- Add reliable, monitored RPC, market-price and chain-history providers with fallback behavior and clear service status.
- For UK fiat buy/sell or exchange services, obtain legal/compliance review and contract with an appropriately authorized provider. Store distribution also requires publisher accounts, signed builds and review.
- If cross-chain LEY is desired, complete a separate reviewed deployment plan for every route. Verify live contract addresses, peers and message-security settings publicly. Non-EVM chains require their own implementation.
- Publish an evidence-backed token distribution, vesting and treasury report; establish real utility and real liquidity before making claims about either.
- Pursue exchange listings through each exchange's official onboarding. A wallet app or token contract does not create a listing.

## References

- [OWASP MASVS](https://mas.owasp.org/MASVS/) — mobile security verification areas.
- [Apple App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/) — wallet and exchange app review requirements.
- [Google Play financial features policy](https://support.google.com/googleplay/android-developer/answer/13849271) — financial product declarations and requirements.
- [FCA: Who needs to register](https://www.fca.org.uk/firms/cryptoassets/who-needs-register) — UK crypto registration scope.
- [SwapKit Widget](https://www.swapkit.dev/swap-widget/) — provider integration and supported routes.
- [Coinbase Developer Platform](https://docs.cdp.coinbase.com/) — separate Coinbase developer and business onboarding.
