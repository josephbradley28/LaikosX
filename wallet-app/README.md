# LaikosX Wallet

A browser-based, self-custody multichain wallet for LaikosX. It supports native coins on Bitcoin, Solana, and EVM networks, plus user-added ERC-20 tokens on EVM networks. This is an early prototype and has not been professionally audited. Do not use it to store significant funds.

## Features

- Create a wallet on this device or import a standard recovery phrase.
- Encrypt the wallet with a password; native Android/iOS builds store the encrypted keystore in device KeyStore/Keychain storage, while the web version uses browser local storage.
- Connect an existing browser wallet such as MetaMask.
- Switch among Bitcoin mainnet, Solana mainnet, Ethereum, Sepolia, Base, Polygon, Arbitrum One, Optimism, BNB Smart Chain, and Avalanche C-Chain.
- Derive a Bitcoin SegWit address (BIP84) and a Solana address from the same recovery phrase used by the EVM wallet.
- View BTC, SOL, and EVM native coin balances; add ERC-20 tokens by contract address on EVM networks.
- View Binance spot market prices, 24-hour change and volume for selected major cryptocurrencies; search markets and save a local watchlist.
- Send a selected coin to the swap panel as the desired output asset, when the provider supports a route.
- Send native BTC, SOL, or an EVM coin, and send added ERC-20 tokens on EVM networks.
- Confirm the recipient, asset, network, amount and estimated network fee on a review screen before sending.
- View recent sends recorded on this device and export those records as CSV.
- Embed a non-custodial SwapKit trade panel for supported assets across its enabled networks, including Bitcoin and Solana.
- Keep the existing Uniswap links as a fallback while the trade widget is not configured.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL Vite prints in a browser. For production assets, run `npm run build`; the generated files go in `dist/`.

## Android and iPhone builds

LaikosX is configured to package the web app as a native Android or iOS app with Capacitor. This is a build setup, not a store submission: a signed installable app still needs to be built and tested in the platform tools, and the store accounts and licensing requirements in [`../docs/MOBILE_RELEASE_READINESS.md`](../docs/MOBILE_RELEASE_READINESS.md) must be met.

The Ley Koin artwork is at `assets/ley-coin.png`. LaikosX uses a related app mark at `assets/icon.png`, made by rotating the green plus 45 degrees into an X. The app mark is also used for its browser shortcut and Capacitor icon source.

For Android, install Android Studio and its SDK, then run:

```sh
npm install
npm run mobile:android:add
npm run mobile:assets
npm run mobile:android
npm run mobile:android:open
```

In Android Studio, test on devices, configure a production signing key outside this repository, and build a signed Android App Bundle for Play Console. Never commit signing keys or passwords.

For iPhone, use a Mac with Xcode installed:

```sh
npm install
npm run mobile:ios:add
npm run mobile:assets
npm run mobile:ios
npm run mobile:ios:open
```

In Xcode, select the Apple Developer team, configure signing and app capabilities, test on devices, and archive for App Store Connect. The iOS project must be generated on macOS. Do not commit private signing certificates or provisioning secrets.

The current Capacitor bundle identifier is `com.laikosx.wallet`. It is provisional: confirm the publisher's legal entity and permanent app identifier before registering either store listing. Changing it later creates a different app in the stores.

## Wallet and recovery

The recovery phrase and signing keys are processed on the device. LaikosX does not send them to a server. The recovery phrase creates the encrypted wallet keystore; native Android/iOS builds store that encrypted keystore using KeyStore/Keychain-backed secure storage, and the web build stores it in browser local storage. When a native build starts, it moves any old browser-stored keystore into secure storage and checks the saved value before removing the old copy. If that check fails, it leaves the old data untouched and displays an error. Bitcoin and Solana keys are derived in memory from the decrypted phrase when needed. New wallets ask the user to verify two randomly selected recovery words before saving. Lock the wallet when finished and keep an offline recovery phrase backup. LaikosX cannot reset the password or recover a missing phrase.

Anyone with the recovery phrase can control the wallet. Never share it, paste it into messages, or save it in a screenshot. The app and its native secure-storage integration have not received an independent security audit or real-device validation; use a separate low-value wallet while reviewing it. The activity list is local-only and includes only sends recorded by this app on this device, not all incoming/outgoing chain activity or a tax report. Fee previews are estimates and final network fees can differ.

## Networks and trading

The app displays Ley Koin (LEY) on Ethereum and Sepolia. The deployed ERC-20 contracts report the name Laikos. Other EVM networks show LEY only if the user imports a token contract there. Token imports are not verified: anyone can create a token with a familiar name or symbol, so compare the contract address with a trusted project source before adding, sending, or trading it. The wallet balance and send screens cover native BTC and SOL plus EVM assets. The Markets screen reads a selected list of Binance spot pairs and refreshes them every 60 seconds; these are Binance reference prices, not a price available from every exchange or a guaranteed execution price. The local watchlist stays on the device. The embedded trade panel can offer BTC, SOL, EVM and other supported assets after it is configured. Market actions can preselect a SwapKit output asset, but available assets, routes and liquidity depend on the provider and can change. Cross-chain swaps are routed through the provider when supported; LaikosX does not hold swap funds.

Built-in RPC endpoints and Bitcoin's public mempool.space API may be unavailable or rate limited. Optional RPC overrides can be provided at build time with `VITE_ETHEREUM_RPC_URL`, `VITE_SEPOLIA_RPC_URL`, and `VITE_SOLANA_RPC_URL`; a key embedded in a browser app is visible to users, so use only public endpoints or keys restricted for public use.

### Enable the trade panel

1. Create a SwapKit widget in the [SwapKit dashboard](https://dashboard.swapkit.dev) and configure the chains, assets and wallets in Widget Studio.
2. Restrict the widget key to the exact LaikosX production domain (and a separate local development domain if needed).
3. Copy `.env.example` to `.env.local`, then set `VITE_SWAPKIT_WIDGET_ID` and `VITE_SWAPKIT_WIDGET_KEY`.
4. Restart Vite or rebuild the static app. The provider widget will appear in the Trade section.

The widget connects wallets supported by SwapKit. It does not automatically connect or import the phrase stored in LaikosX's built-in wallet; users choose a compatible wallet inside the widget. Do not use an unrestricted key in the browser. A Buy/Swap action starts a crypto-to-crypto swap when the widget is configured and the provider can quote a route. Card or bank purchases are not enabled. A listed market asset does not guarantee a live swap route or successful execution.

When no widget is configured, the Trade section shows setup instructions and retains existing Uniswap links on Ethereum, Base, Polygon, Arbitrum and Optimism. Sepolia swaps stay disabled. LaikosX does not provide a Coinbase listing or Coinbase exchange account integration.

Bitcoin send flow uses confirmed UTXOs, a public fee estimate, and Bitcoin mainnet broadcast; Solana uses a public mainnet RPC. Review addresses and fees carefully because transfers cannot be reversed. Adding these wallet networks does not deploy LEY representations, connect LayerZero routes, create liquidity, or list LEY or other assets on Coinbase. Use a separate low-value wallet until the wallet and trade integration have undergone a professional security review.
