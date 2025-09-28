use {
    anchor_lang::prelude::*,
    anchor_spl::{
        associated_token::AssociatedToken,
        token::{mint_to, Mint, MintTo, Token, TokenAccount},
    },
};

#[derive(Accounts)]
pub struct MintTokens<'info> {
    #[account(mut)]
    pub payer: Signer<'info>,

    #[account(
        mut,
        seeds = [b"mint"],
        bump
    )]
    pub mint_account: Account<'info, Mint>,

    #[account(
        init_if_needed,
        payer = payer,
        associated_token::mint = mint_account,
        associated_token::authority = payer,
    )]
    pub associaated_token_account: Account<'info, TokenAccount>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub associated_token_program: Program<'info, AssociatedToken>,
}

pub fn process_mint_token(ctx: Context<MintTokens>, amount: u64) -> Result<()> {

    let cpi_accounts = MintTo {
        mint: ctx.accounts.mint_account.to_account_info(),
        to: ctx.accounts.associaated_token_account.to_account_info(),
        authority: ctx.accounts.mint_account.to_account_info(),
    };

    let signer_seeds: &[&[&[u8]]] = &[
        &[
            b"mint".as_ref(),
            &[ctx.bumps.mint_account],
        ]
    ];
    let cpi_context = CpiContext::new_with_signer(ctx.accounts.token_program.to_account_info(), cpi_accounts, signer_seeds);

    mint_to(cpi_context, amount * 10u64.pow(ctx.accounts.mint_account.decimals as u32),)?;

    msg!("Minted {} tokens to {}", amount, ctx.accounts.associaated_token_account.key());

    Ok(())
}