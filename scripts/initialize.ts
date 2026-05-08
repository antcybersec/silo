import * as anchor from '@coral-xyz/anchor';
import { Connection, PublicKey } from '@solana/web3.js';
import * as fs from 'fs';
import * as path from 'path';

const args = process.argv.slice(2);
let oracleAuthorityArg = '';

for (let i = 0; i < args.length; i++) {
  if (args[i] === '--oracle-authority' && args[i + 1]) {
    oracleAuthorityArg = args[i + 1];
  }
}

const RPC_URL = process.env.RPC_URL || 'https://api.devnet.solana.com';
const WALLET_PATH = process.env.DEPLOYER_KEYPAIR_PATH || path.join(process.env.HOME || '', '.config/solana/id.json');
const PROGRAM_ID = process.env.PROGRAM_ID || 'Si1oXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX';

async function main() {
  console.log('Silo - Initialize Script');
  console.log('========================');

  let wallet: anchor.web3.Keypair;
  try {
    const keypairData = JSON.parse(fs.readFileSync(WALLET_PATH, 'utf8'));
    wallet = anchor.web3.Keypair.fromSecretKey(new Uint8Array(keypairData));
  } catch {
    console.log('No wallet found. Running in mock mode.');
    wallet = anchor.web3.Keypair.generate();
  }

  const connection = new Connection(RPC_URL, 'confirmed');
  const programId = new PublicKey(PROGRAM_ID);

  console.log(`Wallet: ${wallet.publicKey.toString()}`);
  console.log(`Program ID: ${PROGRAM_ID}`);
  console.log(`RPC: ${RPC_URL}`);

  let oracleAuthority: PublicKey;
  if (oracleAuthorityArg) {
    oracleAuthority = new PublicKey(oracleAuthorityArg);
  } else {
    const oraclePath = process.env.ORACLE_KEYPAIR_PATH || '';
    if (oraclePath && fs.existsSync(oraclePath)) {
      const oracleData = JSON.parse(fs.readFileSync(oraclePath, 'utf8'));
      oracleAuthority = new PublicKey(oracleData);
    } else {
      oracleAuthority = new PublicKey('MockOracle1111111111111111111111111111111');
      console.log('Using mock oracle authority');
    }
  }

  console.log(`Oracle Authority: ${oracleAuthority.toString()}`);

  const [globalConfigPDA] = PublicKey.findProgramAddressSync(
    [Buffer.from('global_config')],
    programId
  );

  try {
    const existing = await connection.getAccountInfo(globalConfigPDA);
    if (existing) {
      console.log('GlobalConfig already exists, skipping initialization.');
      return;
    }
  } catch {
    console.log('GlobalConfig not found, will initialize...');
  }

  console.log('');
  console.log('NOTE: This script requires actual on-chain interaction.');
  console.log('In production, you would:');
  console.log('  1. Call initialize() instruction');
  console.log('  2. Store oracle NaCl public key in GlobalConfig');
  console.log('  3. Configure Helius webhooks');
  console.log('');
  console.log('Initialize complete (mock mode).');
}

main().catch(console.error);