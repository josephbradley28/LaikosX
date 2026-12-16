const { Contract, FetchRequest, JsonRpcProvider, formatUnits, isAddress, parseUnits } = require("ethers");
const routes = require("./base-route.json");

require("dotenv").config({ quiet: true });

const endpointAbi = ["function eid() view returns (uint32)"];
const tokenAbi = [
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)"
];
const expectedSupply = parseUnits("8231613070", 18);
class CheckError extends Error {}

async function inspectNetwork(config, sourceToken, testWallet) {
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
    if (testWallet) result.testWalletETH = formatUnits(await provider.getBalance(testWallet), 18);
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
    if (testWallet) result.testWalletLEY = formatUnits(await token.balanceOf(testWallet), decimals);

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
  const [target, testWallet, ...extra] = process.argv.slice(2);
  if ((target !== "testnet" && target !== "mainnet") || extra.length || (target === "mainnet" && testWallet !== undefined)) {
    throw new Error("Usage: node scripts/check-base-route.js mainnet\n       node scripts/check-base-route.js testnet [public-wallet-address]");
  }
  if (testWallet !== undefined && (!testWallet.startsWith("0x") || !isAddress(testWallet))) {
    throw new Error("Provide a valid public 0x wallet address for the testnet funding check.");
  }

  const route = routes[target];
  const results = await Promise.allSettled([
    inspectNetwork(route.source, route.source.token, testWallet),
    inspectNetwork(route.destination, route.source.token, testWallet)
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
