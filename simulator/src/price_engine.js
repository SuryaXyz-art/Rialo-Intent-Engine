/**
 * Rialo Intent Engine — Price Simulation Engine
 * 
 * Simulates BTC price movements using an event-driven architecture
 * that mirrors Rialo's native pricing feed behavior.
 * 
 * Uses EventEmitter pattern — when price changes, all subscribers
 * are automatically notified (just like Rialo's on-chain event system).
 */

import { EventEmitter } from 'events';

export class PriceEngine extends EventEmitter {
    constructor(initialPrice = 65_000.00) {
        super();
        this.currentPrice = initialPrice;
        this.priceHistory = [{ price: initialPrice, timestamp: Date.now() }];
        this.isRunning = false;
        this.intervalId = null;
        this.volatility = 0.002; // 0.2% per tick (default)
    }

    /**
     * Get the current price in micro-USD (6 decimal places)
     * Matches the on-chain contract's price format
     */
    getCurrentPriceMicroUSD() {
        return Math.round(this.currentPrice * 1_000_000);
    }

    /**
     * Get the 24-hour price history
     */
    get24hHistory() {
        const cutoff = Date.now() - 24 * 60 * 60 * 1000;
        return this.priceHistory.filter(p => p.timestamp >= cutoff);
    }

    /**
     * Start automatic price simulation
     * Emits 'price_update' events (mirrors Rialo's on_price_update)
     * 
     * @param {number} intervalMs - Milliseconds between price ticks
     */
    start(intervalMs = 2000) {
        if (this.isRunning) return;

        this.isRunning = true;
        this.intervalId = setInterval(() => {
            this._tick();
        }, intervalMs);

        this.emit('engine_started', { price: this.currentPrice });
    }

    /**
     * Stop the price simulation
     */
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
        this.isRunning = false;
        this.emit('engine_stopped', { price: this.currentPrice });
    }

    /**
     * Simulate a specific percentage drop over a number of ticks
     * Useful for testing intent execution
     * 
     * @param {number} dropPercent - Target drop percentage (e.g., 10 for 10%)
     * @param {number} ticks - Number of price ticks to spread the drop over
     * @param {number} intervalMs - Milliseconds between ticks
     */
    async simulateDrop(dropPercent, ticks = 10, intervalMs = 500) {
        const targetPrice = this.currentPrice * (1 - dropPercent / 100);
        const priceStep = (this.currentPrice - targetPrice) / ticks;

        for (let i = 0; i < ticks; i++) {
            this.currentPrice -= priceStep;
            this.currentPrice = Math.round(this.currentPrice * 100) / 100;

            const update = {
                price: this.currentPrice,
                priceMicroUSD: this.getCurrentPriceMicroUSD(),
                timestamp: Date.now(),
                tick: i + 1,
                totalTicks: ticks,
            };

            this.priceHistory.push({ price: this.currentPrice, timestamp: update.timestamp });

            // Emit price update event (mirrors Rialo's event-driven trigger)
            this.emit('price_update', update);

            if (i < ticks - 1) {
                await sleep(intervalMs);
            }
        }

        return { finalPrice: this.currentPrice, targetPrice };
    }

    /**
     * Simulate a price recovery (optional, for demo purposes)
     */
    async simulateRecovery(recoverPercent, ticks = 5, intervalMs = 500) {
        const targetPrice = this.currentPrice * (1 + recoverPercent / 100);
        const priceStep = (targetPrice - this.currentPrice) / ticks;

        for (let i = 0; i < ticks; i++) {
            this.currentPrice += priceStep;
            this.currentPrice = Math.round(this.currentPrice * 100) / 100;

            this.priceHistory.push({ price: this.currentPrice, timestamp: Date.now() });
            this.emit('price_update', {
                price: this.currentPrice,
                priceMicroUSD: this.getCurrentPriceMicroUSD(),
                timestamp: Date.now(),
            });

            if (i < ticks - 1) {
                await sleep(intervalMs);
            }
        }
    }

    /**
     * Internal tick for random price movement
     */
    _tick() {
        // Random walk with slight downward bias for demo interest
        const change = (Math.random() - 0.52) * this.volatility * this.currentPrice;
        this.currentPrice = Math.round((this.currentPrice + change) * 100) / 100;

        const update = {
            price: this.currentPrice,
            priceMicroUSD: this.getCurrentPriceMicroUSD(),
            timestamp: Date.now(),
        };

        this.priceHistory.push({ price: this.currentPrice, timestamp: update.timestamp });
        this.emit('price_update', update);
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}
