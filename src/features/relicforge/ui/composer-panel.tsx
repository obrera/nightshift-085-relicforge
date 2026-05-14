import { AlertTriangle, CheckCircle2, Copy, Gem } from "lucide-react";
import { relicTraits, traitSlots } from "../util/relic-catalog";
import { getTrait, selectedTraits } from "../util/relic-engine";
import type { RelicMetadata, RelicScore, RelicSelection, SeasonRules, TraitSlot } from "../util/relic-types";

interface ComposerPanelProps {
  metadata: RelicMetadata;
  metadataUri: string;
  rules: SeasonRules;
  score: RelicScore;
  selection: RelicSelection;
  setSelection: (selection: RelicSelection) => void;
}

const slotLabels: Record<TraitSlot, string> = {
  core: "Core",
  weapon: "Weapon",
  armor: "Armor",
  sigil: "Sigil",
  mod: "Mod",
};

export function ComposerPanel({ metadata, metadataUri, rules, score, selection, setSelection }: ComposerPanelProps) {
  const traits = selectedTraits(selection);

  return (
    <section className="panel">
      <div className="panel-title">
        <Gem size={20} />
        <div>
          <h2>Relic Loadout Composer</h2>
          <p>Trait slots validate conflicts, season legality, rarity, supply pressure, and ranked power.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {traitSlots.map((slot) => (
          <label className="slot-control" key={slot}>
            <span>{slotLabels[slot]}</span>
            <select
              value={selection[slot]}
              onChange={(event) => setSelection({ ...selection, [slot]: event.target.value })}
            >
              {relicTraits
                .filter((trait) => trait.slot === slot)
                .map((trait) => (
                  <option key={trait.id} value={trait.id}>
                    {trait.name}
                  </option>
                ))}
            </select>
          </label>
        ))}
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="score-card">
          <div className="flex items-center justify-between">
            <span className="text-sm uppercase text-[#ffbf4d]">Forge Rating</span>
            <span className={score.isValid ? "status-ok" : "status-bad"}>{score.isValid ? "Ready" : "Blocked"}</span>
          </div>
          <strong className="mt-3 block text-5xl text-white">{score.power}</strong>
          <p className="text-sm text-[#f8dca5]">Ranked cap: {rules.maxPower}. Rarity score: {score.rarityScore}.</p>
          <div className="mt-4 space-y-2">
            {[...score.conflicts, ...score.warnings].length === 0 ? (
              <p className="flex items-center gap-2 rounded bg-[#12351f] p-3 text-sm text-[#b9f8c7]">
                <CheckCircle2 size={18} />
                No conflicts. Metadata can be signed and minted.
              </p>
            ) : (
              [...score.conflicts, ...score.warnings].map((message) => (
                <p className="flex items-start gap-2 rounded bg-[#43151a] p-3 text-sm text-[#ffd2c4]" key={message}>
                  <AlertTriangle className="mt-0.5 shrink-0" size={17} />
                  {message}
                </p>
              ))
            )}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {traits.map((trait) => (
            <article className="trait-card" key={trait.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs uppercase text-[#ffbf4d]">{slotLabels[trait.slot]}</span>
                  <h3>{trait.name}</h3>
                </div>
                <span className={`rarity rarity-${trait.rarity}`}>{trait.rarity}</span>
              </div>
              <p>{trait.tags.join(" / ")}</p>
              <div className="mt-3 flex justify-between text-sm">
                <span>Power {trait.power}</span>
                <span>Cap {trait.supplyCap}</span>
              </div>
              {trait.conflicts.length > 0 ? (
                <p className="mt-2 text-xs text-[#ffad8a]">Conflicts: {trait.conflicts.map((id) => getTrait(id).name).join(", ")}</p>
              ) : null}
            </article>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="metadata-box">
          <div className="flex items-center justify-between gap-3">
            <h3>Metadata URI Preview</h3>
            <button className="icon-button" onClick={() => void navigator.clipboard.writeText(metadataUri)} title="Copy metadata URI">
              <Copy size={16} />
            </button>
          </div>
          <p className="break-all text-xs text-[#f8dca5]">{metadataUri.slice(0, 220)}...</p>
        </div>
        <pre className="metadata-json">{JSON.stringify(metadata, null, 2)}</pre>
      </div>
    </section>
  );
}
