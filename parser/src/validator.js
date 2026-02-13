/**
 * Rialo Intent Engine — Intent Validator
 * 
 * Validates parsed intent rules against MVP constraints:
 *   - Asset must be BTC
 *   - Percentages must be 1-100
 *   - Time window must be 1-168 hours
 *   - Target asset must be USDC
 */

const CONSTRAINTS = {
    supportedAssets: ['BTC'],
    supportedTargets: ['USDC'],
    percentage: { min: 1, max: 100 },
    windowHours: { min: 1, max: 168 }, // 1 hour to 7 days
};

/**
 * Validate a parsed intent rule
 * 
 * @param {object} rule - Parsed rule from the parser
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateRule(rule) {
    const errors = [];

    if (!rule) {
        return { valid: false, errors: ['Rule is null or undefined'] };
    }

    // ── Validate asset ──
    if (!rule.asset) {
        errors.push('Missing asset. Specify the cryptocurrency to monitor (e.g., BTC).');
    } else if (!CONSTRAINTS.supportedAssets.includes(rule.asset)) {
        errors.push(`Unsupported asset: "${rule.asset}". Supported: ${CONSTRAINTS.supportedAssets.join(', ')}`);
    }

    // ── Validate trigger ──
    if (!rule.trigger) {
        errors.push('Missing trigger configuration.');
    } else {
        if (rule.trigger.value === null || rule.trigger.value === undefined) {
            errors.push('Missing drop percentage. Specify how much the price should drop (e.g., "drops 10%").');
        } else if (rule.trigger.value < CONSTRAINTS.percentage.min || rule.trigger.value > CONSTRAINTS.percentage.max) {
            errors.push(`Drop percentage must be between ${CONSTRAINTS.percentage.min}% and ${CONSTRAINTS.percentage.max}%. Got: ${rule.trigger.value}%`);
        }

        if (rule.trigger.window_hours === null || rule.trigger.window_hours === undefined) {
            errors.push('Missing time window. Specify the monitoring period (e.g., "in 24 hours").');
        } else if (rule.trigger.window_hours < CONSTRAINTS.windowHours.min || rule.trigger.window_hours > CONSTRAINTS.windowHours.max) {
            errors.push(`Time window must be between ${CONSTRAINTS.windowHours.min} and ${CONSTRAINTS.windowHours.max} hours. Got: ${rule.trigger.window_hours} hours`);
        }
    }

    // ── Validate action ──
    if (!rule.action) {
        errors.push('Missing action configuration.');
    } else {
        if (rule.action.percentage === null || rule.action.percentage === undefined) {
            errors.push('Missing swap percentage. Specify how much to swap (e.g., "convert 50%").');
        } else if (rule.action.percentage < CONSTRAINTS.percentage.min || rule.action.percentage > CONSTRAINTS.percentage.max) {
            errors.push(`Swap percentage must be between ${CONSTRAINTS.percentage.min}% and ${CONSTRAINTS.percentage.max}%. Got: ${rule.action.percentage}%`);
        }

        if (!rule.action.target_asset) {
            errors.push('Missing target asset. Specify what to swap to (e.g., "to USDC").');
        } else if (!CONSTRAINTS.supportedTargets.includes(rule.action.target_asset)) {
            errors.push(`Unsupported target asset: "${rule.action.target_asset}". Supported: ${CONSTRAINTS.supportedTargets.join(', ')}`);
        }
    }

    return {
        valid: errors.length === 0,
        errors,
    };
}

/**
 * Check if all required fields are present (completeness check)
 * @param {object} rule - Parsed rule
 * @returns {{ complete: boolean, missing: string[] }}
 */
export function checkCompleteness(rule) {
    const missing = [];

    if (!rule?.asset) missing.push('asset');
    if (!rule?.trigger?.value) missing.push('drop percentage');
    if (!rule?.trigger?.window_hours) missing.push('time window');
    if (!rule?.action?.percentage) missing.push('swap percentage');
    if (!rule?.action?.target_asset) missing.push('target asset');

    return {
        complete: missing.length === 0,
        missing,
    };
}
