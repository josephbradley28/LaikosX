# LaikosX mobile store release readiness

## Current state

LaikosX now has Capacitor configuration and scripts for packaging the existing React wallet as Android and iOS apps. The repository does not yet contain signed store binaries, store listings, or a completed platform security review. It is therefore not currently downloadable from Google Play or Apple's App Store.

The app identifier `com.laikosx.wallet` is provisional. Choose the permanent publisher identity and identifier before creating store listings.

## Build requirements

- **Android:** Android Studio and Android SDK are required to generate, run, sign, and package an Android App Bundle. Use the `mobile:android:*` scripts in `wallet-app/` and keep signing keys outside Git.
- **iPhone:** Xcode on macOS is required to generate the iOS project, sign it, test it on devices, and archive it for App Store Connect. Use the `mobile:ios:*` scripts in `wallet-app/`.
- Both platforms need device testing, final app icons and screenshots, a privacy policy, support contact, accurate store disclosures, and production configuration for the trade provider.

## Store and jurisdiction requirements

Store availability depends on the publisher's identity, service model, licenses, and the countries where the app is offered. Google Play's current policy requires crypto wallet/exchange apps to meet local rules and, for UK-distributed exchange or wallet services, requires the developer to be registered with the FCA. The Play Console financial-features declaration and country availability must match the actual service and authorizations.

Apple's rules allow crypto wallet apps from organization-enrolled developers. Crypto exchange functionality must be offered only where the app has the required licenses and permissions; Apple may request licensing or third-party partnership evidence. Store approval is decided by the stores and cannot be guaranteed by a successful build.

Before offering the app in any country, the publisher should obtain jurisdiction-specific legal advice and confirm the exact requirements for the wallet, swaps, custody model, fiat on/off ramps, and any exchange service. Until the publisher is eligible, restrict distribution to permitted territories and functionality.

## Security and product release gates

This app has not received a professional wallet security audit. Before production use, commission independent review of key generation, encrypted key storage, recovery, transaction construction and signing, dependency supply chain, and the embedded swap provider. Validate recovery and transaction flows on real devices with test funds. Keep meaningful funds out until those checks are complete.

The current mobile wrapper does not itself add fiat deposits, order-book trading, Coinbase connectivity, or custody. The embedded SwapKit panel is a third-party swap interface and requires the project owner to configure a restricted provider key and select supported chains/assets. Review provider terms, fees, privacy disclosures, and device behavior before release.

## Release checklist

1. Confirm the publishing legal entity, official domain, permanent app identifier, and jurisdictions.
2. Verify required registrations, exchange permissions, and partner agreements for each selected jurisdiction.
3. Configure the trade provider for the production app origin and approved mobile use.
4. Complete an independent security review and fix findings; test backup, recovery, send, and swap behavior on devices.
5. Generate Android/iOS projects, configure store signing, and build signed release artifacts using the instructions in [`../wallet-app/README.md`](../wallet-app/README.md).
6. Prepare privacy policy, support details, store descriptions, screenshots, age/content information, and financial-feature declarations.
7. Submit through Play Console and App Store Connect, then wait for review and approval before announcing availability.
