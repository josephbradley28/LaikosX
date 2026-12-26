// All VITE_ settings are public at build time. Reject private Alchemy app keys
// before they can enter a web or Capacitor wallet bundle. This is a targeted
// safeguard, not a general-purpose secret scanner.
const alchemyHost = hostname => /(^|\.)(alchemy\.com|alchemyapi\.io)$/i.test(hostname.replace(/\.+$/, ""));

function keyBearingAlchemyUrl(value) {
  try {
    const url = new URL(value);
    if (!alchemyHost(url.hostname)) return false;
    let path = url.pathname;
    try { path = decodeURIComponent(path); } catch { /* Inspect the raw path. */ }
    // Older app keys may have no alch_ prefix.
    return /\/v[0-9]+\/+[^/]+/i.test(path) ||
      [...url.searchParams.keys()].some(k => /key|token|secret|auth/i.test(k)) ||
      Boolean(url.username || url.password);
  } catch {
    return false;
  }
}

export function assertPublicWalletEnvironment(env) {
  for (const [name, raw] of Object.entries(env)) {
    if (!name.startsWith("VITE_") || typeof raw !== "string" || !raw.trim()) continue;
    const value = raw.trim();
    // Prefer rejecting an incidental matching token over exposing a key.
    // Test URL values under every public setting, including plain embedded URLs.
    const blocked = /alch_[A-Za-z0-9_-]+/i.test(value) ||
      /^VITE_.*ALCHEMY.*(?:KEY|TOKEN|SECRET)/i.test(name) ||
      keyBearingAlchemyUrl(value) ||
      [...value.matchAll(/(?:https?|wss?):\/\/[^\s"'<>\\]+/gi)]
        .some(match => keyBearingAlchemyUrl(match[0]));
    if (blocked) throw new Error("Private Alchemy credential detected in " + name + ". Use a public RPC endpoint or a private backend binding.");
  }
}
