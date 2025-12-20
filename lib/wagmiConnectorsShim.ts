import { injected, mock } from "@wagmi/core";

export { injected, mock };
export { baseAccount } from "./baseAccountConnector";
export { coinbaseWallet } from "./coinbaseWalletConnector";

export function metaMask(_parameters?: unknown) {
  return injected({ target: "metaMask" });
}

(metaMask as typeof metaMask & { type: string }).type = "metaMask";
