const { Contract, FetchRequest, JsonRpcProvider, formatUnits, parseUnits } = require("ethers");
const routes = require("./base-route.json");

require("dotenv").config({ quiet: true });

const endpointAbi = ["function eid() view returns (uint32)"];
const tokenAbi = [
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)"
];
const expectedSupply = parseUnits("8231613070", 18);
class CheckError extends Error {}

async function inspectNetwork(config, sourceToken) {
  let provider;
  try {
    const request = new FetchRequest(process.env[config.rpcEnv] || config.publicRpc);
    request.timeout = 15_000;
    provider = new JsonRpcProvider(request);
    const chainId = BigInt(await provider.send("eth_chainId", []));
    if (chainId !== BigInt(config.chainId)) throw new CheckError("wrong EVM chain ID");

    const endpoint = new Contract(config.endpoint, endpointAbi, provider);
    if (await provider.getCode(config.endpoint) === "0x") throw new CheckError("endpoint has no code");
    const eid = await endpoint.eid();
    if (eid !== BigInt(config.eid)) throw new CheckError("endpoint reported an unexpected LayerZero EID");

    const result = { network: config.name, chainId: Number(chainId), eid: Number(eid), endpoint: config.endpoint };
    const code = await provider.getCode(sourceToken);
    if (!config.token) {
      result.sourceTokenAddressHasCodeOnThisChain = code !== "0x";
      return result;
    }

    if (code === "0x") throw new CheckError("source token has no code");
    const token = new Contract(sourceToken, tokenAbi, provider);
    const [symbol, decimals, supply] = await Promise.all([token.symbol(), token.decimals(), token.totalSupply()]);
    if (symbol !== "LEY" || decimals !== 18n || supply !== expectedSupply) {
      throw new CheckError("unexpected LEY source token metadata");
    }

    return { ...result, sourceToken, symbol, decimals: Number(decimals), supply: formatUnits(supply, 18) };
  } catch (error) {
    // Provider exceptions can contain private RPC URLs.
    const message = error instanceof CheckError ? error.message : "RPC check failed. Check " + config.rpcEnv;
    throw new Error(config.name + ": " + message);
  } finally {
    provider?.destroy();
  }
}

async function main() {
  const target = process.argv[2];
  if (target !== "testnet" && target !== "mainnet") {
    throw new Error("Usage: node scripts/check-base-route.js <testnet|mainnet>");
  }

  const route = routes[target];
  const results = await Promise.allSettled([
    inspectNetwork(route.source, route.source.token),
    inspectNetwork(route.destination, route.source.token)
  ]);
  for (const result of results) {
    if (result.status === "fulfilled") console.log(JSON.stringify(result.value, null, 2));
    else {
      console.error(result.reason.message);
      process.exitCode = 1;
    }
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
