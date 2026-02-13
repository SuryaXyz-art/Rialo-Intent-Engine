use rialo_s_program::program_error::ProgramError;
use thiserror::Error;

/// Custom error types for the Intent Executor program
#[derive(Error, Debug, Clone)]
pub enum IntentError {
    #[error("Invalid percentage: must be between 1 and 100")]
    InvalidPercentage,

    #[error("Intent has already been executed")]
    IntentAlreadyExecuted,

    #[error("Intent is not active")]
    IntentNotActive,

    #[error("Unauthorized: caller is not the intent owner")]
    Unauthorized,

    #[error("Insufficient funds for swap execution")]
    InsufficientFunds,

    #[error("Unsupported asset: only BTC is supported in MVP")]
    InvalidAsset,

    #[error("Invalid time window: must be between 1 and 168 hours")]
    InvalidTimeWindow,

    #[error("Intent already exists for this user")]
    IntentAlreadyExists,

    #[error("Price feed unavailable")]
    PriceFeedUnavailable,

    #[error("2FA verification required")]
    TwoFactorRequired,

    #[error("2FA verification failed")]
    TwoFactorFailed,

    #[error("Invalid instruction data")]
    InvalidInstructionData,

    #[error("Account data too small")]
    AccountDataTooSmall,

    #[error("Account not initialized")]
    AccountNotInitialized,
}

impl From<IntentError> for ProgramError {
    fn from(e: IntentError) -> Self {
        ProgramError::Custom(e as u32)
    }
}
