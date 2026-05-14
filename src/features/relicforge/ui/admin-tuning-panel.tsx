import { SlidersHorizontal } from "lucide-react";
import { relicTraits } from "../util/relic-catalog";
import type { RelicScore, SeasonRules } from "../util/relic-types";

interface AdminTuningPanelProps {
  rules: SeasonRules;
  score: RelicScore;
  setRules: (rules: SeasonRules) => void;
}

export function AdminTuningPanel({ rules, score, setRules }: AdminTuningPanelProps) {
  const rareSupply = relicTraits.filter((trait) => trait.rarity === "rare" || trait.rarity === "mythic").reduce((total, trait) => total + trait.supplyCap, 0);

  return (
    <section className="panel">
      <div className="panel-title">
        <SlidersHorizontal size={20} />
        <div>
          <h2>Operator Tuning</h2>
          <p>Season rules and supply caps are visible before minting so operators can verify launch readiness.</p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="slot-control">
          <span>Season</span>
          <input value={rules.seasonName} onChange={(event) => setRules({ ...rules, seasonName: event.target.value })} />
        </label>
        <label className="slot-control">
          <span>Ranked Power Cap</span>
          <input
            min={45}
            max={100}
            type="number"
            value={rules.maxPower}
            onChange={(event) => setRules({ ...rules, maxPower: Number(event.target.value) })}
          />
        </label>
        <label className="slot-control">
          <span>Mythic Limit</span>
          <input
            min={0}
            max={3}
            type="number"
            value={rules.mythicLimit}
            onChange={(event) => setRules({ ...rules, mythicLimit: Number(event.target.value) })}
          />
        </label>
        <div className="rounded border border-[#ffffff14] bg-[#0d1117aa] p-3">
          <label className="flex items-center justify-between gap-3 text-sm font-semibold text-white">
            Require sigil
            <input
              checked={rules.requireSigil}
              type="checkbox"
              onChange={(event) => setRules({ ...rules, requireSigil: event.target.checked })}
            />
          </label>
          <label className="mt-3 flex items-center justify-between gap-3 text-sm font-semibold text-white">
            Ranked queue
            <input
              checked={rules.rankedQueue}
              type="checkbox"
              onChange={(event) => setRules({ ...rules, rankedQueue: event.target.checked })}
            />
          </label>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Stat label="Catalog traits" value={relicTraits.length.toString()} />
        <Stat label="Rare+ supply" value={rareSupply.toLocaleString()} />
        <Stat label="Current state" value={score.isValid ? "Mint-ready" : "Needs tuning"} />
      </div>

      <div className="mt-5 space-y-2 text-sm text-[#f8dca5]">
        <p className="readiness-line">createV1 instruction path imports from @obrera/mpl-core-kit-lib/generated.</p>
        <p className="readiness-line">Wallet-signed model uses connected wallet for payer, authority, owner, and update authority.</p>
        <p className="readiness-line">Local proof gallery records asset address and transaction signature after mint completion.</p>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-[#ffbf4d33] bg-[#260b1b] p-3">
      <p className="text-xs uppercase text-[#ffbf4d]">{label}</p>
      <strong className="mt-1 block text-xl text-white">{value}</strong>
    </div>
  );
}
