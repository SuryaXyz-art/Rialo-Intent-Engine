import { useState, useEffect, useRef, useCallback } from 'react'
import './App.css'

// ══════════════════════════════════════════════════════════
// SVG ICON COMPONENTS
// ══════════════════════════════════════════════════════════

const Icons = {
  Brain: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2C9.5 2 7.5 4 7.5 6.5c0 .5.1 1 .2 1.4A4.5 4.5 0 0 0 4 12.5 4.5 4.5 0 0 0 7.5 17c.3 0 .6 0 .9-.1A3.5 3.5 0 0 0 12 20a3.5 3.5 0 0 0 3.6-3.1c.3.1.6.1.9.1a4.5 4.5 0 0 0 3.5-4.5 4.5 4.5 0 0 0-3.7-4.6c.1-.4.2-.9.2-1.4C16.5 4 14.5 2 12 2z" />
      <path d="M12 2v18" opacity="0.4" />
    </svg>
  ),
  Clipboard: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <line x1="9" y1="12" x2="15" y2="12" opacity="0.5" />
      <line x1="9" y1="16" x2="13" y2="16" opacity="0.5" />
    </svg>
  ),
  BarChart: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="12" width="4" height="9" rx="1" opacity="0.5" />
      <rect x="10" y="7" width="4" height="14" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" opacity="0.7" />
    </svg>
  ),
  Shield: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" opacity="0.6" />
    </svg>
  ),
  Zap: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Rocket: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
      <path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
    </svg>
  ),
  TrendDown: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 17 13.5 8.5 8.5 13.5 2 7" />
      <polyline points="16 17 22 17 22 11" />
    </svg>
  ),
  XCircle: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" opacity="0.3" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  Moon: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  ),
  Radio: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="2" fill="var(--accent-green)" />
      <path d="M16.24 7.76a6 6 0 0 1 0 8.49" opacity="0.5" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" opacity="0.3" />
      <path d="M7.76 16.24a6 6 0 0 1 0-8.49" opacity="0.5" />
      <path d="M4.93 19.07a10 10 0 0 1 0-14.14" opacity="0.3" />
    </svg>
  ),
  Lock: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  ),
  Pin: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none" opacity="0.7">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    </svg>
  ),
  Terminal: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="4 17 10 11 4 5" />
      <line x1="12" y1="19" x2="20" y2="19" opacity="0.5" />
    </svg>
  ),
  Mail: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
      <polyline points="22,6 12,13 2,6" />
    </svg>
  ),
  AlertTriangle: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M12 2L1 21h22L12 2zm0 4l7.5 13h-15L12 6z" opacity="0.8" />
      <rect x="11" y="10" width="2" height="4" />
      <rect x="11" y="16" width="2" height="2" />
    </svg>
  ),
  ShieldCheck: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  Executed: () => (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--accent-purple-light)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Wallet: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 12V8H6a2 2 0 0 1-2-2c0-1.1.9-2 2-2h12v4" />
      <path d="M4 6v12a2 2 0 0 0 2 2h14v-4" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4h-4z" />
    </svg>
  ),
  WalletFilled: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="none">
      <path d="M21 7H6a1 1 0 0 1 0-2h14a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1zm-1 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
    </svg>
  ),
  Copy: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  ),
  Disconnect: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
  ExternalLink: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  ),
  Coins: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="8" cy="8" r="6" opacity="0.5" />
      <path d="M18.09 10.37A6 6 0 1 1 10.34 18" />
      <line x1="7" y1="6" x2="7.01" y2="6" />
      <line x1="9" y1="10" x2="9.01" y2="10" />
    </svg>
  ),
  Faucet: () => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v6" />
      <path d="M5 8h14" />
      <path d="M5 8l1 10a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-10" />
      <path d="M10 14v2" opacity="0.5" />
      <path d="M14 13v3" opacity="0.5" />
    </svg>
  ),
  Droplet: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="none" opacity="0.8">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0L12 2.69z" />
    </svg>
  ),
  Check: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Clock: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" opacity="0.4" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
};

// ── Wallet icon assets (base64 tiny logos) ──
const WALLET_OPTIONS = [
  {
    id: 'phantom',
    name: 'Phantom',
    desc: 'SVM-compatible wallet',
    color: '#AB9FF2',
    icon: (
      <svg width="28" height="28" viewBox="0 0 128 128" fill="none">
        <rect width="128" height="128" rx="26" fill="#AB9FF2" />
        <path d="M110.584 64.914H99.142c0-24.554-19.901-44.455-44.456-44.455-24.072 0-43.667 19.147-44.41 43.038-.793 25.469 19.612 47.316 45.09 47.316h2.166c22.498 0 42.593-14.477 49.676-35.843a8.95 8.95 0 0 0 3.376-10.056zM39.823 67.914a5.499 5.499 0 1 1 0-11 5.499 5.499 0 0 1 0 11zm22 0a5.499 5.499 0 1 1 0-11 5.499 5.499 0 0 1 0 11z" fill="white" />
      </svg>
    ),
  },
  {
    id: 'backpack',
    name: 'Backpack',
    desc: 'Multi-chain wallet',
    color: '#E33E3F',
    icon: (
      <svg width="28" height="28" viewBox="0 0 128 128" fill="none">
        <rect width="128" height="128" rx="26" fill="#E33E3F" />
        <path d="M64 30a10 10 0 0 0-10 10v4H42a8 8 0 0 0-8 8v36a8 8 0 0 0 8 8h44a8 8 0 0 0 8-8V52a8 8 0 0 0-8-8H74v-4a10 10 0 0 0-10-10zm-4 14v-4a4 4 0 1 1 8 0v4h-8zM46 64h36v8a4 4 0 0 1-4 4H50a4 4 0 0 1-4-4v-8z" fill="white" />
      </svg>
    ),
  },
  {
    id: 'solflare',
    name: 'Solflare',
    desc: 'Solana ecosystem wallet',
    color: '#FC6321',
    icon: (
      <svg width="28" height="28" viewBox="0 0 128 128" fill="none">
        <rect width="128" height="128" rx="26" fill="#FC6321" />
        <path d="M64 28l30 52H34l30-52zm0 72a20 20 0 1 0 0-40 20 20 0 0 0 0 40z" fill="white" fillOpacity="0.9" />
      </svg>
    ),
  },
  {
    id: 'glow',
    name: 'Glow',
    desc: 'Lightweight SVM wallet',
    color: '#7B61FF',
    icon: (
      <svg width="28" height="28" viewBox="0 0 128 128" fill="none">
        <rect width="128" height="128" rx="26" fill="#7B61FF" />
        <circle cx="64" cy="64" r="24" fill="white" fillOpacity="0.9" />
        <circle cx="64" cy="64" r="36" stroke="white" strokeWidth="4" opacity="0.4" />
        <circle cx="64" cy="64" r="48" stroke="white" strokeWidth="2" opacity="0.2" />
      </svg>
    ),
  },
];

// ── Generate simulated wallet address ──
function generateWalletAddress() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789';
  let addr = '';
  for (let i = 0; i < 44; i++) {
    addr += chars[Math.floor(Math.random() * chars.length)];
  }
  return addr;
}

function shortenAddress(addr) {
  if (!addr) return '';
  return addr.slice(0, 4) + '...' + addr.slice(-4);
}

// ══════════════════════════════════════════════════════════
// ADVANCED AI INTENT PARSER
// ══════════════════════════════════════════════════════════

const SUPPORTED_ASSETS = {
  BTC: ['btc', 'bitcoin', 'btc/usd'],
  ETH: ['eth', 'ethereum', 'ether', 'eth/usd'],
  SOL: ['sol', 'solana', 'sol/usd'],
  AVAX: ['avax', 'avalanche'],
  LINK: ['link', 'chainlink'],
  DOT: ['dot', 'polkadot'],
  ADA: ['ada', 'cardano'],
  MATIC: ['matic', 'polygon'],
};

const TARGET_ASSETS = {
  USDC: ['usdc', 'usd coin', 'stablecoin', 'stable'],
  USDT: ['usdt', 'tether'],
  DAI: ['dai'],
  SOL: ['sol', 'solana'],
  ETH: ['eth', 'ethereum'],
  BTC: ['btc', 'bitcoin'],
};

function detectAsset(text) {
  const lower = text.toLowerCase();
  for (const [sym, aliases] of Object.entries(SUPPORTED_ASSETS)) {
    for (const a of aliases) {
      if (new RegExp(`\\b${a}\\b`, 'i').test(lower)) return sym;
    }
  }
  // Fallback: if text mentions crypto-related terms, default BTC
  if (/\b(crypto|coin|price|market|token|portfolio|holdings?)\b/i.test(lower)) return 'BTC';
  return null;
}

function detectTargetAsset(text, sourceAsset) {
  const lower = text.toLowerCase();
  for (const [sym, aliases] of Object.entries(TARGET_ASSETS)) {
    if (sym === sourceAsset) continue;
    for (const a of aliases) {
      if (new RegExp(`\\b${a}\\b`, 'i').test(lower)) return sym;
    }
  }
  // Smart default: if action implies hedging/selling, target stablecoins
  if (/\b(hedge|sell|protect|safeguard|cash\s*out|exit|de-?risk|stablecoin)\b/i.test(lower)) return 'USDC';
  if (/\b(swap|convert|exchange|trade|move|transfer)\b/i.test(lower)) return 'USDC';
  if (/\b(buy|purchase|acquire|accumulate|stack|load|get\s+more)\b/i.test(lower)) return sourceAsset === 'BTC' ? 'ETH' : 'BTC';
  return 'USDC';
}

function detectTrigger(text) {
  const lower = text.toLowerCase();

  // 1. Percentage drop
  let m = lower.match(/(?:drops?|falls?|declines?|decreases?|loses?|dips?|tanks?|crashes?|plummets?|tumbles?|goes?\s+down|moves?\s+down|slides?|sinks?)\s+(?:by\s+)?(?:more\s+than\s+)?(\d+(?:\.\d+)?)\s*%/i);
  if (!m) m = lower.match(/(\d+(?:\.\d+)?)\s*%\s*(?:drop|fall|decline|decrease|loss|dip|crash|down|lower|plunge)/i);
  if (m) return { type: 'percentage_drop', value: parseFloat(m[1]) };

  // 2. Percentage rise
  m = lower.match(/(?:rises?|gains?|increases?|goes?\s+up|moves?\s+up|jumps?|surges?|rallies?|pumps?|moons?|climbs?|spikes?)\s+(?:by\s+)?(?:more\s+than\s+)?(\d+(?:\.\d+)?)\s*%/i);
  if (!m) m = lower.match(/(\d+(?:\.\d+)?)\s*%\s*(?:rise|gain|increase|up|pump|surge|rally|spike|jump)/i);
  if (m) return { type: 'percentage_rise', value: parseFloat(m[1]) };

  // 3. Price below threshold ("goes below $50,000")
  m = lower.match(/(?:below|under|less\s+than|falls?\s+to|drops?\s+to|reaches?|hits?)\s+\$?([\d,]+(?:\.\d+)?)/i);
  if (m && /below|under|less|fall|drop/i.test(lower)) {
    return { type: 'price_below', value: parseFloat(m[1].replace(/,/g, '')) };
  }

  // 4. Price above threshold ("goes above $70,000")
  m = lower.match(/(?:above|over|more\s+than|exceeds?|rises?\s+to|reaches?|hits?|breaks?)\s+\$?([\d,]+(?:\.\d+)?)/i);
  if (m && /above|over|more|exceed|rise|break/i.test(lower)) {
    return { type: 'price_above', value: parseFloat(m[1].replace(/,/g, '')) };
  }

  // 5. Any standalone percentage — infer direction from context
  m = lower.match(/(\d+(?:\.\d+)?)\s*%/);
  if (m) {
    const val = parseFloat(m[1]);
    // If text sounds bearish, it's a drop
    if (/\b(hedge|protect|safeguard|sell|exit|de-?risk|loss|bear|crash|fear|worry|risk|down|short)\b/i.test(lower)) {
      return { type: 'percentage_drop', value: val };
    }
    // If text sounds bullish, it's a rise
    if (/\b(buy|long|bull|moon|profit|gain|accumulate|stack|up)\b/i.test(lower)) {
      return { type: 'percentage_rise', value: val };
    }
    return { type: 'percentage_drop', value: val };
  }

  // 6. Just a dollar amount — price below
  m = lower.match(/\$([\d,]+(?:\.\d+)?)/);
  if (m) {
    return { type: 'price_below', value: parseFloat(m[1].replace(/,/g, '')) };
  }

  return null;
}

function detectTimeWindow(text) {
  const m = text.match(/(?:in|within|over|during|next|for)\s+(?:the\s+)?(?:next\s+)?(?:last\s+)?(?:past\s+)?(\d+)\s*(hours?|hrs?|h|days?|d|minutes?|mins?|m|weeks?|w)/i);
  if (m) {
    let hours = parseInt(m[1], 10);
    const unit = m[2].toLowerCase();
    if (unit.startsWith('d')) hours *= 24;
    else if (unit.startsWith('w')) hours *= 168;
    else if (unit.startsWith('min') || unit === 'm') hours = Math.max(1, Math.round(hours / 60));
    return hours;
  }
  return null;
}

function detectActionPercentage(text, triggerMatch) {
  const lower = text.toLowerCase();

  // Look for percentages that are clearly action-related
  // Pattern: "swap/convert/sell X%"
  let m = lower.match(/(?:swap|convert|exchange|sell|trade|move|transfer|hedge|buy|purchase|stake|allocate|rebalance)\s+(\d+(?:\.\d+)?)\s*%/i);
  if (m) return parseFloat(m[1]);

  // Pattern: "X% of my holdings/BTC/portfolio"
  m = lower.match(/(\d+(?:\.\d+)?)\s*%\s*(?:of\s+)?(?:my\s+)?(?:all\s+)?(?:the\s+)?(?:\w+\s+)?(?:holdings?|portfolio|position|balance|coins?|tokens?|assets?|allocation)/i);
  if (m) return parseFloat(m[1]);

  // If there are exactly 2 percentages, the second is likely the action
  const allPcts = [...lower.matchAll(/(\d+(?:\.\d+)?)\s*%/g)];
  if (allPcts.length >= 2) {
    return parseFloat(allPcts[1][1]);
  }

  // Pattern: "all" or "everything" = 100%
  if (/\b(all|everything|entire|whole|full)\b/i.test(lower)) return 100;

  // Pattern: "half" = 50%
  if (/\bhalf\b/i.test(lower)) return 50;

  // Pattern: "quarter" = 25%
  if (/\bquarter\b/i.test(lower)) return 25;

  // Pattern: "third" = 33%
  if (/\bthird\b/i.test(lower)) return 33;

  // Smart default: if only 1 percentage in text, and we already captured it as trigger,
  // default action to 50%
  return null;
}

function detectActionType(text) {
  const lower = text.toLowerCase();
  if (/\b(swap|convert|exchange|trade)\b/i.test(lower)) return 'swap';
  if (/\b(sell|liquidate|cash\s*out|exit|dump)\b/i.test(lower)) return 'sell';
  if (/\b(buy|purchase|acquire|accumulate|stack|load|get\s+more|long)\b/i.test(lower)) return 'buy';
  if (/\b(transfer|send|move|withdraw)\b/i.test(lower)) return 'transfer';
  if (/\b(stake|delegate|lock|deposit|farm|yield)\b/i.test(lower)) return 'stake';
  if (/\b(hedge|protect|safeguard|de-?risk|insurance)\b/i.test(lower)) return 'swap';
  return 'swap';
}

function parseIntent(input) {
  if (!input || typeof input !== 'string' || input.trim().length < 5) {
    return { success: false, errors: ['Please describe your intent in more detail.'] };
  }
  const text = input.trim();

  // ── Detect all components ──
  const asset = detectAsset(text);
  const trigger = detectTrigger(text);
  const windowHours = detectTimeWindow(text);
  const actionPct = detectActionPercentage(text, trigger);
  const actionType = detectActionType(text);
  const targetAsset = detectTargetAsset(text, asset);

  // ── Build rule with smart defaults ──
  const rule = {
    asset: asset || 'BTC',
    trigger: {
      type: trigger?.type || 'percentage_drop',
      value: trigger?.value || 10,
      window_hours: windowHours || 24,
    },
    action: {
      type: actionType,
      percentage: actionPct || 50,
      target_asset: targetAsset || 'USDC',
    },
  };

  // Soft warnings (not errors — intent still processes)
  const warnings = [];
  if (!asset) warnings.push('No specific asset detected — defaulting to BTC.');
  if (!trigger) warnings.push('No specific trigger detected — defaulting to 10% drop.');
  if (!actionPct) warnings.push(`No action percentage detected — defaulting to 50%.`);
  if (!windowHours) warnings.push('No time window detected — defaulting to 24h.');

  // Hard validation
  const errors = [];
  if (rule.trigger.value <= 0) errors.push('Trigger value must be positive.');
  if (rule.trigger.type.includes('percentage') && rule.trigger.value > 100) errors.push('Percentage must be 1-100.');
  if (rule.action.percentage < 1 || rule.action.percentage > 100) errors.push('Action percentage must be 1-100.');

  if (errors.length > 0) return { success: false, rule, errors };

  // ── Generate human-readable summary ──
  const triggerText = rule.trigger.type === 'percentage_drop'
    ? `drops ${rule.trigger.value}%`
    : rule.trigger.type === 'percentage_rise'
      ? `rises ${rule.trigger.value}%`
      : rule.trigger.type === 'price_below'
        ? `falls below $${rule.trigger.value.toLocaleString()}`
        : `rises above $${rule.trigger.value.toLocaleString()}`;

  const actionText = rule.action.type === 'buy'
    ? `BUY ${rule.action.percentage}% in ${rule.action.target_asset}`
    : rule.action.type === 'sell'
      ? `SELL ${rule.action.percentage}% to ${rule.action.target_asset}`
      : rule.action.type === 'stake'
        ? `STAKE ${rule.action.percentage}%`
        : rule.action.type === 'transfer'
          ? `TRANSFER ${rule.action.percentage}% to ${rule.action.target_asset}`
          : `SWAP ${rule.action.percentage}% to ${rule.action.target_asset}`;

  const summary = `IF ${rule.asset} ${triggerText} within ${rule.trigger.window_hours}h → ${actionText}`;

  return { success: true, rule, summary, warnings };
}

// ── Build execution message from rule ──
function buildExecMessage(rule, price) {
  const pct = rule.action.percentage;
  const t = rule.action.type;
  const target = rule.action.target_asset;
  if (t === 'buy') return `Bought ${pct}% ${target} at $${price.toLocaleString()}`;
  if (t === 'sell') return `Sold ${pct}% ${rule.asset} at $${price.toLocaleString()}`;
  if (t === 'stake') return `Staked ${pct}% ${rule.asset} at $${price.toLocaleString()}`;
  if (t === 'transfer') return `Transferred ${pct}% ${rule.asset} → ${target} at $${price.toLocaleString()}`;
  return `Swapped ${pct}% ${rule.asset} → ${target} at $${price.toLocaleString()}`;
}

// ── Example Intents (diverse) ──
const EXAMPLES = [
  "If BTC drops 10% in 24 hours, swap 50% to USDC",
  "When ETH rises 20%, sell 30% for USDT",
  "Buy more SOL if it dips 15% within 12 hours",
  "Hedge 40% of my BTC if price falls below $55,000",
  "Stake all my ETH when it goes above $4,000",
  "If Bitcoin crashes 25% in 2 days, convert everything to stablecoins",
];

// ══════════════════════════════════════════════════════════
// APP COMPONENT
// ══════════════════════════════════════════════════════════

function App() {
  // ── Wallet State ──
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [walletName, setWalletName] = useState('');
  const [walletBalance, setWalletBalance] = useState({ sol: 0, btc: 0, usdc: 0 });
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [isConnecting, setIsConnecting] = useState(null);
  const [showWalletDropdown, setShowWalletDropdown] = useState(false);
  const [copied, setCopied] = useState(false);

  // ── Faucet State ──
  const [rialoBalance, setRialoBalance] = useState(0);
  const [faucetCooldown, setFaucetCooldown] = useState(0);
  const [faucetClaiming, setFaucetClaiming] = useState(false);
  const [faucetHistory, setFaucetHistory] = useState([]);
  const faucetTimerRef = useRef(null);

  // ── App State ──
  const [intentText, setIntentText] = useState('');
  const [parseResult, setParseResult] = useState(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isDeployed, setIsDeployed] = useState(false);
  const [intentStatus, setIntentStatus] = useState('idle');
  const [btcPrice, setBtcPrice] = useState(65000);
  const [refPrice, setRefPrice] = useState(65000);
  const [show2FA, setShow2FA] = useState(false);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [notification, setNotification] = useState(null);
  const [logs, setLogs] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [currentDrop, setCurrentDrop] = useState(0);

  const logsEndRef = useRef(null);
  const priceRef = useRef(65000);
  const intervalRef = useRef(null);
  const intentStatusRef = useRef('idle');
  const parseResultRef = useRef(null);
  const refPriceRef = useRef(65000);
  const executedRef = useRef(false);
  const walletDropdownRef = useRef(null);

  useEffect(() => { intentStatusRef.current = intentStatus; }, [intentStatus]);
  useEffect(() => { parseResultRef.current = parseResult; }, [parseResult]);
  useEffect(() => { refPriceRef.current = refPrice; }, [refPrice]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (walletDropdownRef.current && !walletDropdownRef.current.contains(e.target)) {
        setShowWalletDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const addLog = useCallback((action, message) => {
    setLogs(prev => [...prev, { time: new Date().toLocaleTimeString(), action, message }]);
  }, []);

  // ── Wallet Handlers ──
  const handleConnectWallet = async (walletOption) => {
    setIsConnecting(walletOption.id);
    // Simulate connection handshake (1.5s)
    await new Promise(r => setTimeout(r, 1500));
    const addr = generateWalletAddress();
    setWalletAddress(addr);
    setWalletName(walletOption.name);
    setWalletBalance({
      sol: parseFloat((Math.random() * 50 + 5).toFixed(4)),
      btc: parseFloat((Math.random() * 2 + 0.1).toFixed(6)),
      usdc: parseFloat((Math.random() * 10000 + 500).toFixed(2)),
    });
    setRialoBalance(0);
    setFaucetHistory([]);
    setWalletConnected(true);
    setIsConnecting(null);
    setShowWalletModal(false);
    addLog('WALLET', `Connected ${walletOption.name} wallet: ${shortenAddress(addr)}`);
  };

  const handleDisconnectWallet = () => {
    setWalletConnected(false);
    setWalletAddress('');
    setWalletName('');
    setWalletBalance({ sol: 0, btc: 0, usdc: 0 });
    setRialoBalance(0);
    setFaucetHistory([]);
    setFaucetCooldown(0);
    if (faucetTimerRef.current) clearInterval(faucetTimerRef.current);
    setShowWalletDropdown(false);
    addLog('WALLET', 'Wallet disconnected');
  };

  // ── Faucet Handler ──
  const handleClaimFaucet = async () => {
    if (faucetCooldown > 0 || faucetClaiming || !walletConnected) return;
    setFaucetClaiming(true);
    // Simulate blockchain transaction (2s)
    await new Promise(r => setTimeout(r, 2000));
    const amount = 100;
    setRialoBalance(prev => prev + amount);
    setFaucetClaiming(false);
    const txHash = generateWalletAddress().slice(0, 16);
    setFaucetHistory(prev => [
      { time: new Date().toLocaleTimeString(), amount, txHash },
      ...prev,
    ].slice(0, 5));
    addLog('FAUCET', `Claimed ${amount} $RIALO (tx: ${txHash}...)`);
    setNotification(`+${amount} $RIALO claimed successfully`);
    setTimeout(() => setNotification(null), 4000);

    // Start 30s cooldown
    setFaucetCooldown(30);
    faucetTimerRef.current = setInterval(() => {
      setFaucetCooldown(prev => {
        if (prev <= 1) {
          clearInterval(faucetTimerRef.current);
          faucetTimerRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  // ── Price Feed ──
  useEffect(() => {
    priceRef.current = 65000;
    intervalRef.current = setInterval(() => {
      const change = (Math.random() - 0.52) * 0.003 * priceRef.current;
      priceRef.current = Math.round((priceRef.current + change) * 100) / 100;
      const newPrice = priceRef.current;
      const rp = refPriceRef.current;

      setBtcPrice(newPrice);

      if (rp > 0) {
        const drop = Math.max(0, ((rp - newPrice) / rp) * 100);
        setCurrentDrop(drop);

        if (
          intentStatusRef.current === 'active' &&
          parseResultRef.current?.rule &&
          !executedRef.current
        ) {
          const rule = parseResultRef.current.rule;
          const trigType = rule.trigger.type;
          const threshold = rule.trigger.value;
          let triggered = false;

          if (trigType === 'percentage_drop' && drop >= threshold) triggered = true;
          if (trigType === 'percentage_rise') {
            const rise = Math.max(0, ((newPrice - rp) / rp) * 100);
            if (rise >= threshold) triggered = true;
          }
          if (trigType === 'price_below' && newPrice <= threshold) triggered = true;
          if (trigType === 'price_above' && newPrice >= threshold) triggered = true;

          if (triggered) {
            executedRef.current = true;
            setIntentStatus('executed');
            const execMsg = buildExecMessage(rule, newPrice);
            setLogs(prev => [
              ...prev,
              { time: new Date().toLocaleTimeString(), action: 'EXECUTE', message: `Trigger matched at $${newPrice.toLocaleString()} (${drop.toFixed(1)}% from ref)` },
              { time: new Date().toLocaleTimeString(), action: 'NOTIFY', message: execMsg },
            ]);
            setNotification(execMsg);
            setTimeout(() => setNotification(null), 5000);
          }
        }
      }
    }, 2000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // ── Handlers ──
  const handleParse = async () => {
    setIsParsing(true);
    await new Promise(r => setTimeout(r, 800));
    const result = parseIntent(intentText);
    setParseResult(result);
    setIsParsing(false);
    if (result.success) {
      addLog('PARSE', `Intent parsed: ${result.summary}`);
    }
  };

  const handleDeploy = () => {
    if (!walletConnected) {
      setShowWalletModal(true);
      return;
    }
    setShow2FA(true);
    setTwoFaCode('');
  };

  const handleConfirm2FA = () => {
    if (twoFaCode.length < 6) return;
    setShow2FA(false);
    setIsDeployed(true);
    setIntentStatus('active');
    executedRef.current = false;
    const currentPrice = priceRef.current;
    setRefPrice(currentPrice);
    refPriceRef.current = currentPrice;
    setCurrentDrop(0);
    addLog('CREATE', `Intent deployed at ref price $${currentPrice.toLocaleString()} (wallet: ${shortenAddress(walletAddress)})`);
    addLog('SUBSCRIBE', 'Subscribed to Rialo native BTC/USD pricing feed');
  };

  const handleCancel = () => {
    setIntentStatus('cancelled');
    addLog('CANCEL', 'Intent cancelled by user');
  };

  const handleSimulateDrop = async () => {
    if (!parseResult?.rule || intentStatus !== 'active') return;
    setIsSimulating(true);
    const rule = parseResult.rule;
    const dropPct = rule.trigger.type === 'percentage_drop' ? rule.trigger.value + 1 : 12;
    addLog('PRICE', `Simulating ${dropPct}% price movement...`);

    const target = priceRef.current * (1 - dropPct / 100);
    const step = (priceRef.current - target) / 12;
    for (let i = 0; i < 12; i++) {
      priceRef.current = Math.round((priceRef.current - step) * 100) / 100;
      const newPrice = priceRef.current;
      const rp = refPriceRef.current;
      setBtcPrice(newPrice);
      if (rp > 0) {
        const drop = Math.max(0, ((rp - newPrice) / rp) * 100);
        setCurrentDrop(drop);

        if (
          intentStatusRef.current === 'active' &&
          parseResultRef.current?.rule &&
          !executedRef.current
        ) {
          const r = parseResultRef.current.rule;
          const trigType = r.trigger.type;
          const threshold = r.trigger.value;
          let triggered = false;

          if (trigType === 'percentage_drop' && drop >= threshold) triggered = true;
          if (trigType === 'percentage_rise') {
            const rise = Math.max(0, ((newPrice - rp) / rp) * 100);
            if (rise >= threshold) triggered = true;
          }
          if (trigType === 'price_below' && newPrice <= threshold) triggered = true;
          if (trigType === 'price_above' && newPrice >= threshold) triggered = true;

          if (triggered) {
            executedRef.current = true;
            setIntentStatus('executed');
            const execMsg = buildExecMessage(r, newPrice);
            setLogs(prev => [
              ...prev,
              { time: new Date().toLocaleTimeString(), action: 'EXECUTE', message: `Trigger matched at $${newPrice.toLocaleString()} (${drop.toFixed(1)}% from ref)` },
              { time: new Date().toLocaleTimeString(), action: 'NOTIFY', message: execMsg },
            ]);
            setNotification(execMsg);
            setTimeout(() => setNotification(null), 5000);
          }
        }
      }
      await new Promise(r => setTimeout(r, 400));
    }
    setIsSimulating(false);
  };

  const handleReset = () => {
    setIntentText('');
    setParseResult(null);
    setIsDeployed(false);
    setIntentStatus('idle');
    executedRef.current = false;
    priceRef.current = 65000;
    setBtcPrice(65000);
    setRefPrice(65000);
    refPriceRef.current = 65000;
    setCurrentDrop(0);
    setLogs([]);
  };

  const dropThreshold = parseResult?.rule?.trigger?.value || 0;

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">R</div>
          <div>
            <div className="header-title">Rialo Intent Engine</div>
            <div className="header-subtitle">AI-Powered Intent Execution Protocol</div>
          </div>
        </div>
        <div className="header-right">
          <div className="header-status">
            <span className="header-status-dot"></span>
            Rialo Stream
          </div>

          {/* ── Wallet Button ── */}
          {!walletConnected ? (
            <button
              className="btn btn-wallet-connect"
              onClick={() => setShowWalletModal(true)}
            >
              <Icons.Wallet /> Connect Wallet
            </button>
          ) : (
            <div className="wallet-connected-wrapper" ref={walletDropdownRef}>
              <button
                className="btn btn-wallet-connected"
                onClick={() => setShowWalletDropdown(!showWalletDropdown)}
              >
                <span className="wallet-dot-online"></span>
                <span className="wallet-addr-text">{shortenAddress(walletAddress)}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {/* ── Wallet Dropdown ── */}
              {showWalletDropdown && (
                <div className="wallet-dropdown">
                  <div className="wallet-dropdown-header">
                    <div className="wallet-dropdown-name">{walletName}</div>
                    <div className="wallet-dropdown-addr">{walletAddress}</div>
                  </div>
                  <div className="wallet-dropdown-balances">
                    <div className="wallet-balance-row">
                      <span className="wallet-balance-label">SOL</span>
                      <span className="wallet-balance-value">{walletBalance.sol.toFixed(4)}</span>
                    </div>
                    <div className="wallet-balance-row">
                      <span className="wallet-balance-label">BTC</span>
                      <span className="wallet-balance-value">{walletBalance.btc.toFixed(6)}</span>
                    </div>
                    <div className="wallet-balance-row">
                      <span className="wallet-balance-label">USDC</span>
                      <span className="wallet-balance-value">${walletBalance.usdc.toLocaleString()}</span>
                    </div>
                    <div className="wallet-balance-row">
                      <span className="wallet-balance-label rialo">$RIALO</span>
                      <span className="wallet-balance-value rialo-val">{rialoBalance.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="wallet-dropdown-actions">
                    <button className="wallet-action-btn" onClick={handleCopyAddress}>
                      <Icons.Copy /> {copied ? 'Copied' : 'Copy Address'}
                    </button>
                    <button className="wallet-action-btn" onClick={() => { setShowWalletDropdown(false); }}>
                      <Icons.ExternalLink /> View on Explorer
                    </button>
                    <button className="wallet-action-btn disconnect" onClick={handleDisconnectWallet}>
                      <Icons.Disconnect /> Disconnect
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ── Main Grid ── */}
      <main className="main-content">

        {/* ── Wallet Overview Card (when connected) ── */}
        {walletConnected && (
          <section className="section wallet-overview-section">
            <div className="section-header">
              <span className="section-icon"><Icons.Coins /></span>
              <h2 className="section-title">Wallet Portfolio</h2>
            </div>
            <div className="glass-card section-card">
              <div className="wallet-portfolio-grid">
                <div className="wallet-asset-card">
                  <div className="wallet-asset-name">SOL</div>
                  <div className="wallet-asset-amount">{walletBalance.sol.toFixed(4)}</div>
                  <div className="wallet-asset-usd">${(walletBalance.sol * 172.50).toFixed(2)}</div>
                </div>
                <div className="wallet-asset-card highlight">
                  <div className="wallet-asset-name">BTC</div>
                  <div className="wallet-asset-amount">{walletBalance.btc.toFixed(6)}</div>
                  <div className="wallet-asset-usd">${(walletBalance.btc * btcPrice).toFixed(2)}</div>
                </div>
                <div className="wallet-asset-card">
                  <div className="wallet-asset-name">USDC</div>
                  <div className="wallet-asset-amount">{walletBalance.usdc.toFixed(2)}</div>
                  <div className="wallet-asset-usd">${walletBalance.usdc.toFixed(2)}</div>
                </div>
                <div className={`wallet-asset-card rialo-card ${rialoBalance > 0 ? 'has-balance' : ''}`}>
                  <div className="wallet-asset-name rialo-name">$RIALO</div>
                  <div className="wallet-asset-amount">{rialoBalance.toLocaleString()}</div>
                  <div className="wallet-asset-usd">Platform Token</div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ── $RIALO Faucet ── */}
        {walletConnected && (
          <section className="section faucet-section">
            <div className="section-header">
              <span className="section-icon"><Icons.Faucet /></span>
              <h2 className="section-title">$RIALO Faucet</h2>
              <span className="faucet-network-badge">Testnet</span>
            </div>
            <div className="glass-card section-card faucet-card">
              <div className="faucet-main">
                <div className="faucet-info">
                  <div className="faucet-token-display">
                    <div className="faucet-token-icon">
                      <svg width="32" height="32" viewBox="0 0 64 64" fill="none">
                        <circle cx="32" cy="32" r="30" fill="url(#rialoGrad)" stroke="rgba(139,92,246,0.3)" strokeWidth="2" />
                        <text x="32" y="38" textAnchor="middle" fill="white" fontWeight="800" fontSize="22" fontFamily="sans-serif">R</text>
                        <defs>
                          <linearGradient id="rialoGrad" x1="0" y1="0" x2="64" y2="64">
                            <stop offset="0%" stopColor="#8B5CF6" />
                            <stop offset="100%" stopColor="#3B82F6" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                    <div>
                      <div className="faucet-token-name">$RIALO</div>
                      <div className="faucet-token-desc">Platform gas token for deploying intents</div>
                    </div>
                  </div>
                  <div className="faucet-balance-display">
                    <div className="faucet-balance-label">Your Balance</div>
                    <div className="faucet-balance-amount">{rialoBalance.toLocaleString()} <span>RIALO</span></div>
                  </div>
                  <div className="faucet-drip-info">
                    <div className="faucet-drip-row">
                      <span>Drip amount</span>
                      <span className="faucet-drip-value">100 RIALO</span>
                    </div>
                    <div className="faucet-drip-row">
                      <span>Cooldown</span>
                      <span className="faucet-drip-value">30 seconds</span>
                    </div>
                    <div className="faucet-drip-row">
                      <span>Network</span>
                      <span className="faucet-drip-value">Rialo Testnet</span>
                    </div>
                  </div>
                </div>

                <div className="faucet-action">
                  <button
                    className={`btn faucet-claim-btn ${faucetCooldown > 0 ? 'cooldown' : ''}`}
                    onClick={handleClaimFaucet}
                    disabled={faucetCooldown > 0 || faucetClaiming}
                  >
                    {faucetClaiming ? (
                      <><span className="loading-spinner"></span> Claiming...</>
                    ) : faucetCooldown > 0 ? (
                      <><Icons.Clock /> {faucetCooldown}s cooldown</>
                    ) : (
                      <><Icons.Droplet /> Claim 100 $RIALO</>
                    )}
                  </button>
                  {faucetCooldown > 0 && (
                    <div className="faucet-cooldown-bar">
                      <div
                        className="faucet-cooldown-fill"
                        style={{ width: `${((30 - faucetCooldown) / 30) * 100}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Faucet Transaction History */}
              {faucetHistory.length > 0 && (
                <div className="faucet-history">
                  <div className="faucet-history-title">Recent Claims</div>
                  {faucetHistory.map((tx, i) => (
                    <div key={i} className="faucet-tx-row">
                      <div className="faucet-tx-left">
                        <Icons.Check />
                        <span className="faucet-tx-amount">+{tx.amount} RIALO</span>
                      </div>
                      <div className="faucet-tx-right">
                        <span className="faucet-tx-hash">{tx.txHash}...</span>
                        <span className="faucet-tx-time">{tx.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Intent Input ── */}
        <section className="section">
          <div className="section-header">
            <span className="section-icon"><Icons.Brain /></span>
            <h2 className="section-title">Describe Your Intent</h2>
          </div>
          <div className="glass-card section-card">
            <textarea
              id="intent-input"
              className="intent-textarea"
              placeholder="e.g., If BTC drops 10% in 24 hours, convert 50% of my BTC to USDC..."
              value={intentText}
              onChange={e => setIntentText(e.target.value)}
              disabled={isDeployed}
            />
            <div className="intent-examples">
              {EXAMPLES.map((ex, i) => (
                <button
                  key={i}
                  className="intent-example-chip"
                  onClick={() => setIntentText(ex)}
                  disabled={isDeployed}
                >
                  {ex.length > 40 ? ex.slice(0, 40) + '...' : ex}
                </button>
              ))}
            </div>
            <div className="intent-actions">
              <button
                id="parse-btn"
                className="btn btn-primary"
                onClick={handleParse}
                disabled={!intentText.trim() || isParsing || isDeployed}
              >
                {isParsing
                  ? <><span className="loading-spinner"></span> Parsing...</>
                  : <><Icons.Zap /> Parse Intent</>
                }
              </button>
              {parseResult?.success && !isDeployed && (
                <button id="deploy-btn" className="btn btn-success" onClick={handleDeploy}>
                  <Icons.Rocket /> {walletConnected ? 'Deploy to Rialo' : 'Connect & Deploy'}
                </button>
              )}
              {isDeployed && intentStatus === 'idle' && (
                <button className="btn btn-secondary" onClick={handleReset}>Reset</button>
              )}
            </div>
          </div>
        </section>

        {/* ── Rule Preview ── */}
        <section className="section">
          <div className="section-header">
            <span className="section-icon"><Icons.Clipboard /></span>
            <h2 className="section-title">Execution Rule Preview</h2>
          </div>
          <div className="glass-card section-card">
            {!parseResult ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '20px 0' }}>
                Parse an intent to see the structured rule
              </div>
            ) : parseResult.success ? (
              <div className="rule-preview">
                <div className="rule-summary"><Icons.Pin /> {parseResult.summary}</div>
                {parseResult.warnings?.length > 0 && (
                  <div className="rule-warnings">
                    {parseResult.warnings.map((w, i) => (
                      <div key={i} className="rule-warning-item">{w}</div>
                    ))}
                  </div>
                )}
                <div style={{ marginTop: '16px' }}>
                  <div className="rule-item">
                    <span className="rule-label">Asset</span>
                    <span className="rule-value">{parseResult.rule.asset}</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-label">Trigger</span>
                    <span className="rule-value">
                      {parseResult.rule.trigger.type === 'percentage_drop' && `${parseResult.rule.trigger.value}% drop`}
                      {parseResult.rule.trigger.type === 'percentage_rise' && `${parseResult.rule.trigger.value}% rise`}
                      {parseResult.rule.trigger.type === 'price_below' && `Below $${parseResult.rule.trigger.value.toLocaleString()}`}
                      {parseResult.rule.trigger.type === 'price_above' && `Above $${parseResult.rule.trigger.value.toLocaleString()}`}
                    </span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-label">Window</span>
                    <span className="rule-value">{parseResult.rule.trigger.window_hours}h</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-label">Action</span>
                    <span className="rule-value" style={{ textTransform: 'capitalize' }}>{parseResult.rule.action.type} {parseResult.rule.action.percentage}%</span>
                  </div>
                  <div className="rule-item">
                    <span className="rule-label">Target</span>
                    <span className="rule-value">{parseResult.rule.action.target_asset}</span>
                  </div>
                  {walletConnected && (
                    <div className="rule-item">
                      <span className="rule-label">Wallet</span>
                      <span className="rule-value" style={{ fontSize: '0.78rem' }}>{shortenAddress(walletAddress)}</span>
                    </div>
                  )}
                </div>
                <div className="rule-json">{JSON.stringify(parseResult.rule, null, 2)}</div>
              </div>
            ) : (
              <div className="error-list">
                {parseResult.errors.map((err, i) => (
                  <div key={i} className="error-item"><Icons.AlertTriangle /> {err}</div>
                ))}
                {parseResult.rule && (
                  <div className="rule-json" style={{ marginTop: '12px' }}>
                    {JSON.stringify(parseResult.rule, null, 2)}
                  </div>
                )}
              </div>
            )}
          </div>
        </section>

        {/* ── Dashboard ── */}
        <section className="section">
          <div className="section-header">
            <span className="section-icon"><Icons.BarChart /></span>
            <h2 className="section-title">Live Dashboard</h2>
          </div>
          <div className="glass-card section-card">
            <div className="dashboard-grid">
              <div className="dash-metric">
                <div className="dash-metric-label">BTC Price</div>
                <div className="dash-metric-value price">${btcPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
              </div>
              <div className="dash-metric">
                <div className="dash-metric-label">Current Drop</div>
                <div className="dash-metric-value drop">
                  {currentDrop > 0 ? `${currentDrop.toFixed(2)}%` : '--'}
                </div>
              </div>
              <div className="dash-metric">
                <div className="dash-metric-label">Ref. Price</div>
                <div className="dash-metric-value">${refPrice.toLocaleString()}</div>
              </div>
              <div className="dash-metric">
                <div className="dash-metric-label">Threshold</div>
                <div className="dash-metric-value threshold">
                  {dropThreshold > 0 ? `${dropThreshold}%` : '--'}
                </div>
              </div>
            </div>

            {isDeployed && dropThreshold > 0 && (
              <div className="price-bar-container">
                <div className="price-bar-label">
                  <span>0%</span>
                  <span>Drop Progress</span>
                  <span>{dropThreshold}%</span>
                </div>
                <div className="price-bar">
                  <div
                    className="price-bar-fill"
                    style={{
                      width: `${Math.min(100, (currentDrop / dropThreshold) * 100)}%`,
                      background: currentDrop >= dropThreshold
                        ? 'var(--accent-red)'
                        : currentDrop >= dropThreshold * 0.7
                          ? 'var(--accent-amber)'
                          : 'var(--accent-green)',
                    }}
                  />
                </div>
              </div>
            )}

            {intentStatus === 'active' && (
              <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
                <button
                  id="simulate-btn"
                  className="btn btn-secondary"
                  onClick={handleSimulateDrop}
                  disabled={isSimulating}
                  style={{ flex: 1 }}
                >
                  {isSimulating
                    ? <><span className="loading-spinner"></span> Simulating...</>
                    : <><Icons.TrendDown /> Simulate Drop</>
                  }
                </button>
                <button
                  id="cancel-btn"
                  className="btn btn-danger"
                  onClick={handleCancel}
                  style={{ flex: 1 }}
                >
                  Cancel Intent
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ── Status ── */}
        <section className="section">
          <div className="section-header">
            <span className="section-icon"><Icons.Shield /></span>
            <h2 className="section-title">Intent Status</h2>
          </div>
          <div className="glass-card section-card">
            {intentStatus === 'idle' && (
              <div className="status-display inactive">
                <div className="status-icon"><Icons.Moon /></div>
                <div className="status-text">No Active Intent</div>
                <div className="status-detail">
                  {walletConnected
                    ? 'Parse and deploy an intent to begin monitoring'
                    : 'Connect your wallet, then parse and deploy an intent'
                  }
                </div>
              </div>
            )}
            {intentStatus === 'active' && (
              <div className="status-display active">
                <div className="status-icon"><Icons.Radio /></div>
                <div className="status-text" style={{ color: 'var(--accent-green)' }}>Active — Monitoring</div>
                <div className="status-detail">
                  Watching for {dropThreshold}% drop in BTC price
                </div>
                <div className="badge badge-active" style={{ marginTop: '12px' }}>
                  <span className="pulse-dot"></span> LIVE
                </div>
              </div>
            )}
            {intentStatus === 'executed' && (
              <div className="status-display executed">
                <div className="status-icon"><Icons.Executed /></div>
                <div className="status-text" style={{ color: 'var(--accent-purple-light)' }}>Executed</div>
                <div className="status-detail">
                  Swap completed at ${btcPrice.toLocaleString()}
                </div>
                <div className="badge badge-executed" style={{ marginTop: '12px' }}>EXECUTED</div>
                <button className="btn btn-secondary" onClick={handleReset} style={{ marginTop: '16px', width: '100%' }}>
                  Create New Intent
                </button>
              </div>
            )}
            {intentStatus === 'cancelled' && (
              <div className="status-display inactive">
                <div className="status-icon"><Icons.XCircle /></div>
                <div className="status-text">Cancelled</div>
                <div className="status-detail">Intent was cancelled by user</div>
                <button className="btn btn-secondary" onClick={handleReset} style={{ marginTop: '16px', width: '100%' }}>
                  Create New Intent
                </button>
              </div>
            )}
          </div>
        </section>

        {/* ── Execution Log ── */}
        {logs.length > 0 && (
          <section className="section log-container">
            <div className="section-header">
              <span className="section-icon"><Icons.Terminal /></span>
              <h2 className="section-title">Execution Log</h2>
            </div>
            <div className="glass-card section-card">
              <div className="log-entries">
                {logs.map((entry, i) => (
                  <div key={i} className="log-entry">
                    <span className="log-time">{entry.time}</span>
                    <span className={`log-action ${entry.action}`}>[{entry.action}]</span>
                    <span className="log-message">{entry.message}</span>
                  </div>
                ))}
                <div ref={logsEndRef} />
              </div>
            </div>
          </section>
        )}
      </main>

      {/* ── Wallet Connect Modal ── */}
      {showWalletModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowWalletModal(false)}>
          <div className="modal-content wallet-modal">
            <div className="modal-title"><Icons.Wallet /> Connect Wallet</div>
            <div className="modal-desc">
              Select a wallet to connect to the Rialo Intent Engine. Your wallet will be used to sign and deploy intents on-chain.
            </div>
            <div className="wallet-options">
              {WALLET_OPTIONS.map((w) => (
                <button
                  key={w.id}
                  className={`wallet-option ${isConnecting === w.id ? 'connecting' : ''}`}
                  onClick={() => handleConnectWallet(w)}
                  disabled={isConnecting !== null}
                >
                  <div className="wallet-option-icon">{w.icon}</div>
                  <div className="wallet-option-info">
                    <div className="wallet-option-name">{w.name}</div>
                    <div className="wallet-option-desc">{w.desc}</div>
                  </div>
                  {isConnecting === w.id && (
                    <span className="loading-spinner wallet-spinner"></span>
                  )}
                </button>
              ))}
            </div>
            <div className="wallet-modal-footer">
              By connecting, you agree to the Rialo Terms of Service
            </div>
          </div>
        </div>
      )}

      {/* ── 2FA Modal ── */}
      {show2FA && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShow2FA(false)}>
          <div className="modal-content">
            <div className="modal-title"><Icons.Lock /> 2FA Confirmation</div>
            <div className="modal-desc">
              Enter your 6-digit verification code to deploy the intent to the Rialo blockchain.
              This ensures only you can activate financial automation.
            </div>
            {walletConnected && (
              <div className="twofa-wallet-info">
                <Icons.WalletFilled />
                <span>Signing with {walletName} ({shortenAddress(walletAddress)})</span>
              </div>
            )}
            <input
              id="twofa-input"
              className="input-field twofa-input"
              type="text"
              maxLength={6}
              placeholder="000000"
              value={twoFaCode}
              onChange={e => setTwoFaCode(e.target.value.replace(/\D/g, ''))}
              autoFocus
            />
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShow2FA(false)}>Cancel</button>
              <button
                id="confirm-2fa-btn"
                className="btn btn-primary"
                onClick={handleConfirm2FA}
                disabled={twoFaCode.length < 6}
              >
                <Icons.ShieldCheck /> Confirm & Deploy
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Notification Toast ── */}
      {notification && (
        <div className="notification-toast" id="notification-toast">
          <Icons.Mail /> {notification}
        </div>
      )}
    </div>
  );
}

export default App
