import { test } from "node:test";
import assert from "node:assert/strict";
import { assertPublicWalletEnvironment } from "../private-rpc-guard.mjs";

test("public defaults and non-Alchemy widget settings remain valid", () => {
  assert.doesNotThrow(() => assertPublicWalletEnvironment({
    VITE_ETHEREUM_RPC_URL: "https://ethereum-rpc.publicnode.com",
    VITE_SEPOLIA_RPC_URL: "",
    VITE_SOLANA_RPC_URL: "https://api.mainnet-beta.solana.com",
    VITE_SWAPKIT_WIDGET_KEY: "synthetic-widget-id",
    ALCHEMY_API_KEY: "alch_synthetic_private"
  }));
});
for (const [name, value] of [
  ["VITE_ETHEREUM_RPC_URL", "https://eth-mainnet.g.alchemy.com/v2/alch_synthetic_private"],
  ["VITE_SOLANA_RPC_URL", "https://solana-mainnet.g.alchemy.com/v2/historical_synthetic_key"],
  ["VITE_SEPOLIA_RPC_URL", "https://eth-sepolia.g.alchemy.com/v2?apiKey=synthetic"],
  ["VITE_ALCHEMY_API_KEY", "legacy_synthetic"],
  ["VITE_OTHER", "alch_synthetic_private"]
]) {
  test("rejects " + name + " without leaking its value", () => {
    assert.throws(() => assertPublicWalletEnvironment({ [name]: value }), error => {
      assert.ok(error.message.includes(name));
      assert.ok(!error.message.includes(value));
      return true;
    });
  });
}

// Regressions: synthetic values only. Names are printed but not input values.
const legacy = "SYNTHETIC_LEGACY_PLACEHOLDER";
for (const [description, name, value] of [
  ["terminal DNS dot", "VITE_ETHEREUM_RPC_URL", "https://eth-mainnet.g.alchemy.com./v2/" + legacy],
  ["alternate public setting", "VITE_PROVIDER_ENDPOINT", "https://eth-mainnet.g.alchemy.com/v2/" + legacy],
  ["embedded prefixed token", "VITE_OTHER", "prefix" + "alch_SYNTHETIC"],
  ["embedded ordinary URL", "VITE_PROVIDER_SETTINGS", JSON.stringify({href:"https://eth-mainnet.g.alchemy.com/v2/" + legacy})],
  ["legacy WebSocket endpoint", "VITE_OTHER", "wss://eth-mainnet.alchemyapi.io/v2/" + legacy],
  ["URL userinfo", "VITE_OTHER", "https://" + legacy + "@eth-mainnet.g.alchemy.com/v2"],
  ["mixed-case encoded query name", "VITE_OTHER", "https://eth-mainnet.g.alchemy.com/v2?API%2DKey=" + legacy],
  ["encoded path separator", "VITE_OTHER", "https://eth-mainnet.g.alchemy.com/v2%2F" + legacy],
  ["private-provider variable alias", "VITE_PROVIDER_ALCHEMY_KEY", legacy],
]) {
  test("rejects " + description + " without logging the value", () => {
    assert.throws(() => assertPublicWalletEnvironment({ [name]: value }), error => {
      assert.ok(error.message.includes(name));
      assert.ok(!error.message.includes(value));
      assert.ok(!error.message.includes(legacy));
      return true;
    });
  });
}

for (const [description, env] of [
  ["keyless provider endpoint", { VITE_OTHER: "https://eth-mainnet.g.alchemy.com/v2" }],
  ["public Alchemy documentation", { VITE_OTHER: "Docs: https://www.alchemy.com/docs" }],
  ["lookalike domain is not Alchemy", { VITE_OTHER: "https://alchemy.com.example.invalid/v2/" + legacy }],
  ["unrelated public widget key", { VITE_SWAPKIT_WIDGET_KEY: "synthetic-widget-id" }],
  ["private environment binding", { ALCHEMY_API_KEY: "alch_SYNTHETIC" }],
  ["empty public provider setting", { VITE_ALCHEMY_API_KEY: "" }],
]) {
  test("allows " + description, () => {
    assert.doesNotThrow(() => assertPublicWalletEnvironment(env));
  });
}
