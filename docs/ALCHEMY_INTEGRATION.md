# Alchemy integration

This setup adds Alchemy to Codex development workflows for LaikosX. The Hardhat project continues to use its existing environment-based RPC configuration.

## Agent skills and MCP

- The official `alchemy-api` and `alchemy-mcp` skills are installed under `.agents/skills/`. Their upstream revision is recorded in `skills-lock.json`. The wallet-based `agentic-gateway` skill is stored as reference material outside the active skill directory. [Alchemy Agent Skills](https://www.alchemy.com/docs/alchemy-agent-skills.md)
- The project configures Alchemy's hosted MCP endpoint with OAuth and OS keyring storage. The Codex tool allowlist covers account selection, usage and network reads, and limited blockchain reads. From a trusted checkout with a keyring available, run `codex mcp login alchemy` and complete browser consent. The Codex MCP consent for this integration is pending. [Alchemy MCP setup](https://www.alchemy.com/docs/alchemy-mcp-server.md)
- For application-side use, provide `ALCHEMY_API_KEY` through a private runtime environment or secret store when needed. Keep private credentials out of frontend build variables, source control, and logs. The browser OAuth flow needs no API key.

## Deployment scope

The canonical LEY source contract and recorded deployed addresses are preserved. The Hardhat ZetaChain entries are optional and disabled by default. The repository contains no documented LEY deployment or LayerZero peer on ZetaChain. Verify any separately managed deployment and bridge configuration before the chain halts. [ZetaChain governance proposal 70](https://hub.zetachain.com/governance/proposal/70)

Credential response remains a private owner and team-admin task. See the [replacement and revocation plan](ALCHEMY_CREDENTIAL_CUTOVER.md) for the cutover procedure.

## Build verification

- Hardhat uses a root npm lockfile, project-local legacy peer resolution, and explicit dependencies for the Hardhat Toolbox and LayerZero packages it loads. This works around an ethers v5 peer requirement from an Optimism adapter outside this project's Solidity import graph while preserving ethers v6.
- Both OFT constructors initialise OpenZeppelin's `Ownable` with the existing delegate argument, matching LayerZero's reference implementation examples. Their argument lists and the deployment scripts are preserved.
- Verification covers a clean root `npm ci`, the Solidity compile, and the existing in-process Hardhat tests. A local constructor simulation with stub dependencies covered both OFT wrappers. The build checks do not establish live bridge readiness.
