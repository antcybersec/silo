# Silo
### The On-Chain Firewall for Solana AI Agents

> Every transaction your agent wants to make — analyzed by Claude before a single lamport moves.

## What is Silo?
Silo is a four-layer security firewall for Solana AI agents. Before any transaction
executes, it encrypts the agent's intent, simulates the transaction on-chain, scores
it with Claude AI (0–100,000 threat score), and writes a cryptographically-verified
verdict on-chain. Bad transactions get blocked. Suspicious ones escalate to the human
operator via CLI.

## Quick Start
```bash
npm install @silo-sol/sdk
```

```typescript
import { Silo } from '@silo-sol/sdk';
const silo = new Silo({ agentId: 'my-bot', ...config });
const result = await silo.protect({ prompt, transaction });
if (result.status === 'approved') sendAndConfirm(result.transaction);
```

## Contracts
- Devnet: [program address] → Explorer link

## Packages
- `@silo-sol/sdk` — JavaScript/TypeScript SDK
- `@silo-sol/cli` — Operator CLI (`silo agent inspect`, `silo actions list`)
- `packages/program` — Anchor program (Rust)
- `packages/oracle-worker` — Helius webhook + Claude + verdict submission
- `packages/relay` — Encrypted payload relay (Redis)
- `packages/dashboard` — Next.js real-time monitoring UI

## License
MIT — fork it, run your own oracle, build your own private fleet.

## GitHub
github.com/0xsilo
