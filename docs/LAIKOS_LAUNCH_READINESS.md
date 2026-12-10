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
| Testnet preparation | Reconfirm current Ethereum Sepolia and Base Sepolia endpoints, chain IDs and EIDs from official [LayerZero deployments](https://docs.layerzero.network/v2/deployments/deployed-contracts). Prepare exact source and destination constructor arguments, review delegate roles, and record the source token address and code. |
| Testnet rehearsal | After transaction approval, exercise both directions on testnet with disposable keys and test tokens. Record allowance, recipient, fees, messages, rounding, replay behaviour, peer rejection, recovery from failed delivery, escrow and satellite balances. |
| Independent release review | Review adapter uniqueness, code verification, multisig/delegate ownership, the exact peer pair, DVN and executor configuration on both legs, and monitoring and response responsibilities. Audit the fixed-supply invariant, particularly through failed or pending messages. Obtain explicit sign-off on the deployment, peer and test transactions. |
| Release | Once separately authorised, verify the zero-supply Base representation, use a small approved round trip, confirm operational alerts and publish the verified Base address. Check separately before extending the route to any other chain. |

The local endpoint fixture tests OFT integration within Hardhat. Live endpoint verification, message libraries, replay handling, fees, security settings and timing require the testnet rehearsal.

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
