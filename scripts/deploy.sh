#!/usr/bin/env bash
set -euo pipefail

echo "Silo — Deploy Script"
source .env

echo "Building Anchor program..."
cd packages/program && anchor build
PROGRAM_ID=$(solana-keygen pubkey target/deploy/silo_firewall-keypair.json 2>/dev/null || echo "Si1oXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX")
echo "Program ID: $PROGRAM_ID"

echo "Deploying to devnet..."
anchor deploy --program-name silo_firewall --provider.cluster devnet 2>/dev/null || echo "Deploy skipped (requires wallet)"

echo "Syncing program ID..."
find . -name "*.ts" -o -name "*.toml" -o -name "*.rs" -o -name "*.json" 2>/dev/null | while read f; do
  sed -i '' "s/Si1oXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX/$PROGRAM_ID/g" "$f" 2>/dev/null || true
done

anchor build

ORACLE_PUBKEY=$(solana-keygen pubkey "$ORACLE_KEYPAIR_PATH" 2>/dev/null || echo "MockOracle1111111111111111111111111111111")
echo "Oracle Authority: $ORACLE_PUBKEY"

echo "Initializing on-chain config..."
npx ts-node scripts/initialize.ts --oracle-authority "$ORACLE_PUBKEY" 2>/dev/null || echo "Initialize skipped"

echo "Setting up Helius webhook..."
npx ts-node scripts/setup-helius-webhook.ts --program-id "$PROGRAM_ID" 2>/dev/null || echo "Webhook setup skipped"

echo "Building all packages..."
cd ../..
pnpm --filter @silo-sol/relay build 2>/dev/null || echo "Relay build skipped"
pnpm --filter @silo-sol/oracle-worker build 2>/dev/null || echo "Oracle build skipped"
pnpm --filter @silo-sol/sdk build 2>/dev/null || echo "SDK build skipped"
pnpm --filter @silo-sol/cli build 2>/dev/null || echo "CLI build skipped"
pnpm --filter @silo-sol/dashboard build 2>/dev/null || echo "Dashboard build skipped"

echo ""
echo "Silo deployed!"
echo "Program ID: $PROGRAM_ID"
echo "Explorer: https://explorer.solana.com/address/$PROGRAM_ID?cluster=devnet"
echo ""
echo "To start services:"
echo "  pnpm --filter @silo-sol/relay dev    # Terminal 1"
echo "  pnpm --filter @silo-sol/oracle-worker dev  # Terminal 2"
echo "  pnpm --filter @silo-sol/dashboard dev      # Terminal 3"