import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { MagicblockTokenMinter } from "../target/types/magicblock_token_minter";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { getAssociatedTokenAddressSync, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { ASSOCIATED_PROGRAM_ID } from "@coral-xyz/anchor/dist/cjs/utils/token";


let provider = anchor.AnchorProvider.env();
anchor.setProvider(provider);
const program = anchor.workspace.magicblockTokenMinter as Program<MagicblockTokenMinter>;

describe("magicblock-token-minter", () => {

  let mintPDA: PublicKey;

  before(async () => {
    [mintPDA] = PublicKey.findProgramAddressSync(
      [Buffer.from("mint")],
      program.programId
    );
  })

  it("Is initialized!", async () => {
    const tx = await program.methods.initialize().rpc();
    console.log("Your transaction signature", tx);
  });

  it("Create Token", async () => {
    const name = "Xtoken";
    const symbol = "XT";
    const uri = "https://example.com/Xtoken.json";

    const tx = await program.methods.createToken(name, symbol, uri).accountsPartial({
      payer: provider.wallet.publicKey,
    }).signers([provider.wallet.payer]).rpc();

    console.log(`Transaction Signature: ${tx}`);
  });

  it("Mint Tokens", async () => {
    const associatedTokenAccount = getAssociatedTokenAddressSync(
      mintPDA,
      provider.wallet.publicKey
    );

    const amount = new anchor.BN(100);

    const tx = await program.methods.mintTokens(amount).accountsPartial({
      payer: provider.wallet.publicKey,
      mintAccount: mintPDA,
      associaatedTokenAccount: associatedTokenAccount,
      systemProgram: SystemProgram.programId,
      tokenProgram: TOKEN_PROGRAM_ID,
      associatedTokenProgram: ASSOCIATED_PROGRAM_ID
    }).signers([provider.wallet.payer]).rpc();

    console.log(`Transaction Signature: ${tx}`);
  })
});
