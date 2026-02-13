pub mod error;
pub mod instruction;
pub mod pricing_feed;
pub mod processor;
pub mod state;

use rialo_s_program::{
    account_info::AccountInfo,
    entrypoint,
    entrypoint::ProgramResult,
    pubkey::Pubkey,
};

// Declare program ID
rialo_s_program::declare_id!("RIEIntentExec111111111111111111111111111111");

// Program entrypoint
#[cfg(not(feature = "no-entrypoint"))]
entrypoint!(process_instruction);

/// Program entrypoint — delegates to the processor
pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    processor::process_instruction(program_id, accounts, instruction_data)
}
