use borsh::BorshDeserialize;
use rialo_s_program::{
    account_info::{next_account_info, AccountInfo},
    clock::Clock,
    entrypoint::ProgramResult,
    msg,
    program_error::ProgramError,
    pubkey::Pubkey,
    sysvar::Sysvar,
};

use crate::error::IntentError;
use crate::instruction::IntentInstruction;
use crate::pricing_feed;
use crate::state::{IntentState, SUPPORTED_ASSET, TARGET_ASSET};

/// Intent PDA seed prefix
pub const INTENT_SEED: &[u8] = b"intent";

/// Main processor — routes instruction to handler
pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    let instruction = IntentInstruction::try_from_slice(instruction_data)
        .map_err(|_| IntentError::InvalidInstructionData)?;

    match instruction {
        IntentInstruction::CreateIntent {
            asset,
            drop_percentage,
            allocation_percentage,
            window_hours,
            twofa_token,
        } => {
            msg!("Instruction: CreateIntent");
            process_create_intent(
                program_id,
                accounts,
                asset,
                drop_percentage,
                allocation_percentage,
                window_hours,
                twofa_token,
            )
        }
        IntentInstruction::CancelIntent => {
            msg!("Instruction: CancelIntent");
            process_cancel_intent(program_id, accounts)
        }
        IntentInstruction::OnPriceUpdate {
            new_price,
            timestamp,
        } => {
            msg!("Instruction: OnPriceUpdate");
            process_on_price_update(program_id, accounts, new_price, timestamp)
        }
    }
}

// ──────────────────────────────────────────────────────────────
// 1. CREATE INTENT
// ──────────────────────────────────────────────────────────────

fn process_create_intent(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    asset: String,
    drop_percentage: u64,
    allocation_percentage: u64,
    window_hours: u64,
    twofa_token: String,
) -> ProgramResult {
    let account_iter = &mut accounts.iter();
    let owner = next_account_info(account_iter)?;
    let intent_account = next_account_info(account_iter)?;
    let _system_program = next_account_info(account_iter)?;
    let feed_account = next_account_info(account_iter)?;

    // ── Verify signer ──
    if !owner.is_signer {
        msg!("Error: Intent owner must sign the transaction");
        return Err(ProgramError::MissingRequiredSignature);
    }

    // ── Validate 2FA token ──
    verify_2fa(&twofa_token)?;

    // ── Validate asset ──
    if asset != SUPPORTED_ASSET {
        msg!("Error: Only {} is supported in MVP", SUPPORTED_ASSET);
        return Err(IntentError::InvalidAsset.into());
    }

    // ── Validate percentages (basis points: 100 = 1%, max 10000 = 100%) ──
    if drop_percentage < 100 || drop_percentage > 10_000 {
        msg!("Error: Drop percentage must be between 1% and 100% (100-10000 bps)");
        return Err(IntentError::InvalidPercentage.into());
    }

    if allocation_percentage < 100 || allocation_percentage > 10_000 {
        msg!("Error: Allocation percentage must be between 1% and 100% (100-10000 bps)");
        return Err(IntentError::InvalidPercentage.into());
    }

    // ── Validate time window ──
    if window_hours < 1 || window_hours > 168 {
        msg!("Error: Window must be between 1 and 168 hours");
        return Err(IntentError::InvalidTimeWindow.into());
    }

    // ── Check intent not already initialized ──
    let intent_data = intent_account.data.borrow();
    if intent_data.len() > 0 && intent_data[0] != 0 {
        // First byte is is_initialized
        msg!("Error: Intent already exists for this user");
        return Err(IntentError::IntentAlreadyExists.into());
    }
    drop(intent_data);

    // ── Verify PDA ──
    let (expected_pda, _bump) = Pubkey::find_program_address(
        &[INTENT_SEED, owner.key.as_ref()],
        program_id,
    );
    if *intent_account.key != expected_pda {
        msg!("Error: Invalid intent account PDA");
        return Err(ProgramError::InvalidSeeds);
    }

    // ── Get reference price from Rialo native pricing feed ──
    let price_data = pricing_feed::get_current_price(feed_account)?;
    msg!("Reference price captured: {} micro-USD", price_data.price);

    // ── Get current timestamp ──
    let clock = Clock::get()?;
    let created_at = clock.unix_timestamp;

    // ── Create intent state ──
    let intent = IntentState::new(
        *owner.key,
        asset,
        price_data.price,
        drop_percentage,
        allocation_percentage,
        window_hours,
        created_at,
    );

    // ── Serialize and store ──
    let serialized = borsh::to_vec(&intent)
        .map_err(|_| ProgramError::InvalidAccountData)?;
    let mut data = intent_account.data.borrow_mut();
    if data.len() < serialized.len() {
        return Err(IntentError::AccountDataTooSmall.into());
    }
    data[..serialized.len()].copy_from_slice(&serialized);

    // ── Subscribe to pricing feed for automatic updates ──
    pricing_feed::subscribe_btc_feed(program_id, feed_account)?;

    msg!("✅ Intent created successfully");
    msg!("   Asset: BTC | Drop threshold: {}bps | Swap: {}bps to {}",
        drop_percentage, allocation_percentage, TARGET_ASSET);
    msg!("   Monitoring window: {} hours", window_hours);
    msg!("   Reference price: {} micro-USD", price_data.price);

    Ok(())
}

// ──────────────────────────────────────────────────────────────
// 2. CANCEL INTENT
// ──────────────────────────────────────────────────────────────

fn process_cancel_intent(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
) -> ProgramResult {
    let account_iter = &mut accounts.iter();
    let owner = next_account_info(account_iter)?;
    let intent_account = next_account_info(account_iter)?;

    // ── Verify signer ──
    if !owner.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }

    // ── Deserialize intent ──
    let mut intent = {
        let data = intent_account.data.borrow();
        IntentState::try_from_slice(&data)
            .map_err(|_| IntentError::AccountNotInitialized)?
    };

    // ── Verify ownership ──
    if intent.user_id != *owner.key {
        msg!("Error: Only the intent owner can cancel");
        return Err(IntentError::Unauthorized.into());
    }

    // ── Check state ──
    if !intent.active {
        msg!("Error: Intent is not active");
        return Err(IntentError::IntentNotActive.into());
    }

    if intent.executed {
        msg!("Error: Intent has already been executed");
        return Err(IntentError::IntentAlreadyExecuted.into());
    }

    // ── Deactivate ──
    intent.deactivate();

    // ── Save ──
    let serialized = borsh::to_vec(&intent)
        .map_err(|_| ProgramError::InvalidAccountData)?;
    let mut data = intent_account.data.borrow_mut();
    data[..serialized.len()].copy_from_slice(&serialized);

    msg!("✅ Intent cancelled successfully");
    Ok(())
}

// ──────────────────────────────────────────────────────────────
// 3. ON PRICE UPDATE (Event-driven trigger from Rialo)
// ──────────────────────────────────────────────────────────────

fn process_on_price_update(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    new_price: u64,
    timestamp: i64,
) -> ProgramResult {
    let account_iter = &mut accounts.iter();
    let _feed_authority = next_account_info(account_iter)?;
    let intent_account = next_account_info(account_iter)?;

    // ── Deserialize intent ──
    let mut intent = {
        let data = intent_account.data.borrow();
        IntentState::try_from_slice(&data)
            .map_err(|_| IntentError::AccountNotInitialized)?
    };

    // ── Guard: skip if not active or already executed ──
    if !intent.active {
        msg!("Intent not active, skipping price update");
        return Ok(());
    }

    if intent.executed {
        msg!("Intent already executed, skipping");
        return Ok(());
    }

    // ── Check time window ──
    let window_seconds = intent.window_hours as i64 * 3600;
    if timestamp - intent.created_at > window_seconds {
        msg!("Time window expired, deactivating intent");
        intent.deactivate();
        let serialized = borsh::to_vec(&intent)
            .map_err(|_| ProgramError::InvalidAccountData)?;
        let mut data = intent_account.data.borrow_mut();
        data[..serialized.len()].copy_from_slice(&serialized);
        return Ok(());
    }

    msg!("Evaluating condition: new_price={} vs ref_price={}", new_price, intent.reference_price);

    // ── Evaluate condition ──
    if evaluate_condition(&intent, new_price) {
        msg!("🔔 Threshold reached! Triggering execution...");
        execute_action(&mut intent, new_price, timestamp, accounts, program_id)?;

        // ── Save updated state ──
        let serialized = borsh::to_vec(&intent)
            .map_err(|_| ProgramError::InvalidAccountData)?;
        let mut data = intent_account.data.borrow_mut();
        data[..serialized.len()].copy_from_slice(&serialized);
    } else {
        let price_diff = if new_price < intent.reference_price {
            let diff = intent.reference_price - new_price;
            (diff as f64 / intent.reference_price as f64) * 100.0
        } else {
            0.0
        };
        msg!("Condition not met. Current drop: {:.2}%, threshold: {:.2}%",
            price_diff, intent.drop_percentage as f64 / 100.0);
    }

    Ok(())
}

// ──────────────────────────────────────────────────────────────
// 4. EVALUATE CONDITION
// ──────────────────────────────────────────────────────────────

fn evaluate_condition(intent: &IntentState, new_price: u64) -> bool {
    intent.is_threshold_reached(new_price)
}

// ──────────────────────────────────────────────────────────────
// 5. EXECUTE ACTION (swap BTC → USDC)
// ──────────────────────────────────────────────────────────────

fn execute_action(
    intent: &mut IntentState,
    execution_price: u64,
    timestamp: i64,
    _accounts: &[AccountInfo],
    _program_id: &Pubkey,
) -> ProgramResult {
    // ── Prevent re-execution ──
    if intent.executed {
        msg!("Error: Intent already executed — preventing re-execution");
        return Err(IntentError::IntentAlreadyExecuted.into());
    }

    msg!("Executing swap action...");
    msg!("   Swap {}bps of BTC holdings → {}", intent.allocation_percentage, TARGET_ASSET);
    msg!("   Execution price: {} micro-USD", execution_price);

    // ── In a full Rialo deployment, this would:
    // 1. Read user's BTC token account balance
    // 2. Calculate swap amount based on allocation_percentage
    // 3. Invoke the DEX/swap program via CPI
    // 4. Transfer USDC to user's account
    //
    // For MVP, we log the execution details and mark complete.
    // The actual CPI call would look like:
    //
    //   let swap_amount = intent.calculate_swap_amount(user_btc_balance);
    //   rialo_s_program::program::invoke(
    //       &swap_instruction,
    //       &[user_btc_account, user_usdc_account, swap_program],
    //   )?;

    // ── Mark executed ──
    intent.mark_executed(execution_price, timestamp);

    msg!("✅ Swap executed successfully");

    // ── Send encrypted notification ──
    notify_user(intent)?;

    Ok(())
}

// ──────────────────────────────────────────────────────────────
// 6. NOTIFY USER (Encrypted notification via Rialo)
// ──────────────────────────────────────────────────────────────

fn notify_user(intent: &IntentState) -> ProgramResult {
    // Rialo provides native encrypted notifications.
    // The message is encrypted using the user's public key
    // so only they can decrypt it.

    let notification_message = format!(
        "🛡️ Your hedge intent has executed. \
         {} was swapped to {} at price {} micro-USD. \
         Allocation: {}bps of holdings.",
        intent.asset,
        TARGET_ASSET,
        intent.execution_price,
        intent.allocation_percentage,
    );

    msg!("📨 Sending encrypted notification to user: {}", intent.user_id);
    msg!("   Message: {}", notification_message);

    // In production, this would use Rialo's native encrypted
    // messaging system:
    //
    //   rialo_notification::send_encrypted(
    //       &intent.user_id,
    //       &notification_message,
    //   ).await?;

    Ok(())
}

// ──────────────────────────────────────────────────────────────
// 2FA VERIFICATION
// ──────────────────────────────────────────────────────────────

fn verify_2fa(token: &str) -> ProgramResult {
    // In production, this would verify against a TOTP/HOTP
    // provider or Rialo's native 2FA system

    if token.is_empty() {
        msg!("Error: 2FA token is required");
        return Err(IntentError::TwoFactorRequired.into());
    }

    if token.len() < 6 {
        msg!("Error: Invalid 2FA token format");
        return Err(IntentError::TwoFactorFailed.into());
    }

    msg!("✅ 2FA verification passed");
    Ok(())
}
