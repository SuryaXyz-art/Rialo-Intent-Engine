/**
 * Rialo Intent Engine — AI Intent Parser
 * 
 * Converts natural language financial intents into structured JSON execution rules.
 * Uses deterministic NLP pattern matching optimized for the MVP scope:
 *   - Single asset: BTC
 *   - Single trigger: percentage drop within time window
 *   - Single action: swap to USDC
 * 
 * Designed to be swappable with an LLM-backed parser for future versions.
 */

// ── Regex Patterns ──────────────────────────────────────────

const PATTERNS = {
  // Asset detection
  asset: /\b(BTC|Bitcoin|btc|bitcoin)\b/i,
  
  // Percentage drop detection — captures the number
  dropPercentage: /(?:drops?|falls?|declines?|decreases?|loses?|dips?|tanks?|crashes?|plummets?|tumbles?)\s+(?:by\s+)?(\d+(?:\.\d+)?)\s*%/i,
  
  // Alternative: "10% drop/decline/decrease"
  dropPercentageAlt: /(\d+(?:\.\d+)?)\s*%\s*(?:drop|fall|decline|decrease|loss|dip|crash|plummet|tumble)/i,

  // Time window detection
  timeWindow: /(?:in|within|over|during)\s+(?:the\s+(?:next|last|past)\s+)?(\d+)\s*(hours?|hrs?|h|days?|d)/i,
  
  // Action: swap/convert/exchange percentage
  swapPercentage: /(?:swap|convert|exchange|sell|trade|move|transfer|hedge)\s+(\d+(?:\.\d+)?)\s*%/i,
  
  // Alternative: "50% of my BTC"
  swapPercentageAlt: /(\d+(?:\.\d+)?)\s*%\s*(?:of\s+)?(?:my\s+)?(?:BTC|Bitcoin|btc|bitcoin|holdings?|portfolio|position)/i,
  
  // Target asset
  targetAsset: /(?:to|into|for)\s+(USDC|usdc|USD\s*Coin)/i,
};

/**
 * Parse a natural language intent into a structured rule
 * 
 * @param {string} input - Natural language intent text
 * @returns {{ success: boolean, rule?: object, errors?: string[] }}
 * 
 * @example
 * parseIntent("If BTC drops 10% in 24 hours, convert 50% of my BTC to USDC")
 * // Returns:
 * // {
 * //   success: true,
 * //   rule: {
 * //     asset: "BTC",
 * //     trigger: { type: "percentage_drop", value: 10, window_hours: 24 },
 * //     action: { type: "swap", percentage: 50, target_asset: "USDC" }
 * //   }
 * // }
 */
export function parseIntent(input) {
  if (!input || typeof input !== 'string') {
    return {
      success: false,
      errors: ['Input must be a non-empty string'],
    };
  }

  const text = input.trim();
  if (text.length < 10) {
    return {
      success: false,
      errors: ['Intent text is too short. Please describe your intent in more detail.'],
    };
  }

  const extracted = {};
  const warnings = [];

  // ── Extract asset ──
  const assetMatch = text.match(PATTERNS.asset);
  if (assetMatch) {
    extracted.asset = 'BTC'; // Normalize to BTC
  }

  // ── Extract drop percentage ──
  let dropMatch = text.match(PATTERNS.dropPercentage);
  if (!dropMatch) {
    dropMatch = text.match(PATTERNS.dropPercentageAlt);
  }
  if (dropMatch) {
    extracted.dropPercentage = parseFloat(dropMatch[1]);
  }

  // ── Extract time window ──
  const timeMatch = text.match(PATTERNS.timeWindow);
  if (timeMatch) {
    let hours = parseInt(timeMatch[1], 10);
    const unit = timeMatch[2].toLowerCase();
    if (unit.startsWith('d')) {
      hours *= 24;
    }
    extracted.windowHours = hours;
  }

  // ── Extract swap percentage ──
  let swapMatch = text.match(PATTERNS.swapPercentage);
  if (!swapMatch) {
    swapMatch = text.match(PATTERNS.swapPercentageAlt);
  }
  if (swapMatch) {
    extracted.swapPercentage = parseFloat(swapMatch[1]);
  }

  // ── Extract target asset ──
  const targetMatch = text.match(PATTERNS.targetAsset);
  if (targetMatch) {
    extracted.targetAsset = 'USDC'; // Normalize
  }

  // ── Apply defaults for missing optional fields ──
  if (!extracted.asset) {
    // If the text mentions crypto/price context, default to BTC
    if (/\b(crypto|coin|price|market|hedge)\b/i.test(text)) {
      extracted.asset = 'BTC';
      warnings.push('Asset defaulted to BTC (only supported asset in MVP)');
    }
  }

  if (!extracted.targetAsset) {
    if (extracted.swapPercentage || /\b(swap|convert|sell|exchange|hedge)\b/i.test(text)) {
      extracted.targetAsset = 'USDC';
      warnings.push('Target asset defaulted to USDC (only supported target in MVP)');
    }
  }

  if (!extracted.windowHours && extracted.dropPercentage) {
    extracted.windowHours = 24; // Default to 24 hours
    warnings.push('Time window defaulted to 24 hours');
  }

  // ── Build structured rule ──
  const rule = {
    asset: extracted.asset || null,
    trigger: {
      type: 'percentage_drop',
      value: extracted.dropPercentage || null,
      window_hours: extracted.windowHours || null,
    },
    action: {
      type: 'swap',
      percentage: extracted.swapPercentage || null,
      target_asset: extracted.targetAsset || null,
    },
  };

  return {
    success: true,
    rule,
    warnings: warnings.length > 0 ? warnings : undefined,
    raw_input: text,
  };
}

/**
 * Get a human-readable summary of a parsed rule
 * @param {object} rule - Parsed rule object
 * @returns {string} Human-readable description
 */
export function summarizeRule(rule) {
  if (!rule) return 'No rule to summarize';

  const { asset, trigger, action } = rule;
  
  const parts = [];
  parts.push(`IF ${asset || '???'} drops ${trigger.value ?? '?'}%`);
  parts.push(`within ${trigger.window_hours ?? '?'} hours`);
  parts.push(`THEN swap ${action.percentage ?? '?'}% to ${action.target_asset || '???'}`);

  return parts.join(' ');
}
