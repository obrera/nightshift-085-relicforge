import { defaultSeasonRules, relicTraits, traitSlots } from "./relic-catalog";
import type { RelicMetadata, RelicScore, RelicSelection, RelicTrait, SeasonRules } from "./relic-types";

const rarityWeights = {
  common: 1,
  uncommon: 2,
  rare: 4,
  mythic: 7,
} as const;

export function createDefaultSelection(): RelicSelection {
  return {
    core: "core-ember",
    weapon: "weapon-rail",
    armor: "armor-ash",
    sigil: "sigil-sun",
    mod: "mod-chain",
  };
}

export function getTrait(id: string): RelicTrait {
  const trait = relicTraits.find((candidate) => candidate.id === id);
  if (!trait) {
    throw new Error(`Unknown relic trait: ${id}`);
  }
  return trait;
}

export function selectedTraits(selection: RelicSelection) {
  return traitSlots.map((slot) => getTrait(selection[slot]));
}

export function scoreRelic(selection: RelicSelection, rules: SeasonRules = defaultSeasonRules): RelicScore {
  const traits = selectedTraits(selection);
  const ids = new Set(traits.map((trait) => trait.id));
  const conflicts = traits.flatMap((trait) =>
    trait.conflicts.filter((conflictId) => ids.has(conflictId)).map((conflictId) => `${trait.name} conflicts with ${getTrait(conflictId).name}`),
  );
  const power = traits.reduce((total, trait) => total + trait.power, 0);
  const rarityScore = traits.reduce((total, trait) => total + rarityWeights[trait.rarity], 0);
  const mythics = traits.filter((trait) => trait.rarity === "mythic").length;
  const illegal = traits.filter((trait) => !trait.seasonLegal).map((trait) => `${trait.name} is disabled for this season`);
  const warnings = [
    ...(power > rules.maxPower ? [`Power ${power} exceeds ranked cap ${rules.maxPower}`] : []),
    ...(mythics > rules.mythicLimit ? [`${mythics} mythic traits selected; season allows ${rules.mythicLimit}`] : []),
    ...(rules.requireSigil && !selection.sigil ? ["A sigil is required for ranked loadouts"] : []),
    ...illegal,
  ];

  return {
    power,
    rarityScore,
    rarityTier: rarityScore >= 18 ? "mythic" : rarityScore >= 13 ? "rare" : rarityScore >= 8 ? "uncommon" : "common",
    warnings,
    conflicts,
    isValid: warnings.length === 0 && conflicts.length === 0,
  };
}

export function createMetadata(selection: RelicSelection, rules: SeasonRules, walletAddress = "unconnected"): RelicMetadata {
  const traits = selectedTraits(selection);
  const score = scoreRelic(selection, rules);
  const name = `RelicForge Loadout: ${traits[0].name.split(" ")[0]} ${traits[1].name.split(" ")[0]}`;
  const loadoutHash = createLoadoutHash(selection, rules.seasonName, walletAddress);

  return {
    name,
    symbol: "RFG",
    description:
      "A player-owned MPL Core relic proof for a portable game loadout. The owner controls the asset and can present it to game servers as verified gear state.",
    image: "https://relicforge085.colmena.dev/relicforge-og.svg",
    external_url: "https://relicforge085.colmena.dev",
    attributes: [
      ...traits.map((trait) => ({ trait_type: trait.slot, value: trait.name })),
      { trait_type: "Power", value: score.power },
      { trait_type: "Rarity Tier", value: score.rarityTier },
      { trait_type: "Season", value: rules.seasonName },
      { trait_type: "Owner Binding", value: walletAddress },
    ],
    properties: {
      category: "player-owned-game-relic",
      loadoutHash,
      season: rules.seasonName,
      portability: "owner-controlled",
      gameUtility: ["ranked loadout verification", "portable relic ownership proof", "market-visible trait composition"],
    },
  };
}

export function createMetadataUri(metadata: RelicMetadata) {
  const json = JSON.stringify(metadata);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return `data:application/json;base64,${globalThis.btoa(binary)}`;
}

export function createLoadoutHash(selection: RelicSelection, seasonName: string, walletAddress: string) {
  const source = `${seasonName}:${walletAddress}:${traitSlots.map((slot) => selection[slot]).join("|")}`;
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `rfg-${(hash >>> 0).toString(16).padStart(8, "0")}`;
}
