import { useSignMessage } from "@solana/react";
import type { UiWalletAccount } from "@wallet-ui/react";
import { useCallback } from "react";
import type { RelicMetadata, RelicScore } from "../util/relic-types";

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return globalThis.btoa(binary);
}

export interface SignedReadiness {
  message: string;
  signature: string;
  signedAt: string;
}

export function useSignRelicReadiness(account: UiWalletAccount) {
  const signMessage = useSignMessage(account);

  return useCallback(
    async ({ metadata, score }: { metadata: RelicMetadata; score: RelicScore }): Promise<SignedReadiness> => {
      const signedAt = new Date().toISOString();
      const message = JSON.stringify({
        domain: "relicforge085.colmena.dev",
        statement: "Sign in with Solana to prepare this player-owned relic loadout for MPL Core minting.",
        wallet: account.address,
        loadoutHash: metadata.properties.loadoutHash,
        relic: metadata.name,
        score,
        signedAt,
      });
      const { signature } = await signMessage({ message: new TextEncoder().encode(message) });
      return { message, signature: bytesToBase64(signature), signedAt };
    },
    [account, signMessage],
  );
}
