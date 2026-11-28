LaikosX Wallet prototype

This is an early, unaudited, self-custody wallet interface for LEY. Do not use it to store significant funds.

Features include creating or importing an EVM recovery phrase, encrypting the wallet in the current browser, connecting an existing browser wallet, viewing ETH and LEY balances on Ethereum or Sepolia, and sending LEY. Swaps open Uniswap and work only if a valid pool with enough liquidity exists.

## Run locally

From this folder, run npm install and then npm run dev. Use npm run build to make production files.

## Wallet recovery and security

The recovery phrase and signing key are processed in the browser and are not sent to a LaikosX server. Only an encrypted keystore is saved in browser local storage. Keep a private offline backup of the recovery phrase. Clearing browser data can remove the encrypted keystore; LaikosX cannot reset its password or recover a missing phrase.

Anyone with the recovery phrase can control the wallet. Never share it or store it in a screenshot. This prototype has not received a security audit; use a low-value wallet while reviewing it.

## Networks and swaps

This version supports Ethereum Mainnet and Sepolia only. The default RPC endpoints are public community services and may be rate limited. Swaps open Uniswap; the user must select the correct LEY contract, check for liquidity, and approve every transaction in the wallet. Token deployment does not create a market.
