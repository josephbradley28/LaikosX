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
