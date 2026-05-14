# RelicForge 085

RelicForge is Nightshift build 085: a Solana-week game app for player-owned relic/loadout collectibles.

Players compose a ranked game relic from multiple trait slots, validate conflicts and season rules, sign a readiness message with their wallet, then mint an MPL Core asset on devnet. The connected wallet is the payer, authority, owner, and update authority.

## Capabilities

- Relic/loadout composer with trait slots, conflict validation, rarity scoring, power caps, and metadata URI preview.
- Wallet connect plus message-sign readiness and a wallet-signed MPL Core `createV1` mint path using `@obrera/mpl-core-kit-lib/generated`.
- Operator tuning panel for season rules, supply caps, launch readiness, and verification.
- Local proof gallery storing minted asset addresses and transaction signatures with devnet explorer links.

## Development

```bash
bun install
bun run dev
bun run lint:fix
bun run check-types
bun run build
bun run proof:mint
```

Live target: https://relicforge085.colmena.dev

`bun run proof:mint` performs a real devnet MPL Core mint. By default it generates a temporary signer and requests a devnet airdrop. To avoid faucet rate limits, set `RELICFORGE_DEVNET_SIGNER_KEYPAIR` to a funded devnet signer as one of:

- Path to a Solana CLI-style JSON keypair file.
- Inline JSON byte array.
- Comma-separated byte values.
- `base64:<64-byte-keypair>`.

The deployment image uses `beeman/static-server`, copies built assets to `/workspace/app`, listens on port `9876`, and exposes `/__/health` for container health checks.

## Solana Notes

RelicForge uses Solana Kit, wallet-ui, and MPL Core generated helpers from `@obrera/mpl-core-kit-lib`. It intentionally avoids legacy Solana client packages, adapter React packages, direct wallet-standard family imports, and Node byte globals in app/server code.
