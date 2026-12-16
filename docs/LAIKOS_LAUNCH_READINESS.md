# Laikos release readiness

Laikos is the brand. Ley Koin (LEY) is the token. LaikosX is the upcoming self-custody wallet.

- [Public Laikos site and sample-data walkthrough](https://laikos-ley-koin.beigehill133.chatgpt.site)
- [Ethereum LEY contract](https://etherscan.io/token/0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d)
- [LaikosX product roadmap](./LAIKOSX_PRODUCT_ROADMAP.md)
- [Project security review](./PROJECT_SECURITY_REVIEW.md)

## Ley Koin first

1. Direct people to the published address for Ethereum Mainnet (chain ID 1). Wallets may display the on-chain name **Laikos**, ticker **LEY**, and 18 decimals. The contract has a fixed supply of 8,231,613,070 LEY.
2. Submit wallet and explorer metadata requests using the existing Ethereum address and public brand site once the platform accepts the submitted proof of ownership. Track acceptance before announcing each listing. A wallet importing a token manually and an exchange listing are separate milestones.
3. Prepare Base using the [Base release gates](#base-release-gates). Publish any additional network address after its deployment, on-chain verification, completed round trip and independent review.
4. Assess venue requirements, market integrity controls, and liquidity separately. Existing LEY holdings stay in their current wallet until the owner explicitly authorises a specific transfer. Review treasury backups, signing devices and approvals before authorising any transfer.

## Base release gates

| Stage | Action and evidence |
| --- | --- |
| Local | Run `npm test -- --network hardhat`. The in-process route tests use Ethereum EID 30101 and Base EID 30184. They verify assigned ownership, zero initial satellite supply, escrow and mint on the outbound path, burn and release on the return path, and rejection of unauthorised delivery. |
| Testnet preparation | Run `node scripts/check-base-route.js testnet`. It reads chain IDs, endpoint code and EIDs, and verifies the existing test token's symbol, decimals, and supply. Reconfirm the recorded addresses against the [LayerZero deployment registry](https://metadata.layerzero-api.com/v1/metadata/deployments). Prepare exact constructor arguments and review delegate roles. |
| Testnet rehearsal | After transaction approval, exercise both directions on testnet with disposable keys and test tokens. Record allowance, recipient, fees, messages, rounding, replay behaviour, peer rejection, recovery from failed delivery, escrow and satellite balances. |
| Independent release review | Review adapter uniqueness, code verification, multisig/delegate ownership, the exact peer pair, DVN and executor configuration on both legs, and monitoring and response responsibilities. Audit the fixed-supply invariant, particularly through failed or pending messages. Obtain explicit sign-off on the deployment, peer and test transactions. |
| Release | Once separately authorised, verify the zero-supply Base representation, use a small approved round trip, confirm operational alerts and publish the verified Base address. Check separately before extending the route to any other chain. |

The local endpoint fixture tests OFT integration within Hardhat. End-to-end message delivery, replay handling, fees, security settings and timing require the testnet rehearsal.

### Base route configuration

| Network | EVM chain ID | LayerZero EID | Endpoint V2 |
| --- | --- | --- | --- |
| Ethereum Mainnet | 1 | 30101 | `0x1a44076050125825900e736c501f859c50fe728c` |
| Base Mainnet | 8453 | 30184 | `0x1a44076050125825900e736c501f859c50fe728c` |
| Ethereum Sepolia | 11155111 | 40161 | `0x6edce65403992e310a62460808c4b910d972f10f` |
| Base Sepolia | 84532 | 40245 | `0x6edce65403992e310a62460808c4b910d972f10f` |

Run `node scripts/check-base-route.js mainnet` for the same read-only checks on the production networks. The preflight uses public RPCs by default and accepts the RPC environment variables in `.env.example`. Both checks use public contract addresses and require neither a wallet nor a signer.

The testnet deployment approval should name the authorised deployer, delegates on both chains, fee bounds, and amount of verified test LEY for the round trip. The Sepolia source adapter takes the existing test ERC-20 `0x899FF3B027580d439A6789D87f673C2820Fe85Ff`, the Ethereum Sepolia endpoint above, and the approved test delegate. The Base Sepolia OFT takes `Laikos`, `LEY`, the Base Sepolia endpoint above, and the approved Base Sepolia delegate. Both scripts require `ALLOW_TESTNET_DEPLOYMENT=true` for this rehearsal. Obtain approval for peer configuration and the test transfers, and review message library, DVN and executor settings in both directions before transferring.

Build and verify the adapter with the Solidity settings in `hardhat.config.js`. An unsigned Sepolia constructor simulation on 10 December 2026 exceeded the public RPC's gas ceiling with the default build and completed with the adapter-only optimised build. Re-estimate from the approved test signer before signing and include constructor gas, LayerZero fees, and the Base data fee in the rehearsal record.

Wallets show an Ethereum LEY transfer on Ethereum Mainnet. A Base representation requires its own verified address and a completed bridge transfer. Publish the Base token address after the release gates have passed.

### Fund the Base Sepolia rehearsal

Use a dedicated test account. Start with 0.001 test ETH on each Sepolia network and adjust after checking the deploy and bridge fee estimates for that signer. Check existing balances and any pending faucet request before requesting more. [Base funding options](https://docs.base.org/get-started/get-funds)

Run `node scripts/check-base-route.js testnet 0xYourPublicAddress`, replacing `0xYourPublicAddress` with the test account's public address. The preflight reports ETH on both testnets and LEY on Ethereum Sepolia. Compare those balances with the estimated rehearsal costs before signing.

If there is enough test ETH on Ethereum Sepolia, use the standard bridge to fund the same account on Base Sepolia:

1. Open Superbridge. In the globe menu, turn on **Enable testnets** and look for the **Testnet** label above the form. [Bridge links in the Base documentation](https://docs.base.org/base-chain/network-information/ecosystem-bridges)
2. Select **ETH on Sepolia** as the source and **ETH on Base Sepolia** as the destination. Review the amount and destination account. MetaMask's mobile browser can keep the site and wallet confirmation in the same app.
3. Confirm the deposit in the wallet only when the sending network is **Sepolia** (chain ID `11155111`). Save the transaction hash and check for a successful source receipt and credited test ETH on **Base Sepolia** (chain ID `84532`) before proceeding with the rehearsal.

## Closed Android wallet pilot

Use disposable test accounts and testnet funds. Reserve the first build for invited testers.

1. Build from the reviewed release branch. Use the Android SDK required by the installed Capacitor version, a separate test application ID, and a restricted test distribution channel. Verify the signing certificate, build hash, enabled networks, store disclosures and crash reporting configuration before sharing.
2. Test a clean install, wallet creation, phrase backup and recovery, lock/unlock, relaunch, OS upgrade, reinstall, app backup, background screenshots, clipboard exposure, and compromised-device behaviour on physical devices. Use disposable phrases throughout.
3. Test receiving, sending, fee estimates, chain and token selection, wrong-address handling, RPC outages, and interrupted network requests. Inspect Android logs, app storage, and network destinations for any sensitive data.
4. Verify the swap partner's legal entity, authorisation for the target markets, supported assets, quote and fee disclosures, wallet handoff, complaint handling, and incident escalation. Confirm who accepts orders and who processes data. Keep customer keys and signing on the device.
5. Obtain independent wallet security review and resolve release-blocking findings. Approve the app-store release and market scope separately. Enable real-funds access after those gates and advance by cohort with monitoring and a rollback procedure.

## Social drafts

Review these against the live site before publishing from an authorised Laikos account.

**Launch**

Meet Laikos. Ley Koin (LEY) is our Ethereum token, and LaikosX is the wallet we’re building. The new site has the verified LEY contract address and a walkthrough of the wallet. https://laikos-ley-koin.beigehill133.chatgpt.site

**Verify LEY**

Looking for Ley Koin? Verify the Ethereum contract address on the Laikos website before adding LEY to your wallet. Some wallets display the on-chain name Laikos. https://laikos-ley-koin.beigehill133.chatgpt.site

**LaikosX preview**

Take a look at LaikosX, our upcoming self-custody wallet. The walkthrough uses sample balances and activity, so you can explore it without connecting a wallet. https://laikos-ley-koin.beigehill133.chatgpt.site
