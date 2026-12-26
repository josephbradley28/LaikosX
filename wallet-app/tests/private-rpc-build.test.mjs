// Integration replay: npm ci in wallet-app, then run this file with node --test.
// No provider requests or real credentials. The fixture copies the actual
// wallet entrypoints and config, but intentionally excludes every real .env.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const wallet = dirname(dirname(fileURLToPath(import.meta.url)));
const vite = join(wallet, "node_modules", "vite", "bin", "vite.js");
const privateMarker = "alch_SYNTHETIC_PRIVATE_BINDING_ONLY";
const legacy = "SYNTHETIC_LEGACY_PLACEHOLDER";
const publicMarker = "SYNTHETIC_PUBLIC_WIDGET_ID";

function contains(root, marker) {
  return readdirSync(root, { withFileTypes: true }).some(entry => {
    const path = join(root, entry.name);
    return entry.isDirectory() ? contains(path, marker) : readFileSync(path).includes(marker);
  });
}

test("real Vite production-build credential guard", async t => {
  assert.ok(existsSync(vite), "Install wallet-app lockfile dependencies first.");
  // A temporary child directory resolves the wallet's installed dependencies
  // without inheriting its actual .env files or writing into its dist folder.
  const fixture = mkdtempSync(join(wallet, ".guard-build-test-"));
  t.after(() => rmSync(fixture, { recursive: true, force: true }));
  for (const item of ["package.json", "vite.config.js", "private-rpc-guard.mjs", "index.html", "main.jsx", "style.css", "assets", "public"]) {
    cpSync(join(wallet, item), join(fixture, item), { recursive: true });
  }
  const safeEnv = Object.fromEntries(
    ["PATH", "Path", "HOME", "USERPROFILE", "SystemRoot", "TEMP", "TMP", "TMPDIR"]
      .filter(name => process.env[name] !== undefined).map(name => [name, process.env[name]])
  );
  function build(label, bindings) {
    const output = join(fixture, "output-" + label);
    const run = spawnSync(process.execPath, [vite, "build", "--outDir", output], {
      cwd: fixture, env: { ...safeEnv, ...bindings }, encoding: "utf8", timeout: 120000
    });
    assert.ok(!run.error, "Vite process did not complete");
    return { output, status: run.status, log: (run.stdout || "") + (run.stderr || "") };
  }
  function rejected(result, name) {
    assert.notEqual(result.status, 0, "Expected nonzero status");
    assert.ok(result.log.includes("Private Alchemy credential detected in " + name), "Expected targeted guard error");
    assert.ok(!result.log.includes(privateMarker) && !result.log.includes(legacy), "Synthetic private marker leaked in log");
    assert.ok(!existsSync(result.output), "Rejected configuration produced an output directory");
  }

  await t.test("unrelated public setting builds, private binding stays out of bundle", () => {
    const result = build("valid", { ALCHEMY_API_KEY: privateMarker, VITE_SWAPKIT_WIDGET_ID: publicMarker });
    assert.equal(result.status, 0, "Valid Vite build failed");
    assert.ok(contains(result.output, publicMarker), "Expected public input absent from bundle");
    assert.ok(!contains(result.output, privateMarker) && !result.log.includes(privateMarker), "Private marker leaked");
  });
  for (const [label, name, value] of [
    ["terminal-dot", "VITE_ETHEREUM_RPC_URL", "https://eth-mainnet.g.alchemy.com./v2/" + legacy],
    ["alternate-setting", "VITE_PROVIDER_ENDPOINT", "https://eth-mainnet.g.alchemy.com/v2/" + legacy],
    ["embedded-prefix", "VITE_OTHER", "prefix" + privateMarker],
    ["embedded-url", "VITE_PROVIDER_SETTINGS", JSON.stringify({ href: "https://eth-mainnet.g.alchemy.com/v2/" + legacy })],
  ]) {
    await t.test(label + " is rejected without value disclosure", () => rejected(build(label, { [name]: value }), name));
  }
  await t.test("Vite expands dotenv references before the guard", () => {
    writeFileSync(join(fixture, ".env.production.local"), "VITE_ETHEREUM_RPC_URL=${ALCHEMY_API_KEY}\n");
    rejected(build("dotenv", { ALCHEMY_API_KEY: privateMarker }), "VITE_ETHEREUM_RPC_URL");
  });
});
