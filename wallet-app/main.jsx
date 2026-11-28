import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserProvider, Contract, HDNodeWallet, JsonRpcProvider, Wallet, formatEther, formatUnits, isAddress, parseUnits } from "ethers";
import { ArrowDownLeft, ArrowUpRight, ArrowUpRightFromSquare, Check, ChevronDown, Copy, ExternalLink, Eye, EyeOff, KeyRound, LockKeyhole, ShieldCheck, WalletCards, Wallet as WalletIcon, X } from "lucide-react";
import "./style.css";

const STORAGE_KEY = "laikosx.encrypted-wallet.v1";
const CUSTOM_ASSETS_KEY = "laikosx.custom-assets.v1";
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

const KNOWN_TOKENS = {
  1: [{ address: "0x30c2c0F9C08fe8c494A96dcA38e676Eb35e1F63d", name: "Laikos", symbol: "LEY", decimals: 18, verifiedByProject: true }],
  11155111: [{ address: "0x899FF3B027580d439A6789D87f673C2820Fe85Ff", name: "Laikos", symbol: "LEY", decimals: 18, verifiedByProject: true }],
};

const DEFAULT_CUSTOM_ASSETS = {};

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
const providerFor = (chainId) => new JsonRpcProvider(CHAINS[chainId].rpc, Number(chainId));

function App() {
  const [chainId, setChainId] = useState(1);
  const [hasEncryptedWallet, setHasEncryptedWallet] = useState(() => Boolean(localStorage.getItem(STORAGE_KEY)));
  const [session, setSession] = useState(null);
  const [screen, setScreen] = useState(() => localStorage.getItem(STORAGE_KEY) ? "unlock" : "welcome");
  const [pendingWallet, setPendingWallet] = useState(null);
  const [backupConfirmed, setBackupConfirmed] = useState(false);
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
  const [tokenAddress, setTokenAddress] = useState("");
  const [addingToken, setAddingToken] = useState(false);

  const chain = CHAINS[chainId];
  const leyToken = KNOWN_TOKENS[chainId]?.[0] || null;
  const assets = [...(KNOWN_TOKENS[chainId] || []), ...(customAssets[chainId] || [])];
  const readProvider = useMemo(() => providerFor(chainId), [chainId]);

  useEffect(() => {
    if (!notice && !error) return undefined;
    const timer = setTimeout(() => { setNotice(""); setError(""); }, 5500);
    return () => clearTimeout(timer);
  }, [notice, error]);

  useEffect(() => {
    if (session?.mode !== "browser" || !window.ethereum?.on) return undefined;
    const onAccountsChanged = async (accounts) => {
      if (!accounts?.length) { setSession(null); setScreen(hasEncryptedWallet ? "unlock" : "welcome"); return; }
      try {
        const provider = new BrowserProvider(window.ethereum);
        const signer = await provider.getSigner();
        setSession((current) => current?.mode === "browser" ? { ...current, provider, signer, address: accounts[0] } : current);
      } catch { setSession(null); }
    };
    const onChainChanged = (hexChainId) => {
      const nextId = Number.parseInt(hexChainId, 16);
      if (CHAINS[nextId]) setChainId(nextId);
      else setError("This network is not supported yet. Choose one of the networks listed in LaikosX.");
    };
    window.ethereum.on("accountsChanged", onAccountsChanged);
    window.ethereum.on("chainChanged", onChainChanged);
    return () => {
      window.ethereum.removeListener?.("accountsChanged", onAccountsChanged);
      window.ethereum.removeListener?.("chainChanged", onChainChanged);
    };
  }, [session?.mode, hasEncryptedWallet]);

  useEffect(() => {
    if (!session?.address) return undefined;
    let cancelled = false;
    const load = async () => {
      setLoadingBalance(true);
      try {
        const native = await readProvider.getBalance(session.address);
        const tokenResults = await Promise.allSettled(assets.map(async (asset) => {
          const token = new Contract(asset.address, TOKEN_ABI, readProvider);
          const value = await token.balanceOf(session.address);
          return [asset.address.toLowerCase(), formatUnits(value, asset.decimals)];
        }));
        const tokens = Object.fromEntries(tokenResults.filter((result) => result.status === "fulfilled").map((result) => result.value));
        if (!cancelled) setBalance({ native: formatEther(native), ley: leyToken ? tokens[leyToken.address.toLowerCase()] || "0" : "0", tokens });
      } catch (e) {
        if (!cancelled) setError(`Could not load balances on ${chain.name}. Check the network connection and try again.`);
      } finally {
        if (!cancelled) setLoadingBalance(false);
      }
    };
    load();
    const timer = setInterval(load, 30000);
    return () => { cancelled = true; clearInterval(timer); };
  }, [session?.address, chain, readProvider, assets.map((asset) => asset.address).join(":"), leyToken?.address]);

  const clearMessages = () => { setError(""); setNotice(""); setTxHash(""); };

  useEffect(() => {
    localStorage.setItem(CUSTOM_ASSETS_KEY, JSON.stringify(customAssets));
  }, [customAssets]);

  const startCreateWallet = () => {
    clearMessages();
    if (password.length < 12) return setError("Choose a password with at least 12 characters.");
    if (password !== confirmPassword) return setError("Those passwords do not match.");
    try {
      const fresh = HDNodeWallet.createRandom();
      setPendingWallet(fresh);
      setBackupConfirmed(false);
      setPhrase(fresh.mnemonic.phrase);
      setScreen("backup");
    } catch {
      setError("The wallet could not be created in this browser. Please reload and try again.");
    }
  };

  const finishCreateWallet = async () => {
    if (!pendingWallet) return;
    setBusy(true); clearMessages();
    try {
      const encrypted = await pendingWallet.encrypt(password);
      localStorage.setItem(STORAGE_KEY, encrypted);
      setHasEncryptedWallet(true);
      setSession({ mode: "embedded", wallet: pendingWallet, address: pendingWallet.address });
      setPendingWallet(null); setPhrase(""); setPassword(""); setConfirmPassword(""); setScreen("app");
      setNotice("Wallet created. Your encrypted wallet is stored in this browser.");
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
      localStorage.setItem(STORAGE_KEY, encrypted);
      setHasEncryptedWallet(true);
      setSession({ mode: "embedded", wallet: imported, address: imported.address });
      setPassword(""); setPhrase(""); setScreen("app");
      setNotice("Wallet imported and encrypted in this browser.");
    } catch {
      setError("That recovery phrase could not be imported. Check each word and try again.");
    } finally { setBusy(false); }
  };

  const unlockWallet = async () => {
    clearMessages(); setBusy(true);
    try {
      const encrypted = localStorage.getItem(STORAGE_KEY);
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
      setChainId(currentChain);
      setSession({ mode: "browser", provider, signer, address });
      setScreen("app");
      setNotice("Connected to your browser wallet. LaikosX never receives its recovery phrase or private key.");
    } catch (e) { setError(e.message || "Could not connect to the browser wallet."); }
    finally { setBusy(false); }
  };

  const switchChain = async (nextId) => {
    clearMessages();
    const nextChain = CHAINS[Number(nextId)];
    if (!nextChain) return setError("That network is not supported.");
    if (session?.mode === "browser") {
      try {
        await session.provider.send("wallet_switchEthereumChain", [{ chainId: formatChainId(nextId) }]);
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
    setChainId(Number(nextId));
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
      setCustomAssets((current) => ({ ...current, [chainId]: [...(current[chainId] || []), asset] }));
      setTokenAddress(""); setNotice(`${asset.symbol} added. Check its contract address before sending or trading.`);
    } catch (e) { setError(e?.shortMessage || e?.reason || e?.message || "Could not read this token contract on the selected network."); }
    finally { setAddingToken(false); }
  };

  const removeToken = (address) => setCustomAssets((current) => ({ ...current, [chainId]: (current[chainId] || []).filter((asset) => asset.address.toLowerCase() !== address.toLowerCase()) }));

  const sendSelectedAsset = async (event) => {
    event.preventDefault(); clearMessages();
    if (!isAddress(recipient)) return setError("Enter a valid destination wallet address.");
    if (!sendAmount || Number(sendAmount) <= 0) return setError("Enter an amount greater than zero.");
    if (!sendAsset) return setError("Choose an asset to send.");
    if (Number(sendAsset.balance) < Number(sendAmount)) return setError(`Your ${sendAsset.symbol} balance is too low for this transfer.`);
    setBusy(true);
    try {
      const signer = session.mode === "embedded" ? session.wallet.connect(readProvider) : session.signer;
      const tx = sendAsset.native
        ? await signer.sendTransaction({ to: recipient, value: parseUnits(sendAmount, 18) })
        : await new Contract(sendAsset.address, TOKEN_ABI, signer).transfer(recipient, parseUnits(sendAmount, sendAsset.decimals));
      setTxHash(tx.hash);
      setNotice("Transfer submitted. Waiting for network confirmation…");
      await tx.wait();
      setNotice(`${sendAsset.symbol} transfer confirmed.`);
      setRecipient(""); setSendAmount(""); setShowSend(false); setSendAsset(null);
      const native = await readProvider.getBalance(session.address);
      const tokenResults = await Promise.allSettled(assets.map(async (asset) => [asset.address.toLowerCase(), formatUnits(await new Contract(asset.address, TOKEN_ABI, readProvider).balanceOf(session.address), asset.decimals)]));
      const tokens = Object.fromEntries(tokenResults.filter((result) => result.status === "fulfilled").map((result) => result.value));
      setBalance({ native: formatEther(native), ley: leyToken ? tokens[leyToken.address.toLowerCase()] || "0" : "0", tokens });
    } catch (e) {
      setError(e?.shortMessage || e?.reason || e?.message || "The transfer failed. Check the network and available gas.");
    } finally { setBusy(false); }
  };

  const lockWallet = () => {
    setSession(null); setScreen(hasEncryptedWallet ? "unlock" : "welcome"); clearMessages();
  };

  const copy = async (value, label) => {
    try { await navigator.clipboard.writeText(value); setNotice(`${label} copied.`); }
    catch { setError("Clipboard access is unavailable. Select and copy the text manually."); }
  };

  if (screen !== "app" || !session) {
    return <AuthScreen
      screen={screen} setScreen={setScreen} hasWallet={hasEncryptedWallet} password={password} setPassword={setPassword}
      confirmPassword={confirmPassword} setConfirmPassword={setConfirmPassword} phrase={phrase} setPhrase={setPhrase}
      showPassword={showPassword} setShowPassword={setShowPassword} showPhrase={showPhrase} setShowPhrase={setShowPhrase}
      startCreateWallet={startCreateWallet} finishCreateWallet={finishCreateWallet} unlockWallet={unlockWallet}
      importWallet={importWallet} connectBrowserWallet={connectBrowserWallet} busy={busy} error={error}
      pendingWallet={pendingWallet} notice={notice} backupConfirmed={backupConfirmed} setBackupConfirmed={setBackupConfirmed}
    />;
  }

  const tradeAvailable = !chain.testnet && Boolean(chain.swapUrl);
  const openSend = (asset) => { setSendAsset(asset); setShowSend(true); setTxHash(""); setRecipient(""); setSendAmount(""); };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#home" aria-label="LaikosX home"><span className="brand-mark">LX</span><span>Laikos<span className="brand-x">X</span></span></a>
      <nav className="topnav"><a className="active" href="#wallet">Wallet</a><a href="#trade">Trade</a></nav>
      <div className="top-actions">
        <label className="network-select"><span className="network-dot"/><select aria-label="Network" value={chainId} onChange={(e) => switchChain(e.target.value)}>{Object.values(CHAINS).map((network) => <option key={network.id} value={network.id}>{network.name}{network.testnet ? " testnet" : ""}</option>)}</select><ChevronDown size={14}/></label>
        <button className="account-pill" onClick={() => copy(session.address, "Wallet address")} title="Copy wallet address"><span className="avatar">{session.address.slice(2, 4).toUpperCase()}</span><span>{shortAddress(session.address)}</span><Copy size={14}/></button>
        <button className="icon-button" onClick={lockWallet} title="Lock wallet"><LockKeyhole size={17}/></button>
      </div>
    </header>

    <main className="main-content" id="wallet">
      {chain.testnet && <div className="test-banner"><ShieldCheck size={16}/> You are on Sepolia testnet. Tokens here have no real-world value. <span>Test network</span></div>}
      {notice && <div className="toast success"><Check size={16}/><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
      {error && <div className="toast danger"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss"><X size={15}/></button></div>}

      <section className="welcome-row"><div><p className="eyebrow">YOUR SELF-CUSTODY WALLET</p><h1>Good to see you.</h1><p className="subhead">Your tokens on {chain.name} are in one place. You control this wallet.</p></div><div className="mode-badge"><span className="mode-dot"/> {session.mode === "embedded" ? "LaikosX wallet" : "Connected wallet"}</div></section>

      <section className="balance-grid">
        {leyToken ? <article className="balance-card primary-balance">
          <div className="card-top"><span className="token-symbol ley-symbol">L</span><span className="token-label">Laikos <b>LEY</b></span><a className="text-link" href={`${chain.explorer}/token/${leyToken.address}`} target="_blank" rel="noreferrer">View token <ExternalLink size={13}/></a></div>
          <p className="balance-value">{loadingBalance ? <span className="loading-bar"/> : numeric(balance.ley, 3)} <small>LEY</small></p>
          <p className="balance-foot">On {chain.name}{chain.testnet ? " testnet" : ""}</p>
          <div className="card-actions"><button className="button button-dark" onClick={() => openSend({ ...leyToken, balance: balance.ley })}><ArrowUpRight size={16}/> Send LEY</button><button className="button button-light" onClick={() => copy(leyToken.address, "LEY contract address")}><Copy size={15}/> Copy token address</button></div>
        </article> : <article className="balance-card primary-balance"><div className="card-top"><span className="token-symbol ley-symbol">L</span><span className="token-label">Laikos <b>LEY</b></span></div><p className="balance-value">Not available</p><p className="balance-foot">The LEY contract is not registered on {chain.name}.</p></article>}
        <article className="balance-card native-balance">
          <div className="card-top"><span className="token-symbol eth-symbol">Ξ</span><span className="token-label">{chain.name} <b>{chain.ticker}</b></span></div>
          <p className="balance-value">{loadingBalance ? <span className="loading-bar"/> : numeric(balance.native, 4)} <small>{chain.ticker}</small></p>
          <p className="balance-foot">Used to pay network fees</p>
          <div className="card-actions"><button className="button button-light" onClick={() => openSend({ native: true, symbol: chain.ticker, name: chain.nativeName, decimals: 18, balance: balance.native })}><ArrowUpRight size={16}/> Send {chain.ticker}</button></div>
          <div className="native-note"><ArrowDownLeft size={15}/> Keep some {chain.ticker} in your wallet to pay network fees.</div>
        </article>
      </section>

      <section className="panel token-panel">
        <div className="panel-heading"><div><p className="eyebrow">ASSETS ON {chain.name.toUpperCase()}</p><h2>Your tokens</h2></div><span className="external-tag">{assets.length} {assets.length === 1 ? "token" : "tokens"}</span></div>
        <p className="panel-copy">Add an EVM token by its contract address on the selected network. A matching name or symbol does not prove that a token is genuine.</p>
        {assets.length ? <div className="asset-list">{assets.map((asset) => <div className="asset-row" key={asset.address}><span className="token-symbol ley-symbol">{asset.symbol.slice(0, 1).toUpperCase()}</span><div className="asset-name"><b>{asset.symbol}</b><small>{asset.name} · {shortAddress(asset.address)}</small></div><strong>{loadingBalance ? "Loading…" : numeric(balance.tokens[asset.address.toLowerCase()], 5)}</strong><button className="button button-light" onClick={() => openSend({ ...asset, balance: balance.tokens[asset.address.toLowerCase()] || "0" })}>Send</button>{!asset.verifiedByProject && <button className="remove-token" onClick={() => removeToken(asset.address)} aria-label={`Remove ${asset.symbol}`}>Remove</button>}</div>)}</div> : <p className="panel-copy">No tokens are registered for this network yet.</p>}
        <form className="add-token-form" onSubmit={addToken}><label>Token contract address<input value={tokenAddress} onChange={(e) => setTokenAddress(e.target.value)} placeholder="0x…" autoComplete="off" spellCheck="false"/></label><button className="button button-dark" type="submit" disabled={addingToken || !tokenAddress}>{addingToken ? "Checking contract…" : "Add token"}</button></form>
      </section>

      <section className="lower-grid" id="trade">
        <article className="panel swap-panel">
          <div className="panel-heading"><div><p className="eyebrow">TRADE</p><h2>Swap tokens</h2></div><span className="external-tag">External exchange</span></div>
          <p className="panel-copy">Swap tokens through an external decentralised exchange when it supports the asset and a route with liquidity is available. LaikosX never holds your funds for the swap.</p>
          <div className="swap-preview"><div className="swap-coin"><span className="token-symbol ley-symbol small-symbol">◈</span><span><b>Choose token</b><small>From your wallet</small></span></div><div className="swap-arrows"><ArrowUpRight size={17}/></div><div className="swap-coin"><span className="token-symbol eth-symbol small-symbol">Ξ</span><span><b>{chain.ticker}</b><small>{chain.name}</small></span></div></div>
          {tradeAvailable ? <a className="button button-accent full-button" href={chain.swapUrl} target="_blank" rel="noreferrer">Open Uniswap on {chain.name} <ArrowUpRightFromSquare size={16}/></a> : <button className="button button-muted full-button" disabled>{chain.testnet ? "Swaps are disabled on testnet" : "No exchange link configured for this network"}</button>}
          <p className="fine-print">Trading opens an external exchange where you choose the token pair. Routes and liquidity vary by token and network, and LaikosX does not guarantee either. Check token contracts carefully and review each transaction in your wallet.</p>
        </article>

        <article className="panel account-panel">
          <div className="panel-heading"><div><p className="eyebrow">WALLET</p><h2>Your address</h2></div><WalletCards size={19}/></div>
          <div className="address-box"><span>{session.address}</span><button onClick={() => copy(session.address, "Wallet address")} aria-label="Copy wallet address"><Copy size={16}/></button></div>
          <div className="account-details"><div><span>Wallet type</span><b>{session.mode === "embedded" ? "Self-custody · encrypted on this device" : "External browser wallet"}</b></div><div><span>Network</span><b>{chain.name}{chain.testnet ? " testnet" : ""}</b></div></div>
          <a className="explorer-link" href={`${chain.explorer}/address/${session.address}`} target="_blank" rel="noreferrer">View address on {chain.name} explorer <ExternalLink size={14}/></a>
        </article>
      </section>

      {showSend && sendAsset && <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowSend(false); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="send-title"><button className="modal-close" onClick={() => setShowSend(false)} aria-label="Close"><X size={18}/></button><p className="eyebrow">SEND FROM YOUR WALLET</p><h2 id="send-title">Send {sendAsset.symbol}</h2><p className="subhead">You’ll sign this transfer with your {session.mode === "embedded" ? "LaikosX" : "connected"} wallet.</p><form onSubmit={sendSelectedAsset} className="send-form"><label>Recipient address<input value={recipient} onChange={(e) => setRecipient(e.target.value)} placeholder="0x…" autoComplete="off" spellCheck="false" required/></label><label>Amount<input value={sendAmount} onChange={(e) => setSendAmount(e.target.value)} placeholder="0.00" inputMode="decimal" required/><span className="input-suffix">{sendAsset.symbol}</span></label><div className="available-row"><span>Available</span>{sendAsset.native ? <span>{numeric(sendAsset.balance, 5)} {sendAsset.symbol} · leave enough for fees</span> : <button type="button" onClick={() => setSendAmount(sendAsset.balance)}>{numeric(sendAsset.balance, 5)} {sendAsset.symbol} · Max</button>}</div><p className="fine-print">Network fees are paid in {chain.ticker}. Verify the recipient and token contract; blockchain transfers can’t be reversed.</p><button className="button button-dark full-button" type="submit" disabled={busy}>{busy ? "Waiting for wallet…" : "Review and send"}<ArrowUpRight size={16}/></button></form>{txHash && <a className="explorer-link" href={`${chain.explorer}/tx/${txHash}`} target="_blank" rel="noreferrer">View transaction <ExternalLink size={14}/></a>}</section></div>}
    </main>
    <footer className="footer"><span>LaikosX · Self-custody for LEY</span><span>Never share your recovery phrase with anyone.</span></footer>
  </div>;
}

function AuthScreen(props) {
  const {
    screen, setScreen, hasWallet, password, setPassword, confirmPassword, setConfirmPassword, phrase, setPhrase,
    showPassword, setShowPassword, showPhrase, setShowPhrase, startCreateWallet, finishCreateWallet,
    unlockWallet, importWallet, connectBrowserWallet, busy, error, pendingWallet, notice, backupConfirmed, setBackupConfirmed,
  } = props;
  const isCreate = screen === "create";
  const isImport = screen === "import";

  return <div className="auth-shell">
    <header className="auth-header"><a className="brand" href="#home"><span className="brand-mark">LX</span><span>Laikos<span className="brand-x">X</span></span></a><span className="auth-security"><ShieldCheck size={15}/> Self-custody wallet</span></header>
    <main className="auth-content">
      <div className="auth-intro"><p className="eyebrow">THE LEY WALLET</p><h1>Your crypto.<br/><span>Your keys.</span></h1><p>Use LaikosX to hold LEY, send it, or connect another wallet. Your recovery phrase stays with you.</p><div className="security-points"><div><span><KeyRound size={16}/></span><div><b>You control the keys</b><small>No LaikosX account or custodian.</small></div></div><div><span><LockKeyhole size={16}/></span><div><b>Encrypted on this device</b><small>Your password unlocks this browser’s wallet.</small></div></div></div></div>
      <section className="auth-card">
        {notice && <div className="toast success inline-toast"><Check size={15}/>{notice}</div>}
        {error && <div className="toast danger inline-toast">{error}</div>}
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
          <button className="back-link" onClick={() => setScreen("welcome")}>← Back</button><p className="eyebrow">CREATE WALLET</p><h2>Set a wallet password</h2><p className="form-copy">This password encrypts your recovery key on this device. It cannot be reset by LaikosX.</p>
          <label className="field-label">Password (12 characters minimum)<div className="password-wrap"><input type={showPassword ? "text" : "password"} value={password} onChange={(e) => props.setPassword(e.target.value)} autoComplete="new-password"/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>
          <label className="field-label">Confirm password<input type="password" value={confirmPassword} onChange={(e) => props.setConfirmPassword(e.target.value)} autoComplete="new-password"/></label>
          <button className="button button-dark full-button" onClick={startCreateWallet} disabled={busy}>Create wallet and show recovery phrase <ArrowUpRight size={16}/></button>
          <p className="security-footnote">Use a unique password. Anyone with your recovery phrase can take your funds.</p>
        </>}

        {screen === "backup" && pendingWallet && <>
          <button className="back-link" onClick={() => setScreen("create")}>← Back</button><p className="eyebrow">BACK UP YOUR WALLET</p><h2>Write down these words</h2><p className="form-copy">This recovery phrase is the only way to restore the wallet if you lose this device or password. Don’t share it or save it in a screenshot.</p>
          <div className="phrase-grid">{pendingWallet.mnemonic.phrase.split(" ").map((word, index) => <div className="phrase-word" key={`${word}-${index}`}><span>{index + 1}</span><b>{word}</b></div>)}</div>
          <label className="confirm-backup"><input type="checkbox" checked={backupConfirmed} onChange={(e) => setBackupConfirmed(e.target.checked)}/> I have written the phrase down and stored it somewhere private.</label>
          <button className="button button-dark full-button" onClick={finishCreateWallet} disabled={busy || !backupConfirmed}>{busy ? "Encrypting wallet…" : "I’ve saved my recovery phrase"}<Check size={16}/></button>
          <p className="security-footnote warning-text">Anyone with these words can control the wallet. LaikosX will never ask you to send them.</p>
        </>}

        {isImport && <>
          <button className="back-link" onClick={() => setScreen(hasWallet ? "unlock" : "welcome")}>← Back</button><p className="eyebrow">RESTORE WALLET</p><h2>Import recovery phrase</h2><p className="form-copy">Your phrase is processed in this browser and encrypted before it is saved.</p>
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
