/**
 * Rialo Intent Engine — Parser Unit Tests
 */

import { parseIntent, summarizeRule } from '../src/parser.js';
import { validateRule, checkCompleteness } from '../src/validator.js';
import { processIntent } from '../src/index.js';

// ──────────────────────────────────────────────────────────────
// Parser Tests
// ──────────────────────────────────────────────────────────────

describe('parseIntent', () => {
    test('parses the canonical example correctly', () => {
        const result = parseIntent('If BTC drops 10% in 24 hours, convert 50% of my BTC to USDC');

        expect(result.success).toBe(true);
        expect(result.rule.asset).toBe('BTC');
        expect(result.rule.trigger.type).toBe('percentage_drop');
        expect(result.rule.trigger.value).toBe(10);
        expect(result.rule.trigger.window_hours).toBe(24);
        expect(result.rule.action.type).toBe('swap');
        expect(result.rule.action.percentage).toBe(50);
        expect(result.rule.action.target_asset).toBe('USDC');
    });

    test('handles "Bitcoin" instead of "BTC"', () => {
        const result = parseIntent('When Bitcoin falls 15% within 12 hours, swap 30% to USDC');

        expect(result.rule.asset).toBe('BTC');
        expect(result.rule.trigger.value).toBe(15);
        expect(result.rule.trigger.window_hours).toBe(12);
        expect(result.rule.action.percentage).toBe(30);
    });

    test('handles "crashes" phrasing', () => {
        const result = parseIntent('If BTC crashes 20% in 48 hours, sell 75% of my holdings to USDC');

        expect(result.rule.trigger.value).toBe(20);
        expect(result.rule.trigger.window_hours).toBe(48);
        expect(result.rule.action.percentage).toBe(75);
    });

    test('handles days instead of hours', () => {
        const result = parseIntent('If BTC drops 5% in 2 days, convert 25% to USDC');

        expect(result.rule.trigger.window_hours).toBe(48); // 2 days = 48 hours
        expect(result.rule.trigger.value).toBe(5);
    });

    test('handles alternative percentage phrasing "10% drop"', () => {
        const result = parseIntent('If there is a 10% drop in BTC within 24 hours, swap 50% to USDC');

        expect(result.rule.trigger.value).toBe(10);
    });

    test('defaults missing target asset to USDC', () => {
        const result = parseIntent('If BTC drops 10% in 24 hours, swap 50%');

        expect(result.rule.action.target_asset).toBe('USDC');
        expect(result.warnings).toBeDefined();
    });

    test('defaults missing time window to 24h', () => {
        const result = parseIntent('If BTC drops 10%, convert 50% to USDC');

        expect(result.rule.trigger.window_hours).toBe(24);
        expect(result.warnings).toBeDefined();
    });

    test('rejects empty input', () => {
        const result = parseIntent('');
        expect(result.success).toBe(false);
    });

    test('rejects null input', () => {
        const result = parseIntent(null);
        expect(result.success).toBe(false);
    });

    test('rejects very short input', () => {
        const result = parseIntent('sell');
        expect(result.success).toBe(false);
    });
});

// ──────────────────────────────────────────────────────────────
// Validator Tests
// ──────────────────────────────────────────────────────────────

describe('validateRule', () => {
    const validRule = {
        asset: 'BTC',
        trigger: { type: 'percentage_drop', value: 10, window_hours: 24 },
        action: { type: 'swap', percentage: 50, target_asset: 'USDC' },
    };

    test('accepts a valid rule', () => {
        const result = validateRule(validRule);
        expect(result.valid).toBe(true);
        expect(result.errors).toHaveLength(0);
    });

    test('rejects unsupported asset', () => {
        const rule = { ...validRule, asset: 'ETH' };
        const result = validateRule(rule);
        expect(result.valid).toBe(false);
        expect(result.errors[0]).toContain('Unsupported asset');
    });

    test('rejects drop percentage > 100', () => {
        const rule = { ...validRule, trigger: { ...validRule.trigger, value: 150 } };
        const result = validateRule(rule);
        expect(result.valid).toBe(false);
    });

    test('rejects drop percentage < 1', () => {
        const rule = { ...validRule, trigger: { ...validRule.trigger, value: 0 } };
        const result = validateRule(rule);
        expect(result.valid).toBe(false);
    });

    test('rejects time window > 168 hours', () => {
        const rule = { ...validRule, trigger: { ...validRule.trigger, window_hours: 200 } };
        const result = validateRule(rule);
        expect(result.valid).toBe(false);
    });

    test('rejects swap percentage > 100', () => {
        const rule = { ...validRule, action: { ...validRule.action, percentage: 101 } };
        const result = validateRule(rule);
        expect(result.valid).toBe(false);
    });

    test('rejects null rule', () => {
        const result = validateRule(null);
        expect(result.valid).toBe(false);
    });
});

// ──────────────────────────────────────────────────────────────
// Full Pipeline Tests
// ──────────────────────────────────────────────────────────────

describe('processIntent (full pipeline)', () => {
    test('processes canonical intent end-to-end', () => {
        const result = processIntent('If BTC drops 10% in 24 hours, convert 50% of my BTC to USDC');

        expect(result.success).toBe(true);
        expect(result.rule).toBeDefined();
        expect(result.summary).toContain('BTC');
        expect(result.summary).toContain('10%');
        expect(result.summary).toContain('50%');
        expect(result.summary).toContain('USDC');
    });

    test('fails on incomplete intent', () => {
        const result = processIntent('If BTC drops, do something interesting with my portfolio');

        expect(result.success).toBe(false);
    });

    test('fails on out-of-range values', () => {
        const result = processIntent('If BTC drops 150% in 24 hours, convert 50% to USDC');

        expect(result.success).toBe(false);
    });
});

// ──────────────────────────────────────────────────────────────
// Summary Tests
// ──────────────────────────────────────────────────────────────

describe('summarizeRule', () => {
    test('generates readable summary', () => {
        const rule = {
            asset: 'BTC',
            trigger: { type: 'percentage_drop', value: 10, window_hours: 24 },
            action: { type: 'swap', percentage: 50, target_asset: 'USDC' },
        };

        const summary = summarizeRule(rule);
        expect(summary).toBe('IF BTC drops 10% within 24 hours THEN swap 50% to USDC');
    });
});
