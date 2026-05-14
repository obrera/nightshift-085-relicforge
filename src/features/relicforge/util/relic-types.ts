export type TraitSlot = "core" | "weapon" | "armor" | "sigil" | "mod";

export type Rarity = "common" | "uncommon" | "rare" | "mythic";

export interface RelicTrait {
  id: string;
  slot: TraitSlot;
  name: string;
  rarity: Rarity;
  power: number;
  supplyCap: number;
  tags: string[];
  conflicts: string[];
  seasonLegal: boolean;
}

export type RelicSelection = Record<TraitSlot, string>;

export interface SeasonRules {
  seasonName: string;
  maxPower: number;
  mythicLimit: number;
  requireSigil: boolean;
  rankedQueue: boolean;
}

export interface RelicScore {
  power: number;
  rarityScore: number;
  rarityTier: Rarity;
  warnings: string[];
  conflicts: string[];
  isValid: boolean;
}

export interface RelicMetadata {
  name: string;
  symbol: "RFG";
  description: string;
  image: string;
  external_url: string;
  attributes: Array<{ trait_type: string; value: string | number }>;
  properties: {
    category: "player-owned-game-relic";
    loadoutHash: string;
    season: string;
    portability: "owner-controlled";
    gameUtility: string[];
  };
}

export interface MintProof {
  assetAddress: string;
  txSignature: string;
  metadataUri: string;
  relicName: string;
  forgedAt: string;
  walletAddress: string;
}
