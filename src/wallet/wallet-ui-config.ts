import { createSolanaDevnet, createSolanaLocalnet } from "@wallet-ui/core";
import { createWalletUiConfig } from "@wallet-ui/react";

export function createRelicForgeWalletConfig() {
  return createWalletUiConfig({
    clusters: [
      createSolanaDevnet({ label: "Devnet forge", url: "https://api.devnet.solana.com" }),
      createSolanaLocalnet({ label: "Local validator", url: "http://127.0.0.1:8899" }),
    ],
  });
}
