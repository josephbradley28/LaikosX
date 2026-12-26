"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { checkAlchemyKey } = require("../check-alchemy-key.cjs");

const syntheticKey = "synthetic-test-value";
const response = (data, status = 200) => ({ status, ok: status >= 200 && status < 300, json: async () => data });
const rpc = result => ({ jsonrpc: "2.0", id: 1, result });

test("uses fixed HTTPS endpoint, bearer header and read-only method", async () => {
  const result = await checkAlchemyKey({ key: syntheticKey, network: "base-sepolia", fetchFn: async (url, options) => {
    assert.equal(url, "https://base-sepolia.g.alchemy.com/v2");
    assert.equal(options.headers.Authorization, "Bearer " + syntheticKey);
    assert.equal(options.redirect, "error");
    assert.deepEqual(JSON.parse(options.body), { jsonrpc: "2.0", id: 1, method: "eth_chainId", params: [] });
    return response(rpc("0x14a34"));
  }});
  assert.deepEqual(result, { ok: true, code: "verified-chain" });
});
test("refuses missing credential without requesting a fallback", async () => {
  let called = false;
  const result = await checkAlchemyKey({ key: "", fetchFn: async () => { called = true; } });
  assert.equal(result.code, "missing-private-binding");
  assert.equal(called, false);
});
test("refuses unsupported route before sending request", async () => {
  let called = false;
  const result = await checkAlchemyKey({ key: syntheticKey, network: "toString", fetchFn: async () => { called = true; } });
  assert.equal(result.code, "unsupported-network");
  assert.equal(called, false);
});
for (const [status, expected] of [[401,"authentication-or-restriction"], [403,"authentication-or-restriction"], [429,"rate-limited"], [503,"http-failure"]]) {
  test("classifies HTTP " + status + " without reading response body", async () => {
    let read = false;
    const result = await checkAlchemyKey({ key: syntheticKey, fetchFn: async () => ({ status, ok: false, json: async () => { read = true; } }) });
    assert.equal(result.code, expected);
    assert.equal(read, false);
  });
}
test("detects wrong chain", async () => {
  const result = await checkAlchemyKey({ key: syntheticKey, fetchFn: async () => response(rpc("0x2")) });
  assert.equal(result.code, "unexpected-chain");
});
test("does not return RPC error details", async () => {
  const result = await checkAlchemyKey({ key: syntheticKey, fetchFn: async () => response({ jsonrpc: "2.0", id: 1, error: { message: syntheticKey } }) });
  assert.equal(result.code, "rpc-failure");
  assert.ok(!JSON.stringify(result).includes(syntheticKey));
});
test("does not return transport error details", async () => {
  const result = await checkAlchemyKey({ key: syntheticKey, fetchFn: async () => { throw new Error(syntheticKey); } });
  assert.equal(result.code, "request-failure");
  assert.ok(!JSON.stringify(result).includes(syntheticKey));
});
