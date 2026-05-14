import { getCreateV1Instruction } from "@obrera/mpl-core-kit-lib/generated";
import {
  address,
  appendTransactionMessageInstruction,
  createTransactionMessage,
  generateKeyPairSigner,
  getBase58Decoder,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
} from "@solana/kit";
import { type UiWalletAccount, useWalletUiSigner } from "@wallet-ui/react";
import { useCallback, useState } from "react";
import { createRelicForgeSolanaClient } from "@/solana/data-access/solana-client";
import type { MintProof, RelicMetadata } from "../util/relic-types";

export function useMintRelic(account: UiWalletAccount) {
  const transactionSigner = useWalletUiSigner({ account });
  const [isMinting, setIsMinting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const mintRelic = useCallback(
    async ({ metadata, metadataUri }: { metadata: RelicMetadata; metadataUri: string }): Promise<MintProof> => {
      setIsMinting(true);
      setError(null);
      try {
        const client = createRelicForgeSolanaClient();
        const asset = await generateKeyPairSigner();
        const { value: latestBlockhash } = await client.rpc.getLatestBlockhash({ commitment: "confirmed" }).send();
        const instruction = getCreateV1Instruction({
          asset,
          authority: transactionSigner,
          name: metadata.name,
          owner: address(account.address),
          payer: transactionSigner,
          updateAuthority: transactionSigner.address,
          uri: metadataUri,
        });
        const transactionMessage = pipe(
          createTransactionMessage({ version: "legacy" }),
          (message) => setTransactionMessageFeePayerSigner(transactionSigner, message),
          (message) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, message),
          (message) => appendTransactionMessageInstruction(instruction, message),
        );
        const signatureBytes = await signAndSendTransactionMessageWithSigners(transactionMessage);
        const txSignature = getBase58Decoder().decode(signatureBytes);

        return {
          assetAddress: asset.address,
          txSignature,
          metadataUri,
          relicName: metadata.name,
          forgedAt: new Date().toISOString(),
          walletAddress: account.address,
        };
      } catch (caught) {
        const message = caught instanceof Error ? caught.message : "Mint failed.";
        setError(message);
        throw caught;
      } finally {
        setIsMinting(false);
      }
    },
    [account, transactionSigner],
  );

  return { error, isMinting, mintRelic };
}
