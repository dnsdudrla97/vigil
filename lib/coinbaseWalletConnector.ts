import { ChainNotConfiguredError, createConnector } from "@wagmi/core";
import {
  SwitchChainError,
  UserRejectedRequestError,
  getAddress,
  numberToHex,
  type Address,
  type AddEthereumChainParameter,
} from "viem";

type ProviderRequestArgs = { method: string; params?: unknown };
type ProviderListener = (...args: unknown[]) => void;

type Eip1193Provider = {
  request: (args: ProviderRequestArgs) => Promise<unknown>;
  on: (event: string, listener: ProviderListener) => void;
  removeListener: (event: string, listener: ProviderListener) => void;
  disconnect: () => void;
  close?: () => void;
};

export type CoinbaseWalletParameters = {
  appName?: string;
  appLogoUrl?: string;
  preference?: unknown;
  version?: string;
  headlessMode?: boolean;
  [key: string]: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getErrorCode(error: unknown): number | undefined {
  if (!isRecord(error)) return undefined;
  const code = error.code;
  return typeof code === "number" ? code : undefined;
}

function asError(cause: unknown): Error {
  if (cause instanceof Error) return cause;
  if (typeof cause === "string") return new Error(cause);
  return new Error("Unknown error");
}

function buildPreference(value: unknown): Record<string, unknown> {
  if (typeof value === "string") return { options: value };
  if (isRecord(value)) {
    const options = typeof value.options === "string" ? value.options : "all";
    return { ...value, options };
  }
  return { options: "all" };
}

export function coinbaseWallet(parameters: CoinbaseWalletParameters = {}) {
  let walletProvider: Eip1193Provider | undefined;
  let accountsChanged: ProviderListener | undefined;
  let chainChanged: ProviderListener | undefined;
  let disconnect: ProviderListener | undefined;

  return createConnector((config) => ({
    id: "coinbaseWalletSDK",
    name: "Coinbase Wallet",
    rdns: "com.coinbase.wallet",
    type: "coinbaseWallet",
    async connect<withCapabilities extends boolean = false>(options: {
      chainId?: number;
      isReconnecting?: boolean;
      withCapabilities?: boolean | withCapabilities;
      instantOnboarding?: boolean;
    } = {}) {
      try {
        const provider = (await this.getProvider()) as unknown as Eip1193Provider;
        const { chainId, withCapabilities, instantOnboarding } = options;

        const accountsResponse = await provider.request({
          method: "eth_requestAccounts",
          params: instantOnboarding ? [{ onboarding: "instant" }] : [],
        });
        const accounts: Address[] = Array.isArray(accountsResponse)
          ? accountsResponse.filter((x): x is string => typeof x === "string").map((x) => getAddress(x))
          : [];

        if (!accountsChanged) {
          accountsChanged = ((a: unknown) => {
            if (!Array.isArray(a) || a.some((x) => typeof x !== "string")) return;
            this.onAccountsChanged(a as string[]);
          }).bind(this) as ProviderListener;
          provider.on("accountsChanged", accountsChanged);
        }
        if (!chainChanged) {
          chainChanged = ((c: unknown) => {
            if (typeof c !== "string") return;
            this.onChainChanged(c);
          }).bind(this) as ProviderListener;
          provider.on("chainChanged", chainChanged);
        }
        if (!disconnect) {
          disconnect = this.onDisconnect.bind(this) as ProviderListener;
          provider.on("disconnect", disconnect);
        }

        let currentChainId = await this.getChainId();
        if (chainId && currentChainId !== chainId) {
          const chain = await this.switchChain!({ chainId }).catch((error: unknown) => {
            if (getErrorCode(error) === UserRejectedRequestError.code) throw error;
            return { id: currentChainId };
          });
          currentChainId = typeof chain?.id === "number" ? chain.id : currentChainId;
        }

        const accountsResult = (
          withCapabilities ? accounts.map((address) => ({ address, capabilities: {} as Record<string, unknown> })) : accounts
        ) as unknown as withCapabilities extends true
          ? readonly { address: Address; capabilities: Record<string, unknown> }[]
          : readonly Address[];

        return { accounts: accountsResult, chainId: currentChainId };
      } catch (error: unknown) {
        if (error instanceof Error && /(user closed modal|accounts received is empty|user denied account|request rejected)/i.test(error.message)) {
          throw new UserRejectedRequestError(error);
        }
        throw error;
      }
    },
    async disconnect() {
      const provider = (await this.getProvider()) as unknown as Eip1193Provider;
      if (accountsChanged) {
        provider.removeListener("accountsChanged", accountsChanged);
        accountsChanged = undefined;
      }
      if (chainChanged) {
        provider.removeListener("chainChanged", chainChanged);
        chainChanged = undefined;
      }
      if (disconnect) {
        provider.removeListener("disconnect", disconnect);
        disconnect = undefined;
      }
      provider.disconnect();
      provider.close?.();
    },
    async getAccounts() {
      const provider = (await this.getProvider()) as unknown as Eip1193Provider;
      const accounts = await provider.request({ method: "eth_accounts" });
      if (!Array.isArray(accounts)) return [];
      return accounts.filter((x): x is string => typeof x === "string").map((x) => getAddress(x));
    },
    async getChainId() {
      const provider = (await this.getProvider()) as unknown as Eip1193Provider;
      const chainId = await provider.request({ method: "eth_chainId" });
      return typeof chainId === "string" ? Number(chainId) : 0;
    },
    async getProvider() {
      if (!walletProvider) {
        const preference = buildPreference(parameters.preference);
        const { createCoinbaseWalletSDK } = await import("@coinbase/wallet-sdk");
        const sdk = createCoinbaseWalletSDK({
          ...parameters,
          appChainIds: config.chains.map((x) => x.id),
          preference,
        } as Parameters<typeof createCoinbaseWalletSDK>[0]);
        walletProvider = sdk.getProvider() as unknown as Eip1193Provider;
      }
      return walletProvider;
    },
    async isAuthorized() {
      try {
        const accounts = await this.getAccounts();
        return !!accounts.length;
      } catch {
        return false;
      }
    },
    async switchChain({
      addEthereumChainParameter,
      chainId,
    }: {
      chainId: number;
      addEthereumChainParameter?: Partial<Omit<AddEthereumChainParameter, "chainId">>;
    }) {
      const chain = config.chains.find((chain) => chain.id === chainId);
      if (!chain) throw new SwitchChainError(new ChainNotConfiguredError());

      const provider = (await this.getProvider()) as unknown as Eip1193Provider;
      try {
        await provider.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: numberToHex(chain.id) }],
        });
        return chain;
      } catch (error: unknown) {
        if (getErrorCode(error) === 4902) {
          try {
            const blockExplorerUrls = addEthereumChainParameter?.blockExplorerUrls?.length
              ? addEthereumChainParameter.blockExplorerUrls
              : chain.blockExplorers?.default.url
                ? [chain.blockExplorers.default.url]
                : [];
            const rpcUrls = addEthereumChainParameter?.rpcUrls?.length
              ? addEthereumChainParameter.rpcUrls
              : [chain.rpcUrls.default?.http[0] ?? ""];
            const addEthereumChain = {
              blockExplorerUrls,
              chainId: numberToHex(chainId),
              chainName: addEthereumChainParameter?.chainName ?? chain.name,
              iconUrls: addEthereumChainParameter?.iconUrls,
              nativeCurrency: addEthereumChainParameter?.nativeCurrency ?? chain.nativeCurrency,
              rpcUrls,
            };
            await provider.request({
              method: "wallet_addEthereumChain",
              params: [addEthereumChain],
            });
            return chain;
          } catch (error: unknown) {
            throw new UserRejectedRequestError(asError(error));
          }
        }
        throw new SwitchChainError(asError(error));
      }
    },
    onAccountsChanged(accounts: string[]) {
      if (accounts.length === 0) this.onDisconnect();
      else config.emitter.emit("change", { accounts: accounts.map((x) => getAddress(x)) });
    },
    onChainChanged(chain: string) {
      const chainId = Number(chain);
      config.emitter.emit("change", { chainId });
    },
    async onDisconnect(_error?: Error) {
      config.emitter.emit("disconnect");
      const provider = (await this.getProvider()) as unknown as Eip1193Provider;
      if (accountsChanged) {
        provider.removeListener("accountsChanged", accountsChanged);
        accountsChanged = undefined;
      }
      if (chainChanged) {
        provider.removeListener("chainChanged", chainChanged);
        chainChanged = undefined;
      }
      if (disconnect) {
        provider.removeListener("disconnect", disconnect);
        disconnect = undefined;
      }
    },
  }));
}
