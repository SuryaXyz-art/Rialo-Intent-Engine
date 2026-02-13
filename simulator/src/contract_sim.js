/**
 * Rialo Intent Engine — Contract Logic Simulator
 * 
 * JavaScript mirror of the Rust smart contract logic.
 * Processes intents against simulated price feed events,
 * logging all state transitions for demonstration.
 */

export class ContractSimulator {
    constructor() {
        this.intents = new Map(); // userId → intent state
        this.executionLog = [];
    }

    /**
     * Create a new intent (mirrors create_intent on-chain)
     */
    createIntent(userId, rule, referencePrice, twoFaToken = '123456') {
        // 2FA check
        if (!twoFaToken || twoFaToken.length < 6) {
            throw new Error('2FA verification required');
        }

        // Prevent duplicate
        if (this.intents.has(userId)) {
            const existing = this.intents.get(userId);
            if (existing.active) {
                throw new Error('Intent already exists for this user');
            }
        }

        // Validate
        if (rule.trigger.value < 1 || rule.trigger.value > 100) {
            throw new Error('Invalid drop percentage');
        }
        if (rule.action.percentage < 1 || rule.action.percentage > 100) {
            throw new Error('Invalid swap percentage');
        }

        const intent = {
            userId,
            asset: rule.asset,
            referencePrice,
            referencePriceMicroUSD: Math.round(referencePrice * 1_000_000),
            dropPercentage: rule.trigger.value,
            dropBasisPoints: rule.trigger.value * 100,
            allocationPercentage: rule.action.percentage,
            allocationBasisPoints: rule.action.percentage * 100,
            windowHours: rule.trigger.window_hours,
            targetAsset: rule.action.target_asset,
            active: true,
            executed: false,
            createdAt: Date.now(),
            executedAt: null,
            executionPrice: null,
        };

        this.intents.set(userId, intent);
        this._log('CREATE', userId, `Intent created at ref price $${referencePrice}`);

        return intent;
    }

    /**
     * Cancel an intent (mirrors cancel_intent on-chain)
     */
    cancelIntent(userId) {
        const intent = this.intents.get(userId);
        if (!intent) throw new Error('No intent found');
        if (!intent.active) throw new Error('Intent not active');
        if (intent.executed) throw new Error('Intent already executed');

        intent.active = false;
        this._log('CANCEL', userId, 'Intent cancelled by user');
        return intent;
    }

    /**
     * Process a price update (mirrors on_price_update on-chain)
     * This is called automatically by the PriceEngine events
     */
    onPriceUpdate(newPrice, timestamp) {
        const results = [];

        for (const [userId, intent] of this.intents) {
            if (!intent.active || intent.executed) continue;

            // Check time window
            const windowMs = intent.windowHours * 60 * 60 * 1000;
            if (timestamp - intent.createdAt > windowMs) {
                intent.active = false;
                this._log('EXPIRE', userId, 'Time window expired, intent deactivated');
                results.push({ userId, action: 'expired' });
                continue;
            }

            // Evaluate condition
            const triggered = this.evaluateCondition(intent, newPrice);

            if (triggered) {
                this.executeAction(intent, newPrice, timestamp);
                results.push({ userId, action: 'executed', price: newPrice });
            } else {
                const drop = ((intent.referencePrice - newPrice) / intent.referencePrice) * 100;
                results.push({
                    userId,
                    action: 'monitoring',
                    currentDrop: Math.max(0, drop).toFixed(2) + '%',
                    threshold: intent.dropPercentage + '%',
                });
            }
        }

        return results;
    }

    /**
     * Evaluate trigger condition (mirrors evaluate_condition on-chain)
     */
    evaluateCondition(intent, newPrice) {
        if (newPrice >= intent.referencePrice) return false;

        const dropPercent = ((intent.referencePrice - newPrice) / intent.referencePrice) * 100;
        return dropPercent >= intent.dropPercentage;
    }

    /**
     * Execute swap action (mirrors execute_action on-chain)
     */
    executeAction(intent, executionPrice, timestamp) {
        // Prevent re-execution
        if (intent.executed) {
            throw new Error('SECURITY: Prevented re-execution of intent');
        }

        // Calculate swap
        const mockHoldings = 2.5; // BTC (for demo)
        const swapAmount = mockHoldings * (intent.allocationPercentage / 100);
        const usdcReceived = swapAmount * executionPrice;

        // Mark executed
        intent.executed = true;
        intent.active = false;
        intent.executedAt = timestamp;
        intent.executionPrice = executionPrice;

        this._log('EXECUTE', intent.userId,
            `Swapped ${swapAmount.toFixed(4)} BTC → $${usdcReceived.toFixed(2)} USDC at $${executionPrice}`);

        // Send notification
        this.notifyUser(intent, swapAmount, usdcReceived);

        return { swapAmount, usdcReceived, executionPrice };
    }

    /**
     * Send encrypted notification (mirrors notify_user on-chain)
     */
    notifyUser(intent, swapAmount, usdcReceived) {
        const notification = {
            type: 'ENCRYPTED_NOTIFICATION',
            to: intent.userId,
            message: `🛡️ Your hedge intent has executed. ${swapAmount.toFixed(4)} ${intent.asset} was swapped to $${usdcReceived.toFixed(2)} ${intent.targetAsset} at $${intent.executionPrice}.`,
            timestamp: new Date().toISOString(),
            encrypted: true,
        };

        this._log('NOTIFY', intent.userId, notification.message);
        return notification;
    }

    /**
     * Get current state of an intent
     */
    getIntent(userId) {
        return this.intents.get(userId) || null;
    }

    /**
     * Get execution log
     */
    getLog() {
        return [...this.executionLog];
    }

    _log(action, userId, message) {
        const entry = {
            timestamp: new Date().toISOString(),
            action,
            userId,
            message,
        };
        this.executionLog.push(entry);
    }
}
