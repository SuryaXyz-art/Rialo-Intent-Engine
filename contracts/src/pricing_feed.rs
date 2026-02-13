use rialo_s_program::{
    account_info::AccountInfo,
    msg,
    pubkey::Pubkey,
};

/// Interface for Rialo's native pricing feed (Rialo Stream)
///
/// Rialo provides direct access to real-time asset prices through its
/// native pricing feed, eliminating the need for external oracles.
/// The feed is event-driven — price updates trigger contract execution
/// automatically through the Rialo event system.

/// Price feed account seeds for PDA derivation
pub const PRICE_FEED_SEED: &[u8] = b"rialo_price_feed";
pub const BTC_FEED_SEED: &[u8] = b"btc_usd";

/// Price data returned from the Rialo native feed
#[derive(Debug, Clone)]
pub struct PriceData {
    /// Price in micro-USD (6 decimal precision)
    /// e.g., 65_000_000_000 = $65,000.00
    pub price: u64,

    /// Unix timestamp of the price update
    pub timestamp: i64,

    /// Confidence interval in micro-USD
    pub confidence: u64,
}

/// Subscribe to the BTC/USD price feed
///
/// In Rialo's architecture, this registers the contract to receive
/// automatic `on_price_update` calls when the BTC price changes.
/// This is a native feature — no external oracle or bot is required.
pub fn subscribe_btc_feed(
    _program_id: &Pubkey,
    _feed_account: &AccountInfo,
) -> Result<(), rialo_s_program::program_error::ProgramError> {
    msg!("Subscribing to Rialo native BTC/USD pricing feed");
    msg!("Event-driven updates will trigger on_price_update automatically");

    // In Rialo's event-driven architecture, subscribing to the pricing
    // feed is done through the native feed account. The runtime
    // automatically invokes on_price_update when new price data arrives.
    //
    // This eliminates:
    // - External oracle dependencies
    // - Polling loops
    // - Keeper bots
    // - Middleware layers

    Ok(())
}

/// Fetch the current BTC price from the Rialo native feed
///
/// Reads the price data directly from the feed account.
/// The feed account is maintained by Rialo validators.
pub fn get_current_price(
    feed_account: &AccountInfo,
) -> Result<PriceData, rialo_s_program::program_error::ProgramError> {
    let data = feed_account.data.borrow();

    if data.len() < 24 {
        msg!("Price feed account data too small");
        return Err(rialo_s_program::program_error::ProgramError::InvalidAccountData);
    }

    // Parse price data from the feed account
    // Layout: [price: u64][timestamp: i64][confidence: u64]
    let price = u64::from_le_bytes(data[0..8].try_into().unwrap());
    let timestamp = i64::from_le_bytes(data[8..16].try_into().unwrap());
    let confidence = u64::from_le_bytes(data[16..24].try_into().unwrap());

    Ok(PriceData {
        price,
        timestamp,
        confidence,
    })
}

/// Verify that a price feed account is a valid Rialo native feed
pub fn verify_feed_account(
    feed_account: &AccountInfo,
    program_id: &Pubkey,
) -> Result<(), rialo_s_program::program_error::ProgramError> {
    // Derive the expected PDA for the BTC price feed
    let (expected_pda, _bump) = Pubkey::find_program_address(
        &[PRICE_FEED_SEED, BTC_FEED_SEED],
        program_id,
    );

    if *feed_account.key != expected_pda {
        msg!("Invalid price feed account");
        return Err(rialo_s_program::program_error::ProgramError::InvalidAccountData);
    }

    Ok(())
}
