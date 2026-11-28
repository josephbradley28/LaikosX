# LaikosX Wallet

A browser-based, self-custody EVM wallet for LaikosX. It supports native coins and user-added ERC-20 tokens on its listed networks. This is an early prototype and has not been professionally audited. Do not use it to store significant funds.

## Features

- Create a wallet on this device or import a standard EVM recovery phrase.
- Encrypt the wallet with a password and keep the encrypted keystore in this browser's local storage.
- Connect an existing browser wallet such as MetaMask.
- Switch among Ethereum, Sepolia, Base, Polygon, Arbitrum One, Optimism, BNB Smart Chain, and Avalanche C-Chain.
- View native coin balances and add ERC-20 tokens by contract address on the selected network.
- Send a supported network's native coin or any added ERC-20 token after the wallet signs the transfer.
- Open Uniswap on Ethereum, Base, Polygon, Arbitrum, or Optimism to check for an available swap route.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL Vite prints in a browser. For production assets, run `npm run build`; the generated files go in `dist/`.

## Wallet and recovery

The recovery phrase and signing key are processed in the browser. LaikosX does not send them to a server. For a newly created or imported wallet, the app stores only an encrypted Ethereum keystore in browser local storage. Unlocking decrypts it in browser memory for the current session. Lock the wallet when finished, and keep an offline recovery phrase backup. Clearing browser data may remove the encrypted wallet. LaikosX cannot reset the password or recover a missing phrase.

Anyone with the recovery phrase can control the wallet. Never share it, paste it into messages, or save it in a screenshot. This prototype has not received a security audit; use a separate low-value wallet while reviewing it.

## Networks and trading

The app reads the existing LEY contract on Ethereum and Sepolia. Other networks show LEY only if the user imports a token contract there. Token imports are not verified: anyone can create a token with a familiar name or symbol, so compare the contract address with a trusted project source before adding, sending, or trading it. Bitcoin, Solana, exchange accounts, and cross-chain transfers are not supported by this prototype.

Built-in RPC endpoints are public community endpoints and may be unavailable or rate limited. Optional RPC overrides can be provided at build time with `VITE_ETHEREUM_RPC_URL` and `VITE_SEPOLIA_RPC_URL`; a key embedded in a browser app is visible to users, so use only public endpoints or keys restricted for public use.

Trading opens Uniswap on supported networks; swaps are performed by that external service after the user reviews and signs them. The link does not guarantee that a token has a market or liquidity. BNB Smart Chain and Avalanche are currently wallet networks only and have no built-in exchange link. The app does not provide a Coinbase listing or exchange account integration.

The embedded wallet derives one EVM address from a standard recovery phrase. It does not derive Bitcoin or Solana addresses, and adding networks here does not deploy LEY representations or connect LayerZero routes. Use a separate low-value wallet until the app has undergone a professional security review.
