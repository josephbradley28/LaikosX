// All VITE_ settings are public at build time. Reject private Alchemy app keys
// before they can enter a web or Capacitor wallet bundle.
const alchemyHost = hostname => /(^|\.)(alchemy\.com|alchemyapi\.io)$/i.test(hostname);

export function assertPublicWalletEnvironment(env) {
  for (const [name, raw] of Object.entries(env)) {
    if (!name.startsWith("VITE_") || typeof raw !== "string" || !raw.trim()) continue;
    const value = raw.trim();
    let blocked = /\balch_[A-Za-z0-9_-]+/i.test(value) || /^VITE_ALCHEMY_.*(?:KEY|TOKEN|SECRET)/i.test(name);
    if (/^VITE_.*_RPC_URL$/.test(name)) {
      try {
        const rpcUrl = new URL(value);
        // Historical app keys may lack the alch_ prefix.
        blocked ||= alchemyHost(rpcUrl.hostname) && (
          /\/v[0-9]+\/[^/]+/i.test(rpcUrl.pathname) ||
          [...rpcUrl.searchParams.keys()].some(k => /key|token|secret|auth/i.test(k)) ||
          Boolean(rpcUrl.username || rpcUrl.password)
        );
      } catch {
        // Invalid URLs are handled by the existing wallet configuration.
      }
    }
    if (blocked) throw new Error("Private Alchemy credential detected in " + name + ". Use a public RPC endpoint or a private backend binding.");
  }
}
