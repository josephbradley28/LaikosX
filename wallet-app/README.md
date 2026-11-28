# LaikosX Wallet

A browser-based, self-custody multichain wallet for LaikosX. It supports native coins on Bitcoin, Solana, and EVM networks, plus user-added ERC-20 tokens on EVM networks. This is an early prototype and has not been professionally audited. Do not use it to store significant funds.

## Features

- Create a wallet on this device or import a standard recovery phrase.
- Encrypt the wallet with a password and keep the encrypted keystore in this browser's local storage.
- Connect an existing browser wallet such as MetaMask.
- Switch among Bitcoin mainnet, Solana mainnet, Ethereum, Sepolia, Base, Polygon, Arbitrum One, Optimism, BNB Smart Chain, and Avalanche C-Chain.
- Derive a Bitcoin SegWit address (BIP84) and a Solana address from the same recovery phrase used by the EVM wallet.
- View BTC, SOL, and EVM native coin balances; add ERC-20 tokens by contract address on EVM networks.
- Send native BTC, SOL, or an EVM coin, and send added ERC-20 tokens on EVM networks.
- Open Uniswap on Ethereum, Base, Polygon, Arbitrum, or Optimism to check for an available swap route.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL Vite prints in a browser. For production assets, run `npm run build`; the generated files go in `dist/`.

## Wallet and recovery

The recovery phrase and signing keys are processed in the browser. LaikosX does not send them to a server. For a newly created or imported wallet, the app stores only an encrypted Ethereum keystore in browser local storage; Bitcoin and Solana keys are derived in memory from the decrypted phrase when needed. Unlocking decrypts the keystore for the current session. Lock the wallet when finished, and keep an offline recovery phrase backup. Clearing browser data may remove the encrypted wallet. LaikosX cannot reset the password or recover a missing phrase.

Anyone with the recovery phrase can control the wallet. Never share it, paste it into messages, or save it in a screenshot. This prototype has not received a security audit; use a separate low-value wallet while reviewing it.

## Networks and trading

The app reads the existing LEY contract on Ethereum and Sepolia. Other EVM networks show LEY only if the user imports a token contract there. Token imports are not verified: anyone can create a token with a familiar name or symbol, so compare the contract address with a trusted project source before adding, sending, or trading it. Bitcoin and Solana support in this version covers only their native coins; it does not include Bitcoin assets or Solana SPL tokens. Browser extension wallets are supported on the EVM networks; BTC and SOL require a LaikosX phrase wallet. Cross-chain transfers are not supported by this wallet app.

Built-in RPC endpoints and Bitcoin's public mempool.space API may be unavailable or rate limited. Optional RPC overrides can be provided at build time with `VITE_ETHEREUM_RPC_URL`, `VITE_SEPOLIA_RPC_URL`, and `VITE_SOLANA_RPC_URL`; a key embedded in a browser app is visible to users, so use only public endpoints or keys restricted for public use.

Trading opens Uniswap on supported networks; swaps are performed by that external service after the user reviews and signs them. The link does not guarantee that a token has a market or liquidity. BNB Smart Chain and Avalanche are currently wallet networks only and have no built-in exchange link. The app does not provide a Coinbase listing or exchange account integration.

Bitcoin send flow uses confirmed UTXOs, a public fee estimate, and Bitcoin mainnet broadcast; Solana uses a public mainnet RPC. Review addresses and fees carefully because transfers cannot be reversed. Adding these wallet networks does not deploy LEY representations, connect LayerZero routes, create liquidity, or list LEY or other assets on Coinbase. Use a separate low-value wallet until the app has undergone a professional security review.
