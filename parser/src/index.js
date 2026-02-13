/**
 * Rialo Intent Engine — Parser Module Entry Point
 */

export { parseIntent, summarizeRule } from './parser.js';
export { validateRule, checkCompleteness } from './validator.js';

/**
 * Full pipeline: parse → validate → return result
 * 
 * @param {string} input - Natural language intent
 * @returns {{ success: boolean, rule?: object, summary?: string, errors?: string[], warnings?: string[] }}
 */
import { parseIntent, summarizeRule } from './parser.js';
import { validateRule, checkCompleteness } from './validator.js';

export function processIntent(input) {
    // Step 1: Parse natural language
    const parseResult = parseIntent(input);

    if (!parseResult.success) {
        return {
            success: false,
            errors: parseResult.errors,
        };
    }

    // Step 2: Check completeness
    const completeness = checkCompleteness(parseResult.rule);

    if (!completeness.complete) {
        return {
            success: false,
            rule: parseResult.rule,
            errors: [`Missing required fields: ${completeness.missing.join(', ')}`],
            warnings: parseResult.warnings,
        };
    }

    // Step 3: Validate constraints
    const validation = validateRule(parseResult.rule);

    if (!validation.valid) {
        return {
            success: false,
            rule: parseResult.rule,
            errors: validation.errors,
            warnings: parseResult.warnings,
        };
    }

    // Step 4: Generate summary
    const summary = summarizeRule(parseResult.rule);

    return {
        success: true,
        rule: parseResult.rule,
        summary,
        warnings: parseResult.warnings,
    };
}

// CLI mode — parse from command line argument
if (process.argv[1] && process.argv[1].endsWith('index.js') && process.argv[2]) {
    const input = process.argv.slice(2).join(' ');
    console.log('\n🧠 Rialo Intent Engine — AI Parser\n');
    console.log(`Input: "${input}"\n`);

    const result = processIntent(input);

    if (result.success) {
        console.log('✅ Parse successful!\n');
        console.log('Structured Rule:');
        console.log(JSON.stringify(result.rule, null, 2));
        console.log(`\nSummary: ${result.summary}`);
        if (result.warnings) {
            console.log('\n⚠️  Warnings:');
            result.warnings.forEach(w => console.log(`   - ${w}`));
        }
    } else {
        console.log('❌ Parse failed:\n');
        result.errors.forEach(e => console.log(`   - ${e}`));
        if (result.rule) {
            console.log('\nPartial rule:');
            console.log(JSON.stringify(result.rule, null, 2));
        }
    }
}
