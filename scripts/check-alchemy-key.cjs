"use strict";

// This is an opt-in read-only check. Never print RPC responses, credential
// values, request headers or provider errors, which may contain secrets.
const networks = Object.freeze({
  ethereum: { url: "https://eth-mainnet.g.alchemy.com/v2", chainId: "0x1" },
  sepolia: { url: "https://eth-sepolia.g.alchemy.com/v2", chainId: "0xaa36a7" },
  base: { url: "https://base-mainnet.g.alchemy.com/v2", chainId: "0x2105" },
  "base-sepolia": { url: "https://base-sepolia.g.alchemy.com/v2", chainId: "0x14a34" }
});

async function checkAlchemyKey({ network = "ethereum", key, fetchFn = globalThis.fetch }) {
  if (!Object.hasOwn(networks, network)) return { ok: false, code: "unsupported-network" };
  if (typeof key !== "string" || !key.trim()) return { ok: false, code: "missing-private-binding" };
  const entry = networks[network];
  try {
    const response = await fetchFn(entry.url, {
      method: "POST",
      redirect: "error",
      headers: { Authorization: "Bearer " + key.trim(), "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] }),
      signal: AbortSignal.timeout(10000)
    });
    if (response.status === 401 || response.status === 403) return { ok: false, code: "authentication-or-restriction" };
    if (response.status === 429) return { ok: false, code: "rate-limited" };
    if (!response.ok) return { ok: false, code: "http-failure" };
    const data = await response.json();
    if (data?.error || data?.id !== 1 || data?.jsonrpc !== "2.0") return { ok: false, code: "rpc-failure" };
    if (typeof data?.result !== "string" || data.result.toLowerCase() !== entry.chainId) {
      return { ok: false, code: "unexpected-chain" };
    }
    return { ok: true, code: "verified-chain" };
  } catch {
    return { ok: false, code: "request-failure" };
  }
}

if (require.main === module) {
  (async () => {
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length === 1 && !Object.hasOwn(networks, args[0]))) {
      console.error("Usage: node scripts/check-alchemy-key.cjs [ethereum|sepolia|base|base-sepolia]");
      process.exitCode = 1;
      return;
    }
    const network = args[0] || "ethereum";
    const result = await checkAlchemyKey({ network, key: process.env.ALCHEMY_API_KEY });
    console.log("Alchemy read-only check (" + network + "): " + result.code);
    process.exitCode = result.ok ? 0 : 1;
  })();
}

module.exports = { checkAlchemyKey };
