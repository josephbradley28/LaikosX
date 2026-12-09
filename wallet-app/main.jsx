import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserProvider, Contract, getBytes, HDNodeWallet, JsonRpcProvider, Mnemonic, Wallet, formatEther, formatUnits, isAddress, parseUnits } from "ethers";
import { HDKey } from "@scure/bip32";
import * as btc from "@scure/btc-signer";
import slip10 from "micro-key-producer/slip10.js";
import { Connection, Keypair, PublicKey, SystemProgram, Transaction as SolanaTransaction } from "@solana/web3.js";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import { SecureStorage } from "@capnative/capacitor-secure-storage";
import laikosXMark from "./assets/icon.png";
import leyKoinArtwork from "./assets/ley-coin.png";
import { ArrowDownLeft, ArrowUpRight, ArrowUpRightFromSquare, Check, ChevronDown, Copy, Download, ExternalLink, Eye, EyeOff, KeyRound, LockKeyhole, RefreshCw, Search, ShieldCheck, Star, WalletCards, Wallet as WalletIcon, X } from "lucide-react";
import "./style.css";

const STORAGE_KEY = "laikosx.encrypted-wallet.v1";
const CUSTOM_ASSETS_KEY = "laikosx.custom-assets.v1";
const ACTIVITY_KEY = "laikosx.activity.v1";
const MARKET_WATCHLIST_KEY = "laikosx.market-watchlist.v1";
const BITCOIN_API = "https://mempool.space/api";
const MARKET_API = "https://data-api.binance.vision/api/v3/ticker/24hr";
const SOLANA_RPC = import.meta.env.VITE_SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";
const SWAPKIT_WIDGET_ID = import.meta.env.VITE_SWAPKIT_WIDGET_ID || "";
const SWAPKIT_WIDGET_KEY = import.meta.env.VITE_SWAPKIT_WIDGET_KEY || "";
const TOKEN_ABI = [
  "function name() view returns (string)",
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
];

const CHAINS = {
  1: {
    id: 1, name: "Ethereum", nativeName: "Ether", ticker: "ETH", explorer: "https://etherscan.io",
    rpc: import.meta.env.VITE_ETHEREUM_RPC_URL || "https://ethereum-rpc.publicnode.com", swapUrl: "https://app.uniswap.org/swap?chain=mainnet", testnet: false,
  },
  11155111: {
    id: 11155111, name: "Sepolia", nativeName: "Sepolia Ether", ticker: "ETH", explorer: "https://sepolia.etherscan.io",
    rpc: import.meta.env.VITE_SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com", testnet: true,
  },
  8453: {
    id: 8453, name: "Base", nativeName: "Ether", ticker: "ETH", explorer: "https://basescan.org",
    rpc: "https://base-rpc.publicnode.com", swapUrl: "https://app.uniswap.org/swap?chain=base", testnet: false,
  },
  137: {
    id: 137, name: "Polygon", nativeName: "POL", ticker: "POL", explorer: "https://polygonscan.com",
    rpc: "https://polygon-bor-rpc.publicnode.com", swapUrl: "https://app.uniswap.org/swap?chain=polygon", testnet: false,
  },
  42161: {
    id: 42161, name: "Arbitrum One", nativeName: "Ether", ticker: "ETH", explorer: "https://arbiscan.io",
    rpc: "https://arbitrum-one-rpc.publicnode.com", swapUrl: "https://app.uniswap.org/swap?chain=arbitrum", testnet: false,
  },
  10: {
    id: 10, name: "Optimism", nativeName: "Ether", ticker: "ETH", explorer: "https://optimistic.etherscan.io",
    rpc: "https://optimism-rpc.publicnode.com", swapUrl: "https://app.uniswap.org/swap?chain=optimism", testnet: false,
  },
  56: {
    id: 56, name: "BNB Smart Chain", nativeName: "BNB", ticker: "BNB", explorer: "https://bscscan.com",
    rpc: "https://bsc-rpc.publicnode.com", testnet: false,
  },
  43114: {
    id: 43114, name: "Avalanche C-Chain", nativeName: "AVAX", ticker: "AVAX", explorer: "https://snowtrace.io",
    rpc: "https://avalanche-c-chain-rpc.publicnode.com", testnet: false,
  },
};

const LEY_DISPLAY_NAME = "Ley Koin";

const KNOWN_TOKENS = {
  1: [{ address: "0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d", name: LEY_DISPLAY_NAME, symbol: "LEY", decimals: 18, verifiedByProject: true }],
  11155111: [{ address: "0x899FF3B027580d439A6789D87f673C2820Fe85Ff", name: LEY_DISPLAY_NAME, symbol: "LEY", decimals: 18, verifiedByProject: true }],
};

const MARKET_ASSETS = [
  { id: "bitcoin", name: "Bitcoin", symbol: "BTC", pair: "BTCUSDT", swapAsset: "BTC.BTC" },
  { id: "ethereum", name: "Ethereum", symbol: "ETH", pair: "ETHUSDT", swapAsset: "ETH.ETH" },
  { id: "solana", name: "Solana", symbol: "SOL", pair: "SOLUSDT", swapAsset: "SOL.SOL" },
  { id: "ripple", name: "XRP", symbol: "XRP", pair: "XRPUSDT", swapAsset: "XRP.XRP" },
  { id: "binancecoin", name: "BNB", symbol: "BNB", pair: "BNBUSDT", swapAsset: "BSC.BNB" },
  { id: "dogecoin", name: "Dogecoin", symbol: "DOGE", pair: "DOGEUSDT", swapAsset: "DOGE.DOGE" },
  { id: "cardano", name: "Cardano", symbol: "ADA", pair: "ADAUSDT", swapAsset: "ADA.ADA" },
  { id: "tron", name: "TRON", symbol: "TRX", pair: "TRXUSDT", swapAsset: "TRON.TRX" },
  { id: "avalanche-2", name: "Avalanche", symbol: "AVAX", pair: "AVAXUSDT", swapAsset: "AVAX.AVAX" },
  { id: "bitcoin-cash", name: "Bitcoin Cash", symbol: "BCH", pair: "BCHUSDT", swapAsset: "BCH.BCH" },
  { id: "litecoin", name: "Litecoin", symbol: "LTC", pair: "LTCUSDT", swapAsset: "LTC.LTC" },
  { id: "chainlink", name: "Chainlink", symbol: "LINK", pair: "LINKUSDT", swapAsset: "ETH.LINK-0x514910771AF9Ca656af840dff83E8264EcF986CA" },
  { id: "sui", name: "Sui", symbol: "SUI", pair: "SUIUSDT", swapAsset: "SUI.SUI" },
  { id: "the-open-network", name: "Toncoin", symbol: "TON", pair: "TONUSDT", swapAsset: "TON.GRAM" },
  { id: "polkadot", name: "Polkadot", symbol: "DOT", pair: "DOTUSDT", swapAsset: null },
];

const readMarketWatchlist = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(MARKET_WATCHLIST_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter((id) => MARKET_ASSETS.some((asset) => asset.id === id)) : [];
  } catch { return []; }
};

const fetchMarketPrices = async () => {
  const symbols = MARKET_ASSETS.map((asset) => asset.pair);
  const response = await fetch(`${MARKET_API}?symbols=${encodeURIComponent(JSON.stringify(symbols))}`);
  if (!response.ok) throw new Error("Market data request failed.");
  const tickers = await response.json();
  if (!Array.isArray(tickers)) throw new Error("Market data response was unexpected.");
  return Object.fromEntries(tickers.filter((ticker) => ticker && ticker.symbol).map((ticker) => [ticker.symbol, {
    price: Number(ticker.lastPrice),
    change24h: Number(ticker.priceChangePercent),
    volume24h: Number(ticker.quoteVolume),
  }]));
};

const NETWORKS = {
  ...CHAINS,
  bitcoin: { id: "bitcoin", family: "bitcoin", name: "Bitcoin", nativeName: "Bitcoin", ticker: "BTC", explorer: "https://mempool.space", testnet: false },
  solana: { id: "solana", family: "solana", name: "Solana", nativeName: "Solana", ticker: "SOL", explorer: "https://explorer.solana.com", testnet: false },
};

const DEFAULT_CUSTOM_ASSETS = {};

const readActivity = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || "[]");
    return Array.isArray(stored) ? stored.filter((entry) => entry && typeof entry === "object").slice(0, 200) : [];
  } catch { return []; }
};

const readEncryptedWallet = async () => {
  if (Capacitor.isNativePlatform()) {
    const { value } = await SecureStorage.get({ key: STORAGE_KEY });
    return value;
  }
  return localStorage.getItem(STORAGE_KEY);
};

const saveEncryptedWallet = async (encrypted) => {
  if (Capacitor.isNativePlatform()) {
    await SecureStorage.set({ key: STORAGE_KEY, value: encrypted });
    const { value } = await SecureStorage.get({ key: STORAGE_KEY });
    if (value !== encrypted) throw new Error("Secure storage could not verify the saved wallet.");
    return;
  }
  localStorage.setItem(STORAGE_KEY, encrypted);
};

const readCustomAssets = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(CUSTOM_ASSETS_KEY) || "{}");
    return stored && typeof stored === "object" && !Array.isArray(stored) ? stored : DEFAULT_CUSTOM_ASSETS;
  } catch { return DEFAULT_CUSTOM_ASSETS; }
};

const formatChainId = (id) => `0x${Number(id).toString(16)}`;

const shortAddress = (value) => value ? `${value.slice(0, 6)}…${value.slice(-4)}` : "";
const numeric = (value, places = 4) => {
  const n = Number(value);
  return Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: places }) : "0";
};
const usdPrice = (value) => {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return amount.toLocaleString(undefined, { style: "currency", currency: "USD", minimumFractionDigits: amount >= 1 ? 2 : 4, maximumFractionDigits: amount >= 1 ? 2 : 8 });
};
const compactUsd = (value) => Number.isFinite(Number(value)) ? new Intl.NumberFormat(undefined, { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 2 }).format(Number(value)) : "—";
const providerFor = (chainId) => new JsonRpcProvider(CHAINS[chainId].rpc, Number(chainId));
const parseDecimalUnits = (value, decimals, ticker) => {
  if (!/^\d+(\.\d+)?$/.test(value)) throw new Error(`Enter a valid ${ticker} amount.`);
  const [whole, fraction = ""] = value.split(".");
  if (fraction.length > decimals) throw new Error(`${ticker} supports up to ${decimals} decimal places.`);
  return BigInt(whole) * (10n ** BigInt(decimals)) + BigInt((fraction + "0".repeat(decimals)).slice(0, decimals) || "0");
};
const bitcoinToSats = (value) => parseDecimalUnits(value, 8, "BTC");
const solToLamports = (value) => parseDecimalUnits(value, 9, "SOL");

function App() {
  const [networkId, setNetworkId] = useState("1");
  const [hasEncryptedWallet, setHasEncryptedWallet] = useState(() => Boolean(localStorage.getItem(STORAGE_KEY)));
  const [storageReady, setStorageReady] = useState(() => !Capacitor.isNativePlatform());
  const [session, setSession] = useState(null);
  const [screen, setScreen] = useState(() => Capacitor.isNativePlatform() ? "storage" : localStorage.getItem(STORAGE_KEY) ? "unlock" : "welcome");
  const [pendingWallet, setPendingWallet] = useState(null);
  const [backupConfirmed, setBackupConfirmed] = useState(false);
  const [backupChallenge, setBackupChallenge] = useState([]);
  const [backupAnswers, setBackupAnswers] = useState(["", ""]);
  const [phrase, setPhrase] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showPhrase, setShowPhrase] = useState(false);
  const [balance, setBalance] = useState({ native: "0", ley: "0", tokens: {} });
  const [customAssets, setCustomAssets] = useState(readCustomAssets);
  const [loadingBalance, setLoadingBalance] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [txHash, setTxHash] = useState("");
  const [recipient, setRecipient] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [showSend, setShowSend] = useState(false);
  const [sendAsset, setSendAsset] = useState(null);
  const [reviewTransfer, setReviewTransfer] = useState(false);
  const [feeEstimate, setFeeEstimate] = useState("");
  const [tokenAddress, setTokenAddress] = useState("");
  const [addingToken, setAddingToken] = useState(false);
  const [swapWidgetReady, setSwapWidgetReady] = useState(false);
  const [activity, setActivity] = useState(readActivity);
  const [marketPrices, setMarketPrices] = useState({});
  const [marketUpdatedAt, setMarketUpdatedAt] = useState(null);
  const [marketError, setMarketError] = useState("");
  const [marketLoading, setMarketLoading] = useState(true);
  const [marketRefreshKey, setMarketRefreshKey] = useState(0);
  const [marketSearch, setMarketSearch] = useState("");
  const [marketTab, setMarketTab] = useState("all");
  const [marketWatchlist, setMarketWatchlist] = useState(readMarketWatchlist);
  const [marketTradeAsset, setMarketTradeAsset] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      setMarketLoading(true);
      try {
        const latest = await fetchMarketPrices();
        if (cancelled) return;
        setMarketPrices(latest);
        setMarketUpdatedAt(new Date());
        setMarketError("");
      } catch {
        if (!cancelled) setMarketError("Live market data is temporarily unavailable. Check your connection or refresh in a moment.");
      } finally {
        if (!cancelled) setMarketLoading(false);
      }
    };
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [marketRefreshKey]);

  useEffect(() => {
    localStorage.setItem(MARKET_WATCHLIST_KEY, JSON.stringify(marketWatchlist));
  }, [marketWatchlist]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    let cancelled = false;
    const prepareNativeWalletStorage = async () => {
      try {
        let { value } = await SecureStorage.get({ key: STORAGE_KEY });
        const legacyValue = localStorage.getItem(STORAGE_KEY);
        if (!value && legacyValue) {
          await SecureStorage.set({ key: STORAGE_KEY, value: legacyValue });
          const verified = await SecureStorage.get({ key: STORAGE_KEY });
          if (verified.value !== legacyValue) throw new Error("The existing wallet could not be verified in secure storage.");
          value = verified.value;
          localStorage.removeItem(STORAGE_KEY);
        } else if (value && legacyValue === value) {
          localStorage.removeItem(STORAGE_KEY);
        }
        if (cancelled) return;
        setHasEncryptedWallet(Boolean(value));
        setScreen(value ? "unlock" : "welcome");
      } catch {
        if (!cancelled) {
          setScreen("storage-error");
          setError("LaikosX could not access secure phone storage. Your existing wallet data has been left untouched.");
        }
      } finally {
        if (!cancelled) setStorageReady(true);
      }
    };
    prepareNativeWalletStorage();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return undefined;
    const openExternalLinksInSystemBrowser = (event) => {
      const target = event.target;
      const link = target instanceof Element ? target.closest('a[target="_blank"]') : null;
      if (!link) return;
      let url;
      try { url = new URL(link.href); } catch { return; }
      if (url.protocol !== "https:" && url.protocol !== "http:") return;
      event.preventDefault();
      Browser.open({ url: url.href }).catch(() => setError("Could not open the external page. Please try again."));
    };
    document.addEventListener("click", openExternalLinksInSystemBrowser, true);
    return () => document.removeEventListener("click", openExternalLinksInSystemBrowser, true);
  }, []);

  const chain = NETWORKS[networkId];
  const isEvmNetwork = Boolean(CHAINS[networkId]);
  const leyToken = KNOWN_TOKENS[networkId]?.[0] || null;
  const assets = [...(KNOWN_TOKENS[networkId] || []), ...(customAssets[networkId] || [])];
  const readProvider = useMemo(() => isEvmNetwork ? providerFor(Number(networkId)) : null, [isEvmNetwork, networkId]);
  const mnemonicPhrase = session?.mode === "embedded" ? session.wallet.mnemonic?.phrase || null : null;
  const mnemonicSeed = useMemo(() => mnemonicPhrase ? getBytes(Mnemonic.fromPhrase(mnemonicPhrase).computeSeed()) : null, [mnemonicPhrase]);
  const bitcoinAccount = useMemo(() => {
    if (!mnemonicSeed) return null;
    const key = HDKey.fromMasterSeed(mnemonicSeed).derive("m/84'/0'/0'/0/0");
    return { ...btc.p2wpkh(key.publicKey), privateKey: key.privateKey, publicKey: key.publicKey };
  }, [mnemonicSeed]);
  const solanaKeypair = useMemo(() => {
    if (!mnemonicSeed) return null;
    const key = slip10.fromMasterSeed(mnemonicSeed).derive("m/44'/501'/0'/0'");
    return Keypair.fromSeed(key.privateKey);
  }, [mnemonicSeed]);
  const bitcoinChange = useMemo(() => {
    if (!mnemonicSeed) return null;
    const key = HDKey.fromMasterSeed(mnemonicSeed).derive("m/84'/0'/0'/1/0");
    return { ...btc.p2wpkh(key.publicKey), privateKey: key.privateKey };
  }, [mnemonicSeed]);
  const walletAddress = networkId === "bitcoin" ? bitcoinAccount?.address : networkId === "solana" ? solanaKeypair?.publicKey.toBase58() : session?.address;
  const swapWidgetConfigured = Boolean(SWAPKIT_WIDGET_ID && SWAPKIT_WIDGET_KEY);

  useEffect(() => {
    if (!swapWidgetConfigured) return undefined;
    const existing = document.querySelector('script[data-laikosx-swapkit="true"]');
    const onLoad = () => setSwapWidgetReady(true);
    const onError = () => setError("The swap service could not load. Check your connection and try again.");
    if (existing) {
      if (window.customElements?.get("swapkit-widget")) setSwapWidgetReady(true);
      else existing.addEventListener("load", onLoad, { once: true });
      return () => existing.removeEventListener("load", onLoad);
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = "https://cdn.swapkit.dev/widget/latest/swapkit-widget.js";
    script.dataset.laikosxSwapkit = "true";
    script.addEventListener("load", onLoad, { once: true });
    script.addEventListener("error", onError, { once: true });
    document.head.appendChild(script);
    return () => {
      script.removeEventListener("load", onLoad);
      script.removeEventListener("error", onError);
    };
  }, [swapWidgetConfigured]);

  useEffect(() => {
    if (!notice && !error) return undefined;
    const timer = setTimeout(() => { setNotice(""); setError(""); }, 5500);
    return () => clearTimeout(timer);
  }, [notice, error]);

  useEffect(() => {
    if (session?.mode !== "browser" || !window.ethereum?.on) return undefined;
    const onAccountsChanged = async (accounts) => {
      setShowSend(false); setSendAsset(null); setReviewTransfer(false); setFeeEstimate("");
      if (!accounts?.length) { setSession(null); setScreen(hasEncryptedWallet ? "unlock" : "welcome"); return; }
      try {
        const provider = new BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        setSession((current) => current?.mode === "browser" ? { ...current, provider, signer, address: accounts[0] } : current);
      } catch { setSession(null); }
    };
    const onChainChanged = (hexChainId) => {
      const nextId = Number.parseInt(hexChainId, 16);
      setShowSend(false); setSendAsset(null); setReviewTransfer(false); setFeeEstimate("");
      if (CHAINS[nextId]) setNetworkId(String(nextId));
      else {
        setSession(null);
        setNetworkId("1");
        setScreen(hasEncryptedWallet ? "unlock" : "welcome");
        setError("Your connected wallet switched to an unsupported network. LaikosX disconnected it to prevent a transfer on the wrong chain.");
      }
    };
    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);
    return () => {
      window.ethereum.removeListener?.("accountsChanged", onAccountsChanged);
      window.ethereum.removeListener?.("chainChanged", onChainChanged);
    };
  }, [session?.mode, hasEncryptedWallet]);

  useEffect(() => {
    if (!session?.address || !walletAddress) return undefined;
    let cancelled = false;
    const load = async () => {
      setLoadingBalance(true);
      try {
        if (networkId === "bitcoin") {
          const response = await fetch(`${BITCOIN_API}/address/${walletAddress}/utxo`);
          if (!response.ok) throw new Error("Bitcoin balance request failed.");
          const utxos = await response.json();
          if (!Array.isArray(utxos)) throw new Error("Unexpected Bitcoin balance response.");
          const sats = utxos.filter((item) => item.status?.confirmed).reduce((sum, item) => sum + BigInt(item.value || 0), 0n);
          if (!cancelled) setBalance({ native: formatUnits(sats, 8), ley: "0", tokens: {} });
        } else if (networkId === "solana") {
          const connection = new Connection(SOLANA_RPC, "confirmed");
          const lamports = await connection.getBalance(solanaKeypair.publicKey, "confirmed");
          if (!cancelled) setBalance({ native: formatUnits(BigInt(lamports), 9), ley: "0", tokens: {} });
        } else {
          const native = await readProvider.getBalance(session.address);
          const tokenResults = await Promise.allSettled(assets.map(async (asset) => {
            const token = new Contract(asset.address, TOKEN_ABI, readProvider);
            const value = await token.balanceOf(session.address);
            return [asset.address.toLowerCase(), formatUnits(value, asset.decimals)];
          }));
          const tokens = Object.fromEntries(tokenResults.filter((result) => result.status === "fulfilled").map((result) => result.value));
          if (!cancelled) setBalance({ native: formatEther(native), ley: leyToken ? tokens[leyToken.address.toLowerCase()] || "0" : "0", tokens });
        }
      } catch (e) {
        if (!cancelled) setError(`Could not load balances on ${chain.name}. Check the network connection and try again.`);
      } finally {
        if (!cancelled) setLoadingBalance(false);
      }
    };
    load();
    const timer = setInterval(load, 30000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [session?.address, walletAddress, networkId, chain, readProvider, assets.map((asset) => asset.address).join(":"), leyToken?.address, solanaKeypair]);

  const clearMessages = () => { setError(""); setNotice(""); setTxHash(""); };

  useEffect(() => {
    localStorage.setItem(CUSTOM_ASSETS_KEY, JSON.stringify(customAssets));
  }, [customAssets]);

  useEffect(() => {
    localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activity.slice(0, 200)));
  }, [activity]);

  const startCreateWallet = () => {
    clearMessages();
    if (password.length < 12) return setError("Choose a password with at least 12 characters.");
    if (password !== confirmPassword) return setError("Those passwords do not match.");
    try {
      const fresh = HDNodeWallet.createRandom();
      const words = fresh.mnemonic.phrase.split(" ");
      const random = crypto.getRandomValues(new Uint32Array(words.length));
      const first = random[0] % words.length;
      let second = random[1] % words.length;
      if (second === first) second = (second + 1) % words.length;
      setPendingWallet(fresh);
      setBackupConfirmed(false);
      setBackupChallenge([first, second]);
      setBackupAnswers(["", ""]);
      setScreen("backup");
    } catch {
      setError("The wallet could not be created in this browser. Please reload and try again.");
    }
  };

  const finishCreateWallet = async () => {
    if (!pendingWallet) return;
    const words = pendingWallet.mnemonic.phrase.split(" ");
    const answersMatch = backupChallenge.every((position, index) => backupAnswers[index].trim().toLowerCase() === words[position]);
    if (!answersMatch) return setError("Those words do not match the recovery phrase. Check your written backup and try again.");
    setBusy(true); clearMessages();
    try {
      const encrypted = await pendingWallet.encrypt(password);
      await saveEncryptedWallet(encrypted);
      setHasEncryptedWallet(true);
      setSession({ mode: "embedded", wallet: pendingWallet, address: pendingWallet.address });
      setPendingWallet(null); setPhrase(""); setPassword(""); setConfirmPassword(""); setScreen("app");
      setBackupConfirmed(false); setBackupChallenge([]); setBackupAnswers(["", ""]);
      setNotice(Capacitor.isNativePlatform() ? "Wallet created. Its encrypted keystore is saved in secure device storage." : "Wallet created. Its encrypted keystore is saved in this browser.");
    } catch {
      setError("Could not encrypt and save this wallet. Keep your recovery phrase safe and try again.");
    } finally { setBusy(false); }
  };

  const importWallet = async () => {
    clearMessages();
    if (password.length < 12) return setError("Choose a password with at least 12 characters.");
    if (hasEncryptedWallet && !window.confirm("Importing will replace the encrypted wallet stored in this browser. Continue only if you have its recovery phrase backed up.")) return;
    try {
      const imported = HDNodeWallet.fromPhrase(phrase.trim());
      setBusy(true);
      const encrypted = await imported.encrypt(password);
      await saveEncryptedWallet(encrypted);
      setHasEncryptedWallet(true);
      setSession({ mode: "embedded", wallet: imported, address: imported.address });
      setPendingWallet(null); setBackupConfirmed(false); setBackupChallenge([]); setBackupAnswers(["", ""]);
      setPassword(""); setConfirmPassword(""); setPhrase(""); setScreen("app");
      setNotice(Capacitor.isNativePlatform() ? "Wallet imported. Its encrypted keystore is saved in secure device storage." : "Wallet imported and encrypted in this browser.");
    } catch {
      setError("That recovery phrase could not be imported. Check each word and try again.");
    } finally { setBusy(false); }
  };

  const unlockWallet = async () => {
    clearMessages(); setBusy(true);
    try {
      const encrypted = await readEncryptedWallet();
      if (!encrypted) { setScreen("welcome"); return; }
      const unlocked = await Wallet.fromEncryptedJson(encrypted, password);
      setSession({ mode: "embedded", wallet: unlocked, address: unlocked.address });
      setPassword(""); setScreen("app");
    } catch {
      setError("Password didn’t unlock this wallet. Try again or import the recovery phrase.");
    } finally { setBusy(false); }
  };

  const connectBrowserWallet = async () => {
    clearMessages();
    if (!window.ethereum) return setError("No browser wallet was found. Use the LaikosX wallet option or install a compatible wallet extension.");
    setBusy(true);
    try {
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const network = await provider.getNetwork();
      const currentChain = Number(network.chainId);
      if (!CHAINS[currentChain]) throw new Error("Connect your wallet to a supported network first.");
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      setNetworkId(String(currentChain));
      setSession({ mode: "browser", provider, signer, address });
      setScreen("app");
      setNotice("Connected to your browser wallet. LaikosX never receives its recovery phrase or private key.");
    } catch (e) { setError(e.message || "Could not connect to the browser wallet."); }
    finally { setBusy(false); }
  };

  const switchChain = async (nextId) => {
    clearMessages();
    const nextChain = NETWORKS[nextId] || NETWORKS[String(nextId)];
    if (!nextChain) return setError("That network is not supported.");
    if (session?.mode === "browser" && !CHAINS[nextChain.id]) return setError("Bitcoin and Solana require a LaikosX wallet created or imported with a recovery phrase.");
    if (session?.mode === "browser") {
      try {
        await session.provider.send("wallet_switchEthereumChain", [{ chainId: formatChainId(nextChain.id) }]);
        const signer = await session.provider.getSigner();
        const address = await signer.getAddress();
        setSession({ ...session, signer, address });
      } catch (e) {
        if (e.code === 4902) {
          try {
            await session.provider.send("wallet_addEthereumChain", [{
              chainId: formatChainId(nextChain.id), chainName: nextChain.name,
              nativeCurrency: { name: nextChain.nativeName, symbol: nextChain.ticker, decimals: 18 },
              rpcUrls: [nextChain.rpc], blockExplorerUrls: [nextChain.explorer],
            }]);
            await session.provider.send("wallet_switchEthereumChain", [{ chainId: formatChainId(nextChain.id) }]);
            const signer = await session.provider.getSigner();
            setSession({ ...session, signer, address: await signer.getAddress() });
          } catch { setError("The wallet could not switch networks. Change it in your wallet and try again."); return; }
        } else { setError("The wallet could not switch networks. Change it in your wallet and try again."); return; }
      }
    }
    setNetworkId(String(nextChain.id));
  };

  const addToken = async (event) => {
    event.preventDefault(); clearMessages();
    if (!isAddress(tokenAddress)) return setError("Enter a valid token contract address for this network.");
    if (assets.some((asset) => asset.address.toLowerCase() === tokenAddress.toLowerCase())) return setError("That token is already in your wallet list.");
    setAddingToken(true);
    try {
      const contract = new Contract(tokenAddress, TOKEN_ABI, readProvider);
      const [name, symbol, decimals] = await Promise.all([contract.name(), contract.symbol(), contract.decimals()]);
      const asset = { address: tokenAddress, name: String(name).slice(0, 60), symbol: String(symbol).slice(0, 16), decimals: Number(decimals) };
      if (!Number.isInteger(asset.decimals) || asset.decimals < 0 || asset.decimals > 36) throw new Error("Token has invalid decimal settings.");
      setCustomAssets((current) => ({ ...current, [networkId]: [...(current[networkId] || []), asset] }));
      setTokenAddress(""); setNotice(`${asset.symbol} added. Check its contract address before sending or trading.`);
    } catch (e) { setError(e?.shortMessage || e?.reason || e?.message || "Could not read this token contract on the selected network."); }
    finally { setAddingToken(false); }
  };

  const removeToken = (address) => setCustomAssets((current) => ({ ...current, [networkId]: (current[networkId] || []).filter((asset) => asset.address.toLowerCase() !== address.toLowerCase()) }));

  const estimateNetworkFee = async () => {
    if (networkId === "bitcoin") {
      const [utxoResponse, feeResponse] = await Promise.all([
        fetch(`${BITCOIN_API}/address/${bitcoinAccount.address}/utxo`),
        fetch(`${BITCOIN_API}/v1/fees/recommended`),
      ]);
      if (!utxoResponse.ok || !feeResponse.ok) throw new Error("Could not estimate the Bitcoin network fee. Try again shortly.");
      const [utxos, fees] = await Promise.all([utxoResponse.json(), feeResponse.json()]);
      const feeRate = Number(fees.halfHourFee ?? fees.hourFee ?? 2);
      if (!Array.isArray(utxos) || !Number.isFinite(feeRate) || feeRate <= 0 || feeRate > 500) throw new Error("The Bitcoin fee estimate was invalid. Try again shortly.");
      const amountSats = bitcoinToSats(sendAmount);
      const spendable = utxos.filter((item) => item.status?.confirmed && /^[0-9a-f]{64}$/i.test(item.txid) && Number.isInteger(item.vout) && Number.isSafeInteger(item.value) && item.value > 0);
      let total = 0n;
      let fee = 0n;
      for (let index = 0; index < spendable.length; index += 1) {
        total += BigInt(spendable[index].value);
        fee = BigInt(Math.ceil(feeRate * (10 + (index + 1) * 68 + 2 * 31)));
        if (total >= amountSats + fee) break;
      }
      if (!spendable.length || total < amountSats + fee) throw new Error("The confirmed BTC balance is too low for this amount and estimated fee.");
      return `About ${formatUnits(fee, 8)} BTC (estimate; the final fee can change).`;
    }
    if (networkId === "solana") return "About 0.000005 SOL for this basic transfer (estimate; the network sets the final fee).";

    const feeData = await readProvider.getFeeData();
    const pricePerGas = feeData.maxFeePerGas ?? feeData.gasPrice;
    if (!pricePerGas) throw new Error("Could not estimate the EVM network fee. Try again shortly.");
    let gasLimit = 21_000n;
    if (!sendAsset.native) {
      const decimals = sendAsset.decimals;
      const amount = parseUnits(sendAmount, decimals);
      const signerAddress = session.mode === "embedded" ? session.address : await session.signer.getAddress();
      gasLimit = await new Contract(sendAsset.address, TOKEN_ABI, readProvider).transfer.estimateGas(recipient, amount, { from: signerAddress });
    }
    return `Up to ${formatEther(gasLimit * pricePerGas)} ${chain.ticker} (estimate; the final fee can change).`;
  };

  const sendSelectedAsset = async (event) => {
    event.preventDefault(); clearMessages();
    if (!sendAsset) return setError("Choose an asset to send.");
    if (!sendAmount || !/^\d+(\.\d+)?$/.test(sendAmount) || Number(sendAmount) <= 0) return setError("Enter an amount greater than zero.");
    if (networkId === "bitcoin") {
      try { btc.Address(btc.NETWORK).decode(recipient.trim()); }
      catch { return setError("Enter a valid Bitcoin mainnet address."); }
    } else if (networkId === "solana") {
      try { new PublicKey(recipient.trim()); }
      catch { return setError("Enter a valid Solana address."); }
    } else if (!isAddress(recipient)) return setError("Enter a valid destination wallet address.");
    if (!reviewTransfer) {
      setBusy(true);
      try {
        setFeeEstimate(await estimateNetworkFee());
        setReviewTransfer(true);
      } catch (e) {
        setError(e?.shortMessage || e?.reason || e?.message || "Could not estimate the network fee. No transfer was sent.");
      } finally { setBusy(false); }
      return;
    }
    setBusy(true);
    let submittedHash = "";
    try {
      if (networkId === "bitcoin") {
        if (!bitcoinAccount || !bitcoinChange) throw new Error("Bitcoin sending requires a LaikosX recovery phrase wallet.");
        const amountSats = bitcoinToSats(sendAmount);
        if (amountSats > bitcoinToSats(balance.native)) throw new Error("Your BTC balance is too low for this transfer and its network fee.");
        const [utxoResponse, feeResponse] = await Promise.all([
          fetch(`${BITCOIN_API}/address/${bitcoinAccount.address}/utxo`),
          fetch(`${BITCOIN_API}/v1/fees/recommended`),
        ]);
        if (!utxoResponse.ok || !feeResponse.ok) throw new Error("Could not get current Bitcoin UTXOs or fee rates. Try again shortly.");
        const [utxos, fees] = await Promise.all([utxoResponse.json(), feeResponse.json()]);
        if (!Array.isArray(utxos) || !utxos.length) throw new Error("No spendable Bitcoin UTXOs were found.");
        const feeRate = Number(fees.halfHourFee ?? fees.hourFee ?? 2);
        if (!Number.isFinite(feeRate) || feeRate <= 0 || feeRate > 500) throw new Error("Bitcoin fee estimate was invalid. Try again shortly.");
        const spendable = utxos.filter((item) => item.status?.confirmed && /^[0-9a-f]{64}$/i.test(item.txid) && Number.isInteger(item.vout) && Number.isSafeInteger(item.value) && item.value > 0);
        if (!spendable.length) throw new Error("No confirmed Bitcoin UTXOs are available to spend yet.");
        const tx = new btc.Transaction({ allowUnknownInputs: false, allowUnknownOutputs: false });
        let total = 0n;
        let selected = 0;
        let fee = 0n;
        for (const utxo of spendable) {
          tx.addInput({ txid: utxo.txid, index: utxo.vout, witnessUtxo: { script: bitcoinAccount.script, amount: BigInt(utxo.value) } });
          total += BigInt(utxo.value); selected += 1;
          fee = BigInt(Math.ceil(feeRate * (10 + selected * 68 + 2 * 31)));
          if (total >= amountSats + fee) break;
        }
        if (total < amountSats + fee) throw new Error("Your confirmed BTC balance is too low for this amount and the network fee.");
        const change = total - amountSats - fee;
        tx.addOutputAddress(recipient.trim(), amountSats, btc.NETWORK);
        if (change >= 546n) tx.addOutput({ script: bitcoinChange.script, amount: change });
        tx.sign(bitcoinAccount.privateKey);
        tx.finalize();
        const response = await fetch(`${BITCOIN_API}/tx`, { method: "POST", headers: { "Content-Type": "text/plain" }, body: tx.hex });
        const hash = (await response.text()).trim();
        if (!response.ok || !/^[0-9a-f]{64}$/i.test(hash)) throw new Error(hash || "Bitcoin broadcast failed.");
        submittedHash = hash;
        setTxHash(hash);
        setNotice("Bitcoin transfer broadcast. Confirmation may take time.");
      } else if (networkId === "solana") {
        if (!solanaKeypair) throw new Error("Solana sending requires a LaikosX recovery phrase wallet.");
        const amountLamports = solToLamports(sendAmount);
        const currentLamports = await new Connection(SOLANA_RPC, "confirmed").getBalance(solanaKeypair.publicKey, "confirmed");
        if (amountLamports + 5000n > BigInt(currentLamports)) throw new Error("Your SOL balance is too low for this transfer and its network fee.");
        const connection = new Connection(SOLANA_RPC, "confirmed");
        if (amountLamports > BigInt(Number.MAX_SAFE_INTEGER)) throw new Error("That SOL amount is too large to send from this wallet.");
        const transaction = new SolanaTransaction().add(SystemProgram.transfer({ fromPubkey: solanaKeypair.publicKey, toPubkey: new PublicKey(recipient.trim()), lamports: Number(amountLamports) }));
        const hash = await connection.sendTransaction(transaction, [solanaKeypair], { preflightCommitment: "confirmed" });
        submittedHash = hash;
        setTxHash(hash);
        setNotice("Transfer submitted. Waiting for network confirmation…");
        await connection.confirmTransaction(hash, "confirmed");
      } else {
        const decimals = sendAsset.native ? 18 : sendAsset.decimals;
        const amount = parseUnits(sendAmount, decimals);
        if (amount > parseUnits(sendAsset.balance, decimals)) throw new Error(`Your ${sendAsset.symbol} balance is too low for this transfer.`);
        const signer = session.mode === "embedded" ? session.wallet.connect(readProvider) : session.signer;
        const tx = sendAsset.native
          ? await signer.sendTransaction({ to: recipient, value: amount })
          : await new Contract(sendAsset.address, TOKEN_ABI, signer).transfer(recipient, amount);
        submittedHash = tx.hash;
        setTxHash(tx.hash);
        setNotice("Transfer submitted. Waiting for network confirmation…");
        await tx.wait();
      }
      if (networkId !== "bitcoin") setNotice(`${sendAsset.symbol} transfer confirmed.`);
      setActivity((current) => [{
        id: `${networkId}:${submittedHash}`,
        network: chain.name,
        networkId,
        explorer: chain.explorer,
        ticker: sendAsset.symbol,
        amount: sendAmount,
        recipient,
        hash: submittedHash,
        account: walletAddress,
        createdAt: new Date().toISOString(),
          status: networkId === "bitcoin" ? "Broadcast" : "Confirmed",
        }, ...current].slice(0, 200));
      setRecipient(""); setSendAmount(""); setShowSend(false); setSendAsset(null);
      setReviewTransfer(false); setFeeEstimate("");
      if (isEvmNetwork) {
        const native = await readProvider.getBalance(session.address);
        const tokenResults = await Promise.allSettled(assets.map(async (asset) => [asset.address.toLowerCase(), formatUnits(await new Contract(asset.address, TOKEN_ABI, readProvider).balanceOf(session.address), asset.decimals)]));
        const tokens = Object.fromEntries(tokenResults.filter((result) => result.status === "fulfilled").map((result) => result.value));
        setBalance({ native: formatEther(native), ley: leyToken ? tokens[leyToken.address.toLowerCase()] || "0" : "0", tokens });
      }
    } catch (e) {
      setError(e?.shortMessage || e?.reason || e?.message || "The transfer failed. Check the network connection and available fees.");
    } finally { setBusy(false); }
  };

  const lockWallet = () => {
    setSession(null); setPendingWallet(null); setPhrase(""); setPassword(""); setConfirmPassword("");
    setBackupConfirmed(false); setBackupChallenge([]); setBackupAnswers(["", ""]);
    setScreen(hasEncryptedWallet ? "unlock" : "welcome"); clearMessages();
  };

  const cancelWalletSetup = () => {
    setPendingWallet(null); setPhrase(""); setPassword(""); setConfirmPassword("");
    setBackupConfirmed(false); setBackupChallenge([]); setBackupAnswers(["", ""]);
    setScreen("welcome"); clearMessages();
  };

  const cancelWalletImport = () => {
    setPhrase(""); setPassword(""); setShowPhrase(false);
    setScreen(hasEncryptedWallet ? "unlock" : "welcome"); clearMessages();
  };

  const copy = async (value, label) => {
    try { await navigator.clipboard.writeText(value); setNotice(`${label} copied.`); }
    catch { setError("Clipboard access is unavailable. Select and copy the text manually."); }
  };

  const exportActivity = () => {
    const rows = [["Date (UTC)", "Network", "Asset", "Amount", "Recipient", "Status", "Transaction hash"]];
    walletActivity.forEach((entry) => rows.push([entry.createdAt, entry.network, entry.ticker, entry.amount, entry.recipient, entry.status, entry.hash]));
    const csvCell = (value) => {
      const text = String(value ?? "");
      const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return `"${safe.replaceAll('"', '""')}"`;
    };
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "laikosx-wallet-activity.csv";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Saved the transfers recorded on this device. This is not a complete tax or wallet statement.");
  };

  if (screen !== "app" || !session) {
    return <AuthScreen
      screen={screen} setScreen={setScreen} hasWallet={hasEncryptedWallet} password={password} setPassword={setPassword}
      confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} phrase={phrase} setPhrase={setPhrase}
      showPassword={showPassword} setShowPassword={setShowPassword} showPhrase={showPhrase} setShowPhrase={setShowPhrase}
      startCreateWallet={startCreateWallet} finishCreateWallet={finishCreateWallet} unlockWallet={unlockWallet}
      importWallet={importWallet} connectBrowserWallet={connectBrowserWallet} busy={busy} error={error}
      pendingWallet={pendingWallet} notice={notice} backupConfirmed={backupConfirmed} setBackupConfirmed={setBackupConfirmed}
      cancelWalletSetup={cancelWalletSetup} cancelWalletImport={cancelWalletImport}
      backupChallenge={backupChallenge} backupAnswers={backupAnswers} setBackupAnswers={setBackupAnswers}
    />;
  }

  const tradeAvailable = isEvmNetwork && !chain.testnet && Boolean(chain.swapUrl);
  const openSend = (asset) => { setSendAsset(asset); setShowSend(true); setTxHash(""); setRecipient(""); setSendAmount(""); setReviewTransfer(false); setFeeEstimate(""); };
  const walletActivity = activity.filter((entry) => entry.account?.toLowerCase() === walletAddress.toLowerCase()).slice(0, 10);
  const visibleMarkets = MARKET_ASSETS.filter((asset) => (marketTab !== "watchlist" || marketWatchlist.includes(asset.id)) && `${asset.name} ${asset.symbol}`.toLowerCase().includes(marketSearch.trim().toLowerCase()));
  const chooseMarketAsset = (asset) => {
    setMarketTradeAsset(asset);
    document.getElementById("trade")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="LaikosX home"><img className="brand-mark brand-coin" src={laikosXMark} alt=""/><span>Laikos<span className="brand-x">X</span></span></a>
      <nav className="topnav"><a className="active" href="#wallet">Wallet</a><a href="#markets">Markets</a><a href="#trade">Trade</a></nav>
      <div className="top-actions">
        <label className="network-select"><span className="network-dot"/><select aria-label="Network" value={networkId} onChange={(e) => switchChain(e.target.value)}>{[NETWORKS.bitcoin, NETWORKS.solana, ...Object.values(CHAINS)].map((network) => <option key={network.id} value={network.id}>{network.name}{network.testnet ? " testnet" : ""}</option>)}</select><ChevronDown size={14}/></label>
        <button className="account-pill" onClick={() => copy(walletAddress, "Wallet address")} title="Copy wallet address"><span className="avatar">{walletAddress.slice(0, 2).toUpperCase()}</span><span>{shortAddress(walletAddress)}</span><Copy size={14}/></button>
        <button className="icon-button" onClick={lockWallet} title="Lock wallet"><LockKeyhole size={17}/></button>
      </div>
    </header>

    <main className="main-content" id="wallet">
      {chain.testnet && <div className="test-banner"><ShieldCheck size={16}/> You are on Sepolia testnet. Tokens here have no real-world value. <span>Test network</span></div>}
      {notice && <div className="toast success"><Check size={16}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
      {error && <div className="toast danger"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss"><X size={15}/></button></div>}

      <section className="welcome-row"><div><p className="eyebrow">YOUR SELF-CUSTODY WALLET</p><h1>Good to see you.</h1><p className="subhead">Your assets on {chain.name} are in one place. You control this wallet.</p></div><div className="mode-badge"><span className="mode-dot"/> {session.mode === "embedded" ? "LaikosX wallet" : "Connected wallet"}</div></section>

      <section className="panel market-panel" id="markets">
        <div className="panel-heading market-heading"><div><p className="eyebrow">WATCH THE MARKET</p><h2>Live crypto markets</h2><p className="panel-copy">Prices and 24-hour movement for popular coins. Market data is from Binance spot USDT pairs and refreshes every minute.</p></div><button className="button button-light market-refresh" onClick={() => setMarketRefreshKey((value) => value + 1)} disabled={marketLoading} aria-label="Refresh market prices"><RefreshCw size={15}/> Refresh</button></div>
        <div className="market-toolbar"><div className="market-tabs"><button className={marketTab === "all" ? "selected" : ""} onClick={() => setMarketTab("all")}>Markets</button><button className={marketTab === "watchlist" ? "selected" : ""} onClick={() => setMarketTab("watchlist")}>Watchlist <span>{marketWatchlist.length}</span></button></div><label className="market-search"><Search size={15}/><input value={marketSearch} onChange={(event) => setMarketSearch(event.target.value)} placeholder="Search name or ticker" aria-label="Search markets"/></label></div>
        {marketError && <p className="market-error" role="status">{marketError}{marketUpdatedAt && <> Last successful update: {marketUpdatedAt.toLocaleTimeString()}.</>}</p>}
        <div className="market-table" role="table" aria-label="Live cryptocurrency market prices">
          <div className="market-table-head" role="row"><span role="columnheader">Asset</span><span role="columnheader">Price (USD)</span><span role="columnheader">24h</span><span role="columnheader">24h volume</span><span role="columnheader">Action</span></div>
          {visibleMarkets.map((asset) => {
            const ticker = marketPrices[asset.pair];
            const watched = marketWatchlist.includes(asset.id);
            return <div className="market-row" role="row" key={asset.id}>
              <div className="market-asset" role="cell"><button className={`watch-toggle${watched ? " is-watched" : ""}`} onClick={() => setMarketWatchlist((current) => watched ? current.filter((id) => id !== asset.id) : [...current, asset.id])} aria-label={`${watched ? "Remove from" : "Add to"} watchlist: ${asset.name}`} title={watched ? "Remove from watchlist" : "Add to watchlist"}><Star size={16} fill={watched ? "currentColor" : "none"}/></button><span className="market-symbol">{asset.symbol.slice(0, 1)}</span><span><b>{asset.name}</b><small>{asset.symbol}</small></span></div>
              <span className="market-price" role="cell">{ticker ? usdPrice(ticker.price) : marketLoading ? "Loading…" : "Unavailable"}</span>
              <span className={`market-change${ticker?.change24h < 0 ? " is-down" : ticker ? " is-up" : ""}`} role="cell">{ticker ? `${ticker.change24h > 0 ? "+" : ""}${numeric(ticker.change24h, 2)}%` : "—"}</span>
              <span className="market-volume" role="cell">{ticker ? compactUsd(ticker.volume24h) : "—"}</span>
              <span className="market-action" role="cell">{asset.swapAsset ? <button className="button button-light" onClick={() => chooseMarketAsset(asset)}>Buy / swap</button> : <span className="market-route-unavailable">Route not configured</span>}</span>
            </div>;
          })}
          {!visibleMarkets.length && <p className="empty-activity">{marketTab === "watchlist" && !marketWatchlist.length ? "Add coins with the star to build your watchlist." : "No markets match that search."}</p>}
        </div>
        <div className="market-foot"><span>{marketUpdatedAt ? `Updated ${marketUpdatedAt.toLocaleTimeString()}` : marketLoading ? "Loading market prices…" : "No market update yet"}</span><span>Binance spot prices are reference data; swap quotes and final execution prices can differ.</span></div>
      </section>

      <section className={`balance-grid${leyToken ? "" : " single-balance"}`}>
        {leyToken && <article className="balance-card primary-balance">
          <div className="card-top"><img className="token-symbol coin-symbol" src={leyKoinArtwork} alt={LEY_DISPLAY_NAME}/><span className="token-label">{leyToken.name} <b>{leyToken.symbol}</b></span><a className="text-link" href={`${chain.explorer}/token/${leyToken.address}`} target="_blank" rel="noreferrer">View token <ExternalLink size={13}/></a></div>
          <p className="balance-value">{loadingBalance ? <span className="loading-bar"/> : numeric(balance.ley, 3)} <small>LEY</small></p>
          <p className="balance-foot">On {chain.name}{chain.testnet ? " testnet" : ""}</p>
          <div className="card-actions"><button className="button button-dark" onClick={() => openSend({ ...leyToken, balance: balance.ley })}><ArrowUpRight size={16}/> Send LEY</button><button className="button button-light" onClick={() => copy(leyToken.address, "LEY contract address")}><Copy size={15}/> Copy token address</button></div>
        </article>}
        <article className="balance-card native-balance">
          <div className="card-top"><span className="token-symbol eth-symbol">{networkId === "bitcoin" ? "₿" : networkId === "solana" ? "◎" : "Ξ"}</span><span className="token-label">{chain.name} <b>{chain.ticker}</b></span></div>
          <p className="balance-value">{loadingBalance ? <span className="loading-bar"/> : numeric(balance.native, networkId === "bitcoin" ? 8 : networkId === "solana" ? 6 : 4)} <small>{chain.ticker}</small></p>
          <p className="balance-foot">Used to pay network fees</p>
          <div className="card-actions"><button className="button button-light" onClick={() => openSend({ native: true, symbol: chain.ticker, name: chain.nativeName, decimals: networkId === "bitcoin" ? 8 : networkId === "solana" ? 9 : 18, balance: balance.native })}><ArrowUpRight size={16}/> Send {chain.ticker}</button></div>
          <div className="native-note"><ArrowDownLeft size={15}/> Keep some {chain.ticker} in your wallet to pay network fees.</div>
        </article>
      </section>

      <section className="panel token-panel">
        <div className="panel-heading"><div><p className="eyebrow">ASSETS ON {chain.name.toUpperCase()}</p><h2>Your tokens</h2></div><span className="external-tag">{assets.length} {assets.length === 1 ? "token" : "tokens"}</span></div>
        {isEvmNetwork ? <><p className="panel-copy">Add an EVM token by its contract address on the selected network. A matching name or symbol does not prove that a token is genuine.</p>
        {assets.length ? <div className="asset-list">{assets.map((asset) => <div className="asset-row" key={asset.address}>{asset.verifiedByProject ? <img className="token-symbol coin-symbol" src={leyKoinArtwork} alt={LEY_DISPLAY_NAME}/> : <span className="token-symbol ley-symbol">{asset.symbol.slice(0, 1).toUpperCase()}</span>}<div className="asset-name"><b>{asset.symbol}</b><small>{asset.name} · {shortAddress(asset.address)}</small></div><strong>{loadingBalance ? "Loading…" : numeric(balance.tokens[asset.address.toLowerCase()], 5)}</strong><button className="button button-light" onClick={() => openSend({ ...asset, balance: balance.tokens[asset.address.toLowerCase()] || "0" })}>Send</button>{!asset.verifiedByProject && <button className="remove-token" onClick={() => removeToken(asset.address)} aria-label={`Remove ${asset.symbol}`}>Remove</button>}</div>)}</div> : <p className="panel-copy">No tokens are registered for this network yet.</p>}
        <form className="add-token-form" onSubmit={addToken}><label>Token contract address<input value={tokenAddress} onChange={(e) => setTokenAddress(e.target.value)} placeholder="0x…" autoComplete="off" spellCheck="false"/></label><button className="button button-dark" type="submit" disabled={addingToken || !tokenAddress}>{addingToken ? "Checking contract…" : "Add token"}</button></form></> : <p className="panel-copy">This version shows native {chain.ticker} balances and supports receiving and sending {chain.ticker}. Token assets on {chain.name} are not supported yet.</p>}
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading"><div><p className="eyebrow">ON THIS DEVICE</p><h2>Recent activity</h2></div><div className="activity-actions">{walletActivity.length > 0 && <button className="button button-light" onClick={exportActivity}><Download size={14}/> Export CSV</button>}<span className="external-tag">{walletActivity.length} saved</span></div></div>
        <p className="panel-copy">LaikosX records transfers you send from this app on this device. It is not a complete wallet history; check the network explorer for the full record.</p>
        {walletActivity.length ? <div className="activity-list">{walletActivity.map((entry) => <div className="activity-row" key={entry.id}><div className="activity-icon"><ArrowUpRight size={15}/></div><div className="activity-copy"><b>Sent {numeric(entry.amount, 8)} {entry.ticker} <span>{entry.status}</span></b><small>{entry.network} · To {shortAddress(entry.recipient)} · {new Date(entry.createdAt).toLocaleString()}</small></div><a className="text-link" href={`${entry.explorer}/tx/${entry.hash}${entry.networkId === "solana" ? "?cluster=mainnet-beta" : ""}`} target="_blank" rel="noreferrer" aria-label={`View ${entry.ticker} transaction`}><ExternalLink size={14}/></a></div>)}</div> : <p className="empty-activity">No transfers sent from this app on this device yet.</p>}
      </section>

      <section className="lower-grid" id="trade">
        <article className="panel swap-panel">
          <div className="panel-heading"><div><p className="eyebrow">TRADE</p><h2>{marketTradeAsset ? `Swap for ${marketTradeAsset.symbol}` : "Swap crypto"}</h2></div><span className="external-tag">Self-custody</span></div>
          <p className="panel-copy">{marketTradeAsset ? `The widget is set to receive ${marketTradeAsset.name} if that route is available. Select what you will swap from, connect a compatible wallet, and review the quote before approving.` : "Trade supported assets across Bitcoin, Solana and many other networks. A swap provider supplies routes; you connect a compatible wallet and approve each transaction yourself."}</p>
          {swapWidgetConfigured ? <div className={`swapkit-widget-wrap${swapWidgetReady ? " is-ready" : ""}`}>
            {!swapWidgetReady && <div className="swapkit-loading" role="status">Loading swap service…</div>}
            <swapkit-widget widget-id={SWAPKIT_WIDGET_ID} widget-key={SWAPKIT_WIDGET_KEY} output-asset={marketTradeAsset?.swapAsset || undefined}></swapkit-widget>
          </div> : <div className="swapkit-setup">
            <p className="setup-title">Swap service setup needed</p>
            <p>LaikosX is ready for a SwapKit-powered trade panel. Create a widget in SwapKit, enable the chains and wallets you want, and add its domain-restricted Widget ID and key to the app settings. A market price is not a buy quote; swaps appear only when the provider has a route and liquidity.</p>
            <a className="button button-dark full-button" href="https://dashboard.swapkit.dev" target="_blank" rel="noreferrer">Set up swap widget <ArrowUpRightFromSquare size={15}/></a>
            {tradeAvailable && <a className="button button-light full-button" href={chain.swapUrl} target="_blank" rel="noreferrer">Open Uniswap on {chain.name} <ArrowUpRightFromSquare size={15}/></a>}
          </div>}
          <p className="fine-print">This currently swaps crypto you already hold; card or bank purchases are not enabled. The provider widget connects a compatible wallet separately and does not automatically use the recovery-phrase wallet in LaikosX. Supported coins, routes and liquidity vary. Review fees, slippage, route and destination before signing.</p>
        </article>

        <article className="panel account-panel">
          <div className="panel-heading"><div><p className="eyebrow">WALLET</p><h2>Your address</h2></div><WalletCards size={19}/></div>
          <div className="address-box"><span>{walletAddress}</span><button onClick={() => copy(walletAddress, "Wallet address")} aria-label="Copy wallet address"><Copy size={16}/></button></div>
          <div className="account-details"><div><span>Wallet type</span><b>{session.mode === "embedded" ? "Self-custody · encrypted on this device" : "External browser wallet"}</b></div><div><span>Network</span><b>{chain.name}{chain.testnet ? " testnet" : ""}</b></div></div>
          <a className="explorer-link" href={`${chain.explorer}/address/${walletAddress}${networkId === "solana" ? "?cluster=mainnet-beta" : ""}`} target="_blank" rel="noreferrer">View address on {chain.name} explorer <ExternalLink size={14}/></a>
        </article>
      </section>

      {showSend && sendAsset && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) { setShowSend(false); setReviewTransfer(false); } }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="send-title"><button className="modal-close" onClick={() => { setShowSend(false); setReviewTransfer(false); }} aria-label="Close"><X size={18}/></button><p className="eyebrow">{reviewTransfer ? "CHECK BEFORE SENDING" : "SEND FROM YOUR WALLET"}</p><h2 id="send-title">{reviewTransfer ? "Review transfer" : `Send ${sendAsset.symbol}`}</h2><p className="subhead">You’ll sign this transfer with your {session.mode === "embedded" ? "LaikosX" : "connected"} wallet.</p>{reviewTransfer ? <div className="transfer-review"><div><span>Asset and network</span><b>{sendAsset.symbol} on {chain.name}{chain.testnet ? " testnet" : ""}</b></div><div><span>Recipient</span><b className="review-address">{recipient}</b></div><div><span>Amount</span><b>{sendAmount} {sendAsset.symbol}</b></div><div><span>Estimated network fee</span><b>{feeEstimate}</b></div><p className="fine-print">Check the full address, network and fee. Blockchain transfers usually cannot be reversed. This review does not guarantee that the destination address belongs to the intended person.</p><button className="button button-light full-button" onClick={() => { setReviewTransfer(false); setFeeEstimate(""); }} disabled={busy}>Edit transfer</button><button className="button button-dark full-button" onClick={() => sendSelectedAsset({ preventDefault: () => {} })} disabled={busy}>{busy ? "Sending…" : `Confirm and send ${sendAsset.symbol}`}<ArrowUpRight size={16}/></button></div> : <form onSubmit={sendSelectedAsset} className="send-form"><label>Recipient address<input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder={networkId === "bitcoin" ? "bc1…" : networkId === "solana" ? "Solana address" : "0x…"} autoComplete="off" spellCheck="false" required/></label><label>Amount<input value={sendAmount} onChange={(e) => setSendAmount(e.target.value)} placeholder="0.00" inputMode="decimal" required/><span className="input-suffix">{sendAsset.symbol}</span></label><div className="available-row"><span>Available</span>{sendAsset.native ? <span>{numeric(sendAsset.balance, networkId === "bitcoin" ? 8 : networkId === "solana" ? 6 : 5)} {sendAsset.symbol} · leave enough for fees</span> : <button type="button" onClick={() => setSendAmount(sendAsset.balance)}>{numeric(sendAsset.balance, 5)} {sendAsset.symbol} · Max</button>}</div><p className="fine-print">Network fees are paid in {chain.ticker}. You’ll review an estimated fee before LaikosX sends anything.</p><button className="button button-dark full-button" type="submit" disabled={busy}>{busy ? "Estimating fee…" : "Review transfer"}<ArrowUpRight size={16}/></button></form>}{txHash && <a className="explorer-link" href={`${chain.explorer}/tx/${txHash}${networkId === "solana" ? "?cluster=mainnet-beta" : ""}`} target="_blank" rel="noreferrer">View transaction <ExternalLink size={14}/></a>}</section></div>}
    </main>
    <footer className="footer"><span>LaikosX · Self-custody for LEY</span><span>Never share your recovery phrase with anyone.</span></footer>
  </div>;
}

function AuthScreen(props) {
  const {
    screen, setScreen, hasWallet, password, setPassword, confirmPassword, setConfirmPassword, phrase, setPhrase,
    showPassword, setShowPassword, showPhrase, setShowPhrase, startCreateWallet, finishCreateWallet,
    unlockWallet, importWallet, connectBrowserWallet, busy, error, pendingWallet, notice, backupConfirmed, setBackupConfirmed,
    cancelWalletSetup, cancelWalletImport,
    backupChallenge, backupAnswers, setBackupAnswers,
  } = props;
  const isCreate = screen === "create";
  const isImport = screen === "import";

  return <div className="auth-shell">
    <header className="auth-header"><a className="brand" href="#home"><img className="brand-mark brand-coin" src={laikosXMark} alt=""/><span>Laikos<span className="brand-x">X</span></span></a><span className="auth-security"><ShieldCheck size={15}/> Self-custody wallet</span></header>
    <main className="auth-content">
      <div className="auth-intro"><p className="eyebrow">THE LEY WALLET</p><h1>Your crypto.<br/><span>Your keys.</span></h1><p>Use LaikosX to hold LEY, send it, or connect another wallet. Your recovery phrase stays with you.</p><div className="security-points"><div><span><KeyRound size={16}/></span><div><b>You control the keys</b><small>No LaikosX account or custodian.</small></div></div><div><span><LockKeyhole size={16}/></span><div><b>Encrypted on this device</b><small>Mobile uses secure device storage; web saves an encrypted wallet in this browser.</small></div></div></div></div>
      <section className="auth-card">
        {notice && <div className="toast success inline-toast"><Check size={15}/>{notice}</div>}
        {error && <div className="toast danger inline-toast">{error}</div>}
        {screen === "storage" && <><p className="eyebrow">SECURE STORAGE</p><h2>Preparing this device</h2><p className="form-copy">LaikosX is moving any existing encrypted wallet into the phone’s secure storage. This may take a moment.</p></>}
        {screen === "storage-error" && <><p className="eyebrow">SECURE STORAGE UNAVAILABLE</p><h2>Your wallet has not been changed</h2><p className="form-copy">LaikosX could not confirm access to the phone’s secure storage. The app has not removed the existing encrypted wallet. Update or reinstall the app only after recovering access to the saved phrase or resolving this storage issue.</p></>}
        {screen === "welcome" && <>
          <p className="eyebrow">GET STARTED</p><h2>Open your wallet</h2><p className="form-copy">Create a new wallet on this device or import one with its recovery phrase.</p>
          <button className="button button-dark full-button" onClick={() => { setScreen("create"); }}><WalletIcon size={17}/> Create a LaikosX wallet</button>
          <button className="button button-light full-button" onClick={() => setScreen("import")}><KeyRound size={16}/> Import recovery phrase</button>
          <div className="divider"><span>or</span></div><button className="connect-button" onClick={connectBrowserWallet} disabled={busy}>Connect a browser wallet <ExternalLink size={14}/></button>
          <p className="security-footnote">LaikosX can’t recover your password or phrase. Back up your phrase somewhere private and offline.</p>
        </>}

        {screen === "unlock" && <>
          <p className="eyebrow">WELCOME BACK</p><h2>Unlock your wallet</h2><p className="form-copy">Enter the password you chose for this browser.</p>
          <label className="field-label">Wallet password<div className="password-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => props.setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlockWallet()} autoComplete="current-password"/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
          <button className="button button-dark full-button" onClick={unlockWallet} disabled={busy || !password}>{busy ? "Unlocking…" : "Unlock wallet"}</button>
          <button className="connect-button" onClick={() => setScreen("import")}>Use a recovery phrase instead</button>
          <button className="connect-button" onClick={connectBrowserWallet}>Connect a browser wallet <ExternalLink size={14}/></button>
        </>}

        {isCreate && <>
          <button className="back-link" onClick={cancelWalletSetup}>← Back</button><p className="eyebrow">CREATE WALLET</p><h2>Set a wallet password</h2><p className="form-copy">This password encrypts your recovery key on this device. It cannot be reset by LaikosX.</p>
          <label className="field-label">Password (12 characters minimum)<div className="password-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => props.setPassword(e.target.value)} autoComplete="new-password"/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
          <label className="field-label">Confirm password<input type="password" value={confirmPassword} onChange={(e) => props.setConfirmPassword(e.target.value)} autoComplete="new-password"/></label>
          <button className="button button-dark full-button" onClick={startCreateWallet} disabled={busy}>Create wallet and show recovery phrase <ArrowUpRight size={16}/></button>
          <p className="security-footnote">Use a unique password. Anyone with your recovery phrase can take your funds.</p>
        </>}

        {screen === "backup" && pendingWallet && <>
          <button className="back-link" onClick={() => setScreen("create")}>← Back</button><p className="eyebrow">BACK UP YOUR WALLET</p><h2>Write down these words</h2><p className="form-copy">This recovery phrase is the only way to restore the wallet if you lose this device or password. Don’t share it or save it in a screenshot.</p>
          <div className="phrase-grid">{pendingWallet.mnemonic.phrase.split(" ").map((word, index) => <div className="phrase-word" key={`${word}-${index}`}><span>{index + 1}</span><b>{word}</b></div>)}</div>
          <div className="backup-check-grid">{backupChallenge.map((position, index) => <label className="field-label" key={position}>Confirm word {position + 1}<input value={backupAnswers[index] || ""} onChange={(event) => setBackupAnswers((answers) => answers.map((answer, answerIndex) => answerIndex === index ? event.target.value : answer))} autoComplete="off" spellCheck="false"/></label>)}</div>
          <label className="confirm-backup"><input type="checkbox" checked={backupConfirmed} onChange={(e) => setBackupConfirmed(e.target.checked)}/> I have written the phrase down and stored it somewhere private.</label>
          <button className="button button-dark full-button" onClick={finishCreateWallet} disabled={busy || !backupConfirmed || backupChallenge.some((position, index) => backupAnswers[index].trim().toLowerCase() !== pendingWallet.mnemonic.phrase.split(" ")[position])}>{busy ? "Encrypting wallet…" : "Confirm backup and create wallet"}<Check size={16}/></button>
          <p className="security-footnote warning-text">Anyone with these words can control the wallet. LaikosX will never ask you to send them.</p>
        </>}

        {isImport && <>
          <button className="back-link" onClick={cancelWalletImport}>← Back</button><p className="eyebrow">RESTORE WALLET</p><h2>Import recovery phrase</h2><p className="form-copy">Your phrase is processed in this browser and encrypted before it is saved.</p>
          <label className="field-label">Recovery phrase<div className="phrase-input-wrap"><textarea className={showPhrase ? "phrase-input" : "phrase-input phrase-hidden"} value={phrase} onChange={(e) => setPhrase(e.target.value)} rows="3" placeholder="Enter your 12 or 24 words" autoComplete="off" spellCheck="false"/><button type="button" onClick={() => setShowPhrase(!showPhrase)} aria-label="Toggle recovery phrase visibility">{showPhrase ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
          <label className="field-label">New wallet password<div className="password-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => props.setPassword(e.target.value)} autoComplete="new-password"/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
          <button className="button button-dark full-button" onClick={importWallet} disabled={busy || !phrase || !password}>{busy ? "Importing…" : "Import and encrypt wallet"}<KeyRound size={16}/></button>
          <p className="security-footnote">Never paste a recovery phrase into a website you don’t trust. This wallet is still an early app and shouldn’t hold significant funds.</p>
        </>}
      </section>
    </main>
    <footer className="footer auth-footer"><span>LaikosX · Your keys stay on your device</span><span>Never share your recovery phrase.</span></footer>
  </div>;
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App/></React.StrictMode>);
