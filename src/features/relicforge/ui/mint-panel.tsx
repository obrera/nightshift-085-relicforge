import type { UiWalletAccount } from "@wallet-ui/react";
import { ExternalLink, KeyRound, LoaderCircle, PenLine, Pickaxe } from "lucide-react";
import type { SignedReadiness } from "../data-access/useSignRelicReadiness";
import type { RelicMetadata, RelicScore } from "../util/relic-types";

interface MintPanelProps {
  account: UiWalletAccount | undefined;
  error: string | null;
  isMinting: boolean;
  metadata: RelicMetadata;
  metadataUri: string;
  readiness: SignedReadiness | null;
  score: RelicScore;
  onMint: () => Promise<void>;
  onSignReadiness: () => Promise<void>;
}

export function MintPanel({
  account,
  error,
  isMinting,
  metadata,
  metadataUri,
  readiness,
  score,
  onMint,
  onSignReadiness,
}: MintPanelProps) {
  const canMint = Boolean(account && readiness && score.isValid && !isMinting);

  return (
    <section className="panel">
      <div className="panel-title">
        <Pickaxe size={20} />
        <div>
          <h2>Wallet-Signed MPL Core Mint</h2>
          <p>Connected wallet is payer, authority, owner, and update authority. Devnet createV1 only.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        <ChecklistRow label="Wallet connected" value={account ? account.address : "Not connected"} ok={Boolean(account)} />
        <ChecklistRow label="SIWS/message readiness" value={readiness ? readiness.signedAt : "Signature required"} ok={Boolean(readiness)} />
        <ChecklistRow label="Loadout validation" value={score.isValid ? "No conflicts" : "Resolve conflicts"} ok={score.isValid} />
        <ChecklistRow label="Metadata URI" value={`${metadataUri.length.toLocaleString()} bytes`} ok={metadataUri.length > 80} />
      </div>

      <div className="mt-5 rounded border border-[#ffbf4d33] bg-[#260b1b] p-4">
        <div className="flex items-center gap-2 text-[#ffbf4d]">
          <KeyRound size={18} />
          <span className="text-sm font-bold uppercase">Owner Utility</span>
        </div>
        <p className="mt-2 text-sm leading-6 text-[#f8dca5]">
          The asset proves the exact loadout hash <strong className="text-white">{metadata.properties.loadoutHash}</strong>. A game
          server can verify ownership and unlock ranked equipment without custodial inventory.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <button className="primary-button" disabled={!account} onClick={() => void onSignReadiness()}>
          <PenLine size={18} />
          Sign Readiness
        </button>
        <button className="primary-button hot" disabled={!canMint} onClick={() => void onMint()}>
          {isMinting ? <LoaderCircle className="animate-spin" size={18} /> : <Pickaxe size={18} />}
          Mint Relic
        </button>
      </div>

      {error ? <p className="mt-4 rounded bg-[#43151a] p-3 text-sm text-[#ffd2c4]">{error}</p> : null}
      <a className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#7cf7ff]" href="https://explorer.solana.com/?cluster=devnet" target="_blank" rel="noreferrer">
        Devnet explorer
        <ExternalLink size={15} />
      </a>
    </section>
  );
}

function ChecklistRow({ label, ok, value }: { label: string; ok: boolean; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded border border-[#ffffff14] bg-[#0d1117aa] p-3">
      <div>
        <p className="text-sm font-semibold text-white">{label}</p>
        <p className="max-w-72 truncate text-xs text-[#f8dca5]">{value}</p>
      </div>
      <span className={ok ? "status-ok" : "status-bad"}>{ok ? "ok" : "wait"}</span>
    </div>
  );
}
