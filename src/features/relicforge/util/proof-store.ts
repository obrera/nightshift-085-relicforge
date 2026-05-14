import type { MintProof } from "./relic-types";

const storageKey = "relicforge085.mintProofs";

export function readMintProofs(): MintProof[] {
  try {
    const raw = globalThis.localStorage?.getItem(storageKey);
    return raw ? (JSON.parse(raw) as MintProof[]) : [];
  } catch {
    return [];
  }
}

export function writeMintProofs(proofs: MintProof[]) {
  globalThis.localStorage?.setItem(storageKey, JSON.stringify(proofs.slice(0, 12)));
}

export function explorerTxUrl(signature: string) {
  return `https://explorer.solana.com/tx/${signature}?cluster=devnet`;
}

export function explorerAddressUrl(address: string) {
  return `https://explorer.solana.com/address/${address}?cluster=devnet`;
}
