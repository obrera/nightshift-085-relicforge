# Nightshift Build 085: RelicForge

- Repo: `nightshift-085-relicforge`
- Live URL target: `https://relicforge085.colmena.dev`
- Model metadata: OpenAI GPT-5.5 Codex, reasoning medium
- Campaign: Solana week
- Selected NFT category: player-owned game relic/loadout collectible
- Primary actor: competitive player composing a portable ranked loadout

## Starter

Required starter command was attempted first:

```bash
bun x create-seed@latest . -t bun-react-vite-solana-kit
```

It failed before writing scaffolding with:

```text
error: Unexpected accessing temporary directory. Please set $BUN_TMPDIR or $BUN_INSTALL
```

Retrying with `BUN_TMPDIR=/tmp` produced the same error. Fallback: created a clean Vite React TypeScript app manually in this repo, preserving the requested Solana Kit, wallet-ui, and feature-oriented structure.

## Solana Use Case

RelicForge mints an MPL Core asset that proves a specific game loadout. Ownership matters because the player, not a game server, holds the portable proof. A verifier can check that the wallet owns the relic asset and read the metadata hash to unlock the exact ranked equipment profile across game clients, tournaments, or marketplaces.

Wallet-signed mint/claim model:

- The connected wallet signs a readiness/SIWS-style message for the generated relic metadata.
- The UI mint path builds a client-side MPL Core `createV1` transaction with `getCreateV1Instruction` from `@obrera/mpl-core-kit-lib/generated`.
- The connected wallet is payer, authority, owner, and update authority.
- After submission, the app records asset address and transaction signature in local proof state.

## Validation Notes

`bun run proof:mint` is designed to perform a real devnet mint. Without configuration it generates a signer and requests a devnet airdrop. To avoid faucet rate limits, `RELICFORGE_DEVNET_SIGNER_KEYPAIR` can provide a funded devnet signer as a path, JSON byte array, comma-separated bytes, or `base64:<64-byte-keypair>`. If public devnet airdrop/RPC access is blocked, or the env signer is absent or unfunded, the script prints JSON with `ok: false` and the exact failure rather than fabricating success.

Deployment config was aligned with `beeman/static-server`: built files are copied to `/workspace/app`, Traefik targets port `9876`, and the container health check uses `http://127.0.0.1:9876/__/health`.

Validation run on 2026-05-14:

- `bun install` initially failed because the registry connection was refused for package manifests. After restoring the same published npm dependency versions from the environment cache, `bun install` completed with no changes.
- `bun run lint:fix`: passed after deployment/proof-tooling repair.
- `bun run check-types`: passed after deployment/proof-tooling repair.
- `bun run build`: passed after deployment/proof-tooling repair.
- Forbidden source/package scan: passed with no matches.
- `bun run proof:mint`: still blocked without `RELICFORGE_DEVNET_SIGNER_KEYPAIR`; generated-signer airdrop failed clearly at devnet airdrop/RPC access with:

```json
{
  "ok": false,
  "error": "Devnet airdrop failed; public faucet may be rate-limited or RPC blocked. Unable to connect. Is the computer able to access the url?"
}
```
