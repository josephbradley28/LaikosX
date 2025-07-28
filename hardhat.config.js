
require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: "0.8.24",
  networks: {
    // Ethereum Networks (Alchemy Premium)
    sepolia: {
      url: process.env.SEPOLIA_RPC_URL || "https://eth-sepolia.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 11155111
    },
    holesky: {
      url: "https://eth-holesky.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 17000
    },
    hoodi: {
      url: "https://eth-hoodi.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 17001
    },
    mainnet: {
      url: process.env.MAINNET_RPC_URL || "https://eth-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 1,
      gasPrice: "auto",
      timeout: 60000,
      confirmations: 2
    },

    // Polygon Networks (Alchemy Premium)
    polygon: {
      url: "https://polygon-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 137,
      gasPrice: 30000000000 // 30 gwei
    },
    polygonAmoy: {
      url: "https://polygon-amoy.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 80002,
      gasPrice: 30000000000 // 30 gwei
    },
    polygonZkEvm: {
      url: "https://polygonzkevm-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 1101,
      gasPrice: 1000000000 // 1 gwei
    },
    polygonZkEvmCardona: {
      url: "https://polygonzkevm-cardona.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 2442,
      gasPrice: 1000000000 // 1 gwei
    },

    // Base Networks (Alchemy Premium)
    base: {
      url: "https://base-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 8453,
      gasPrice: 1000000000 // 1 gwei
    },
    baseSepolia: {
      url: "https://base-sepolia.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 84532,
      gasPrice: 1000000000 // 1 gwei
    },

    // BSC Networks (Alchemy Premium)
    bsc: {
      url: "https://bnb-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 56,
      gasPrice: 3000000000 // 3 gwei
    },
    bscTestnet: {
      url: "https://bnb-testnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 97,
      gasPrice: 10000000000 // 10 gwei
    },

    // opBNB Networks (Alchemy Premium)
    opbnb: {
      url: "https://opbnb-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 204,
      gasPrice: 1000000 // 0.001 gwei
    },
    opbnbTestnet: {
      url: "https://opbnb-testnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 5611,
      gasPrice: 1000000 // 0.001 gwei
    },

    // Arbitrum Networks (Alchemy Premium)
    arbitrum: {
      url: "https://arb-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 42161,
      gasPrice: 100000000 // 0.1 gwei
    },
    arbitrumSepolia: {
      url: "https://arb-sepolia.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 421614,
      gasPrice: 100000000 // 0.1 gwei
    },
    arbitrumNova: {
      url: "https://arbnova-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 42170,
      gasPrice: 10000000 // 0.01 gwei
    },

    // zkSync Networks (Alchemy Premium)
    zksync: {
      url: "https://zksync-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 324,
      gasPrice: 100000000 // 0.1 gwei
    },
    zksyncSepolia: {
      url: "https://zksync-sepolia.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 300,
      gasPrice: 100000000 // 0.1 gwei
    },

    // Linea Networks (Alchemy Premium)
    linea: {
      url: "https://linea-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 59144,
      gasPrice: 1000000000 // 1 gwei
    },
    lineaSepolia: {
      url: "https://linea-sepolia.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 59141,
      gasPrice: 1000000000 // 1 gwei
    },

    // Blast Networks (Alchemy Premium)
    blast: {
      url: "https://blast-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 81457,
      gasPrice: 1000000000 // 1 gwei
    },
    blastSepolia: {
      url: "https://blast-sepolia.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 168587773,
      gasPrice: 1000000000 // 1 gwei
    },

    // Mantle Networks (Alchemy Premium)
    mantle: {
      url: "https://mantle-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 5000,
      gasPrice: 20000000 // 0.02 gwei
    },
    mantleSepolia: {
      url: "https://mantle-sepolia.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 5003,
      gasPrice: 20000000 // 0.02 gwei
    },

    // Celo Networks (Alchemy Premium)
    celo: {
      url: "https://celo-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 42220,
      gasPrice: 500000000 // 0.5 gwei
    },
    celoAlfajores: {
      url: "https://celo-alfajores.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 44787,
      gasPrice: 500000000 // 0.5 gwei
    },

    // Avalanche Networks (Alchemy Premium)
    avalanche: {
      url: "https://avax-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 43114,
      gasPrice: 25000000000 // 25 gwei
    },
    avalancheFuji: {
      url: "https://avax-fuji.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 43113,
      gasPrice: 25000000000 // 25 gwei
    },

    // ZetaChain Networks (Alchemy Premium)
    zetachain: {
      url: "https://zetachain-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 7000,
      gasPrice: 1000000000 // 1 gwei
    },
    zetachainTestnet: {
      url: "https://zetachain-testnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 7001,
      gasPrice: 1000000000 // 1 gwei
    },

    // Starknet Networks (Alchemy Premium)
    starknet: {
      url: "https://starknet-mainnet.g.alchemy.com/starknet/version/rpc/v0_8/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 393402133025997372334486048669064063,
      gasPrice: 1000000000 // 1 gwei
    },
    starknetSepolia: {
      url: "https://starknet-sepolia.g.alchemy.com/starknet/version/rpc/v0_8/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 393402129659702498346704639595357775,
      gasPrice: 1000000000 // 1 gwei
    },

    // Solana Networks (Alchemy Premium) - Note: Solana uses different deployment tools
    solana: {
      url: "https://solana-mainnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 900, // Custom for reference
      gasPrice: 5000 // lamports
    },
    solanaDevnet: {
      url: "https://solana-devnet.g.alchemy.com/v2/JOahiTp6W77jfOnjeR7W2",
      accounts: [process.env.PRIVATE_KEY],
      chainId: 901, // Custom for reference
      gasPrice: 5000 // lamports
    }
  },
  etherscan: {
    apiKey: {
      mainnet: process.env.ETHERSCAN_API_KEY,
      sepolia: process.env.ETHERSCAN_API_KEY,
      polygon: process.env.POLYGONSCAN_API_KEY,
      polygonAmoy: process.env.POLYGONSCAN_API_KEY,
      bsc: process.env.BSCSCAN_API_KEY,
      bscTestnet: process.env.BSCSCAN_API_KEY,
      base: process.env.BASESCAN_API_KEY,
      baseSepolia: process.env.BASESCAN_API_KEY,
      arbitrum: process.env.ARBISCAN_API_KEY,
      arbitrumSepolia: process.env.ARBISCAN_API_KEY,
      avalanche: process.env.SNOWTRACE_API_KEY,
      avalancheFuji: process.env.SNOWTRACE_API_KEY,
      blast: process.env.BLASTSCAN_API_KEY,
      blastSepolia: process.env.BLASTSCAN_API_KEY,
      linea: process.env.LINEASCAN_API_KEY,
      lineaSepolia: process.env.LINEASCAN_API_KEY,
      mantle: process.env.MANTLESCAN_API_KEY,
      mantleSepolia: process.env.MANTLESCAN_API_KEY,
      celo: process.env.CELOSCAN_API_KEY,
      celoAlfajores: process.env.CELOSCAN_API_KEY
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
