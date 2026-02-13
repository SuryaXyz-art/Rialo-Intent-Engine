use borsh::{BorshDeserialize, BorshSerialize};
use rialo_s_program::pubkey::Pubkey;

/// Maximum size of the IntentState account data in bytes
pub const INTENT_STATE_SIZE: usize = 32 + // user_id (Pubkey)
    4 + 10 +  // asset (String, max 10 chars)
    8 +       // reference_price (u64, lamports/satoshis)
    8 +       // drop_percentage (u64, basis points for precision)
    8 +       // allocation_percentage (u64, basis points)
    8 +       // window_hours (u64)
    1 +       // active (bool)
    1 +       // executed (bool)
    8 +       // created_at (i64, unix timestamp)
    8 +       // executed_at (i64, unix timestamp, 0 if not executed)
    8 +       // execution_price (u64, price at execution time)
    1 +       // is_initialized (bool)
    64;       // padding for future use

/// Supported assets in MVP
pub const SUPPORTED_ASSET: &str = "BTC";

/// Target asset for swaps in MVP
pub const TARGET_ASSET: &str = "USDC";

/// On-chain state for a single user intent
#[derive(BorshSerialize, BorshDeserialize, Debug, Clone)]
pub struct IntentState {
    /// Whether this account has been initialized
    pub is_initialized: bool,

    /// Public key of the intent owner
    pub user_id: Pubkey,

    /// Asset being monitored (e.g., "BTC")
    pub asset: String,

    /// Reference price at intent creation (in micro-USD, 6 decimal precision)
    /// e.g., 65000_000_000 = $65,000.00
    pub reference_price: u64,

    /// Percentage drop threshold in basis points (100 = 1%)
    /// e.g., 1000 = 10% drop
    pub drop_percentage: u64,

    /// Percentage of holdings to swap in basis points (100 = 1%)
    /// e.g., 5000 = 50% of holdings
    pub allocation_percentage: u64,

    /// Time window in hours for the drop to occur
    pub window_hours: u64,

    /// Whether the intent is currently active and monitoring
    pub active: bool,

    /// Whether the intent has been executed
    pub executed: bool,

    /// Unix timestamp when the intent was created
    pub created_at: i64,

    /// Unix timestamp when the intent was executed (0 if not yet)
    pub executed_at: i64,

    /// Price at which the intent was executed (0 if not yet)
    pub execution_price: u64,
}

impl IntentState {
    /// Create a new intent with the given parameters
    pub fn new(
        user_id: Pubkey,
        asset: String,
        reference_price: u64,
        drop_percentage: u64,
        allocation_percentage: u64,
        window_hours: u64,
        created_at: i64,
    ) -> Self {
        Self {
            is_initialized: true,
            user_id,
            asset,
            reference_price,
            drop_percentage,
            allocation_percentage,
            window_hours,
            active: true,
            executed: false,
            created_at,
            executed_at: 0,
            execution_price: 0,
        }
    }

    /// Check if the drop threshold has been reached
    /// Returns true if the new price represents a drop >= threshold
    pub fn is_threshold_reached(&self, new_price: u64) -> bool {
        if new_price >= self.reference_price {
            return false; // Price went up, no drop
        }

        // Calculate percentage drop in basis points
        // drop_bps = ((ref - new) * 10000) / ref
        let price_diff = self.reference_price - new_price;
        let drop_bps = (price_diff as u128 * 10_000u128) / self.reference_price as u128;

        drop_bps >= self.drop_percentage as u128
    }

    /// Calculate the swap amount based on allocation percentage
    /// Returns the amount to swap in the asset's smallest unit
    pub fn calculate_swap_amount(&self, total_holdings: u64) -> u64 {
        ((total_holdings as u128 * self.allocation_percentage as u128) / 10_000u128) as u64
    }

    /// Mark the intent as executed with the execution details
    pub fn mark_executed(&mut self, execution_price: u64, executed_at: i64) {
        self.executed = true;
        self.active = false;
        self.execution_price = execution_price;
        self.executed_at = executed_at;
    }

    /// Deactivate the intent (cancel)
    pub fn deactivate(&mut self) {
        self.active = false;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_threshold_reached() {
        let intent = IntentState::new(
            Pubkey::default(),
            "BTC".to_string(),
            65_000_000_000, // $65,000
            1000,           // 10% drop
            5000,           // 50% allocation
            24,
            1700000000,
        );

        // 5% drop — should NOT trigger
        assert!(!intent.is_threshold_reached(61_750_000_000));

        // 10% drop — should trigger
        assert!(intent.is_threshold_reached(58_500_000_000));

        // 15% drop — should trigger
        assert!(intent.is_threshold_reached(55_250_000_000));

        // Price increase — should NOT trigger
        assert!(!intent.is_threshold_reached(70_000_000_000));
    }

    #[test]
    fn test_swap_amount_calculation() {
        let intent = IntentState::new(
            Pubkey::default(),
            "BTC".to_string(),
            65_000_000_000,
            1000,
            5000, // 50%
            24,
            1700000000,
        );

        // 50% of 2 BTC (200_000_000 satoshis) = 1 BTC (100_000_000 satoshis)
        assert_eq!(intent.calculate_swap_amount(200_000_000), 100_000_000);
    }

    #[test]
    fn test_mark_executed() {
        let mut intent = IntentState::new(
            Pubkey::default(),
            "BTC".to_string(),
            65_000_000_000,
            1000,
            5000,
            24,
            1700000000,
        );

        intent.mark_executed(58_500_000_000, 1700086400);

        assert!(intent.executed);
        assert!(!intent.active);
        assert_eq!(intent.execution_price, 58_500_000_000);
        assert_eq!(intent.executed_at, 1700086400);
    }
}
