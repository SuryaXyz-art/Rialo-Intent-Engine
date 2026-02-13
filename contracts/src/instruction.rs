use borsh::{BorshDeserialize, BorshSerialize};

/// Instructions supported by the Intent Executor program
#[derive(BorshSerialize, BorshDeserialize, Debug, Clone)]
pub enum IntentInstruction {
    /// Create a new intent for the caller
    ///
    /// Accounts expected:
    /// 0. `[signer]` The intent owner
    /// 1. `[writable]` The intent state account (PDA)
    /// 2. `[]` The system program
    /// 3. `[]` The Rialo pricing feed account
    ///
    /// Data:
    /// - asset: String (e.g., "BTC")
    /// - drop_percentage: u64 (basis points, 100 = 1%)
    /// - allocation_percentage: u64 (basis points, 100 = 1%)
    /// - window_hours: u64
    /// - twofa_token: String (2FA verification token)
    CreateIntent {
        asset: String,
        drop_percentage: u64,
        allocation_percentage: u64,
        window_hours: u64,
        twofa_token: String,
    },

    /// Cancel an active intent
    ///
    /// Accounts expected:
    /// 0. `[signer]` The intent owner
    /// 1. `[writable]` The intent state account (PDA)
    CancelIntent,

    /// Called by the Rialo event system when BTC price updates
    ///
    /// Accounts expected:
    /// 0. `[]` The Rialo pricing feed authority (signer)
    /// 1. `[writable]` The intent state account (PDA)
    /// 2. `[]` The user's BTC token account
    /// 3. `[writable]` The user's USDC token account
    /// 4. `[]` The swap program
    ///
    /// Data:
    /// - new_price: u64 (micro-USD, 6 decimal precision)
    /// - timestamp: i64 (unix timestamp of the price update)
    OnPriceUpdate {
        new_price: u64,
        timestamp: i64,
    },
}
