import { WalletUi } from "@wallet-ui/react";
import { useMemo } from "react";
import { RelicForgeFeature } from "@/features/relicforge/ui/RelicForgeFeature";
import { createRelicForgeWalletConfig } from "@/wallet/wallet-ui-config";

export function App() {
  const walletConfig = useMemo(() => createRelicForgeWalletConfig(), []);

  return (
    <WalletUi config={walletConfig}>
      <RelicForgeFeature />
    </WalletUi>
  );
}
