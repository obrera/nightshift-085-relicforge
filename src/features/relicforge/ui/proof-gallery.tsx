import { ExternalLink, ScrollText } from "lucide-react";
import { explorerAddressUrl, explorerTxUrl } from "../util/proof-store";
import type { MintProof } from "../util/relic-types";

export function ProofGallery({ proofs }: { proofs: MintProof[] }) {
  return (
    <section className="panel">
      <div className="panel-title">
        <ScrollText size={20} />
        <div>
          <h2>Mint Proof Gallery</h2>
          <p>Verifier panel for local proof records and devnet explorer links.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {proofs.length === 0 ? (
          <div className="rounded border border-dashed border-[#ffbf4d66] bg-[#180817] p-5 text-sm text-[#f8dca5]">
            No minted relic proofs yet. After a successful wallet mint, the asset address and transaction signature will
            be recorded here for verification.
          </div>
        ) : (
          proofs.map((proof) => (
            <article className="proof-card" key={`${proof.assetAddress}-${proof.txSignature}`}>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3>{proof.relicName}</h3>
                  <p>Forged {new Date(proof.forgedAt).toLocaleString()}</p>
                  <p className="truncate">Owner {proof.walletAddress}</p>
                </div>
                <div className="flex gap-2">
                  <a className="icon-button" href={explorerAddressUrl(proof.assetAddress)} target="_blank" rel="noreferrer" title="Open asset">
                    <ExternalLink size={16} />
                  </a>
                  <a className="icon-button" href={explorerTxUrl(proof.txSignature)} target="_blank" rel="noreferrer" title="Open transaction">
                    <ScrollText size={16} />
                  </a>
                </div>
              </div>
              <div className="mt-3 grid gap-2 text-xs text-[#f8dca5]">
                <code>asset: {proof.assetAddress}</code>
                <code>tx: {proof.txSignature}</code>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
