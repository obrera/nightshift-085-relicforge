import { type UiWalletAccount, WalletUiDropdown, useWalletUiAccount } from "@wallet-ui/react";
import { ShieldCheck, Sparkles, Swords, Wand2 } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { useMintRelic } from "../data-access/useMintRelic";
import { useSignRelicReadiness, type SignedReadiness } from "../data-access/useSignRelicReadiness";
import { defaultSeasonRules } from "../util/relic-catalog";
import { createDefaultSelection, createMetadata, createMetadataUri, scoreRelic } from "../util/relic-engine";
import { readMintProofs, writeMintProofs } from "../util/proof-store";
import type { MintProof, RelicSelection, SeasonRules } from "../util/relic-types";
import { AdminTuningPanel } from "./admin-tuning-panel";
import { ComposerPanel } from "./composer-panel";
import { MintPanel } from "./mint-panel";
import { ProofGallery } from "./proof-gallery";

export function RelicForgeFeature() {
  const { account } = useWalletUiAccount();
  const [selection, setSelection] = useState<RelicSelection>(() => createDefaultSelection());
  const [rules, setRules] = useState<SeasonRules>(defaultSeasonRules);
  const [proofs, setProofs] = useState<MintProof[]>(() => readMintProofs());
  const [readiness, setReadiness] = useState<SignedReadiness | null>(null);

  const score = useMemo(() => scoreRelic(selection, rules), [selection, rules]);
  const metadata = useMemo(() => createMetadata(selection, rules, account?.address), [account?.address, rules, selection]);
  const metadataUri = useMemo(() => createMetadataUri(metadata), [metadata]);
  const addProof = (proof: MintProof) => {
    const nextProofs = [proof, ...proofs];
    setProofs(nextProofs);
    writeMintProofs(nextProofs);
  };

  return (
    <main className="min-h-screen overflow-hidden bg-[#07020f] text-[#f8f1dc]">
      <div className="forge-bg" />
      <section className="relative mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex flex-col gap-4 rounded-lg border border-[#ffbf4d33] bg-[#120716cc] p-4 shadow-2xl shadow-[#f04b2333] backdrop-blur md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-[#ffbf4d]">
              <Wand2 size={18} />
              Solana Week Build 085
            </div>
            <h1 className="mt-2 text-4xl font-black text-white sm:text-5xl">RelicForge</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#f8dca5]">
              Forge a player-owned MPL Core relic that proves a portable game loadout. The connected wallet pays,
              owns, authorizes, and controls the update authority for the asset.
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 md:items-end">
            <WalletUiDropdown />
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <Badge icon={<Swords size={15} />} label={`${score.power} power`} />
              <Badge icon={<Sparkles size={15} />} label={score.rarityTier} />
              <Badge icon={<ShieldCheck size={15} />} label={score.isValid ? "valid" : "blocked"} />
            </div>
          </div>
        </header>

        <div className="grid gap-5 lg:grid-cols-[1.3fr_0.9fr]">
          <ComposerPanel
            metadata={metadata}
            metadataUri={metadataUri}
            rules={rules}
            score={score}
            selection={selection}
            setSelection={setSelection}
          />
          {account ? (
            <ConnectedMint
              account={account}
              addProof={addProof}
              metadata={metadata}
              metadataUri={metadataUri}
              readiness={readiness}
              score={score}
              setReadiness={setReadiness}
            />
          ) : (
            <MintPanel
              account={undefined}
              error={null}
              isMinting={false}
              metadata={metadata}
              metadataUri={metadataUri}
              readiness={readiness}
              score={score}
              onMint={async () => undefined}
              onSignReadiness={async () => undefined}
            />
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
          <AdminTuningPanel rules={rules} score={score} setRules={setRules} />
          <ProofGallery proofs={proofs} />
        </div>
      </section>
    </main>
  );
}

function ConnectedMint({
  account,
  addProof,
  metadata,
  metadataUri,
  readiness,
  score,
  setReadiness,
}: {
  account: UiWalletAccount;
  addProof: (proof: MintProof) => void;
  metadata: ReturnType<typeof createMetadata>;
  metadataUri: string;
  readiness: SignedReadiness | null;
  score: ReturnType<typeof scoreRelic>;
  setReadiness: (readiness: SignedReadiness) => void;
}) {
  const signReadiness = useSignRelicReadiness(account);
  const { error, isMinting, mintRelic } = useMintRelic(account);

  return (
    <MintPanel
      account={account}
      error={error}
      isMinting={isMinting}
      metadata={metadata}
      metadataUri={metadataUri}
      readiness={readiness}
      score={score}
      onMint={async () => addProof(await mintRelic({ metadata, metadataUri }))}
      onSignReadiness={async () => setReadiness(await signReadiness({ metadata, score }))}
    />
  );
}

function Badge({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    <span className="flex min-w-24 items-center justify-center gap-1 rounded border border-[#ffbf4d44] bg-[#2a0e18] px-2 py-2 font-semibold text-[#ffe3a3]">
      {icon}
      {label}
    </span>
  );
}
