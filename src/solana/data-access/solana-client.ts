import { createSolanaRpc, createSolanaRpcSubscriptions } from "@solana/kit";

export const DEVNET_RPC_URL = "https://api.devnet.solana.com";

export function createRelicForgeSolanaClient(rpcUrl = DEVNET_RPC_URL) {
  return {
    rpc: createSolanaRpc(rpcUrl),
    rpcSubscriptions: createSolanaRpcSubscriptions(rpcUrl.replace("https://", "wss://").replace("http://", "ws://")),
    rpcUrl,
  };
}

export type RelicForgeSolanaClient = ReturnType<typeof createRelicForgeSolanaClient>;
