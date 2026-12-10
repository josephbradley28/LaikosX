require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

const privateKey = process.env.PRIVATE_KEY;

// Hardhat only registers networks with an explicitly supplied RPC URL.
// This keeps local compilation independent of wallet/RPC secrets and avoids
// embedding provider credentials in source control.
const networkDefinitions = {
  mainnet: { rpcEnv: "MAINNET_RPC_URL", chainId: 1 },
  sepolia: { rpcEnv: "SEPOLIA_RPC_URL", chainId: 11155111 },
  holesky: { rpcEnv: "HOLESKY_RPC_URL", chainId: 17000 },
  hoodi: { rpcEnv: "HOODI_RPC_URL", chainId: 17001 },
  polygon: { rpcEnv: "POLYGON_RPC_URL", chainId: 137 },
  polygonAmoy: { rpcEnv: "POLYGON_AMOY_RPC_URL", chainId: 80002 },
  polygonZkEvm: { rpcEnv: "POLYGON_ZKEVM_RPC_URL", chainId: 1101 },
  polygonZkEvmCardona: { rpcEnv: "POLYGON_ZKEVM_CARDONA_RPC_URL", chainId: 2442 },
  base: { rpcEnv: "BASE_RPC_URL", chainId: 8453 },
  baseSepolia: { rpcEnv: "BASE_SEPOLIA_RPC_URL", chainId: 84532 },
  bsc: { rpcEnv: "BSC_RPC_URL", chainId: 56 },
  bscTestnet: { rpcEnv: "BSC_TESTNET_RPC_URL", chainId: 97 },
  opbnb: { rpcEnv: "OPBNB_RPC_URL", chainId: 204 },
  opbnbTestnet: { rpcEnv: "OPBNB_TESTNET_RPC_URL", chainId: 5611 },
  arbitrum: { rpcEnv: "ARBITRUM_RPC_URL", chainId: 42161 },
  arbitrumSepolia: { rpcEnv: "ARBITRUM_SEPOLIA_RPC_URL", chainId: 421614 },
  arbitrumNova: { rpcEnv: "ARBITRUM_NOVA_RPC_URL", chainId: 42170 },
  zksync: { rpcEnv: "ZKSYNC_RPC_URL", chainId: 324 },
  zksyncSepolia: { rpcEnv: "ZKSYNC_SEPOLIA_RPC_URL", chainId: 300 },
  linea: { rpcEnv: "LINEA_RPC_URL", chainId: 59144 },
  lineaSepolia: { rpcEnv: "LINEA_SEPOLIA_RPC_URL", chainId: 59141 },
  blast: { rpcEnv: "BLAST_RPC_URL", chainId: 81457 },
  blastSepolia: { rpcEnv: "BLAST_SEPOLIA_RPC_URL", chainId: 168587773 },
  mantle: { rpcEnv: "MANTLE_RPC_URL", chainId: 5000 },
  mantleSepolia: { rpcEnv: "MANTLE_SEPOLIA_RPC_URL", chainId: 5003 },
  celo: { rpcEnv: "CELO_RPC_URL", chainId: 42220 },
  celoAlfajores: { rpcEnv: "CELO_ALFAJORES_RPC_URL", chainId: 44787 },
  avalanche: { rpcEnv: "AVALANCHE_RPC_URL", chainId: 43114 },
  avalancheFuji: { rpcEnv: "AVALANCHE_FUJI_RPC_URL", chainId: 43113 },
  zetachain: { rpcEnv: "ZETACHAIN_RPC_URL", chainId: 7000 },
  zetachainTestnet: { rpcEnv: "ZETACHAIN_TESTNET_RPC_URL", chainId: 7001 }
};

const networks = Object.fromEntries(
  Object.entries(networkDefinitions)
    .filter(([, definition]) => Boolean(process.env[definition.rpcEnv]))
    .map(([name, definition]) => [
      name,
      {
        url: process.env[definition.rpcEnv],
        chainId: definition.chainId,
        ...(privateKey ? { accounts: [privateKey] } : {})
      }
    ])
);

module.exports = {
  solidity: {
    compilers: [{ version: "0.8.24" }],
    overrides: {
      "contracts/LaikosOFTAdapter.sol": {
        version: "0.8.24",
        settings: { viaIR: true, optimizer: { enabled: true, runs: 1 } }
      }
    }
  },
  networks,
  etherscan: {
    apiKey: {
      mainnet: process.env.ETHERSCAN_API_KEY || "",
      sepolia: process.env.ETHERSCAN_API_KEY || "",
      polygon: process.env.POLYGONSCAN_API_KEY || "",
      polygonAmoy: process.env.POLYGONSCAN_API_KEY || "",
      bsc: process.env.BSCSCAN_API_KEY || "",
      bscTestnet: process.env.BSCSCAN_API_KEY || "",
      base: process.env.BASESCAN_API_KEY || "",
      baseSepolia: process.env.BASESCAN_API_KEY || "",
      arbitrum: process.env.ARBISCAN_API_KEY || "",
      arbitrumSepolia: process.env.ARBISCAN_API_KEY || "",
      avalanche: process.env.SNOWTRACE_API_KEY || "",
      avalancheFuji: process.env.SNOWTRACE_API_KEY || "",
      blast: process.env.BLASTSCAN_API_KEY || "",
      blastSepolia: process.env.BLASTSCAN_API_KEY || "",
      linea: process.env.LINEASCAN_API_KEY || "",
      lineaSepolia: process.env.LINEASCAN_API_KEY || "",
      mantle: process.env.MANTLESCAN_API_KEY || "",
      mantleSepolia: process.env.MANTLESCAN_API_KEY || "",
      celo: process.env.CELOSCAN_API_KEY || "",
      celoAlfajores: process.env.CELOSCAN_API_KEY || ""
    },
    customChains: [
      {
        network: "base",
        chainId: 8453,
        urls: {
          apiURL: "https://api.basescan.org/api",
          browserURL: "https://basescan.org"
        }
      },
      {
        network: "baseSepolia",
        chainId: 84532,
        urls: {
          apiURL: "https://api-sepolia.basescan.org/api",
          browserURL: "https://sepolia.basescan.org"
        }
      },
      {
        network: "blast",
        chainId: 81457,
        urls: {
          apiURL: "https://api.blastscan.io/api",
          browserURL: "https://blastscan.io"
        }
      },
      {
        network: "linea",
        chainId: 59144,
        urls: {
          apiURL: "https://api.lineascan.build/api",
          browserURL: "https://lineascan.build"
        }
      },
      {
        network: "mantle",
        chainId: 5000,
        urls: {
          apiURL: "https://api.mantlescan.xyz/api",
          browserURL: "https://mantlescan.xyz"
        }
      }
    ]
  }
};
