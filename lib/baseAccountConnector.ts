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
};

type WalletConnectResponse = {
  accounts: Array<{ address: Address; capabilities: Record<string, unknown> }>;
  chainIds: string[];
};

export type BaseAccountParameters = {
  appName?: string;
  appLogoUrl?: string;
  preference?: unknown;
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

function parseWalletConnectResponse(value: unknown): WalletConnectResponse | null {
  if (!isRecord(value)) return null;

  const chainIdsRaw = Array.isArray(value.chainIds) ? value.chainIds : [];
  const chainIds = chainIdsRaw.filter((x): x is string => typeof x === "string");

  const accountsRaw = Array.isArray(value.accounts) ? value.accounts : [];
  const accounts = accountsRaw
    .map((account): WalletConnectResponse["accounts"][number] | null => {
      if (!isRecord(account)) return null;
      if (typeof account.address !== "string") return null;
      try {
        return {
          address: getAddress(account.address),
          capabilities: isRecord(account.capabilities) ? account.capabilities : {},
        };
      } catch {
        return null;
      }
    })
    .filter((x): x is WalletConnectResponse["accounts"][number] => x !== null);

  if (chainIds.length === 0) return null;
  return { accounts, chainIds };
}

export function baseAccount(parameters: BaseAccountParameters = {}) {
  let walletProvider: Eip1193Provider | undefined;
  let accountsChanged: ProviderListener | undefined;
  let chainChanged: ProviderListener | undefined;
  let disconnect: ProviderListener | undefined;

  return createConnector((config) => ({
    id: "baseAccount",
    name: "Base Account",
    rdns: "app.base.account",
    type: "baseAccount",
    async connect<withCapabilities extends boolean = false>(options: {
      chainId?: number;
      isReconnecting?: boolean;
      withCapabilities?: boolean | withCapabilities;
      capabilities?: Record<string, unknown>;
    } = {}) {
      try {
        const provider = (await this.getProvider()) as unknown as Eip1193Provider;
        const { chainId, withCapabilities, capabilities } = options;

        const targetChainId = chainId ?? config.chains[0]?.id;
        if (!targetChainId) throw new ChainNotConfiguredError();

        const response = await provider.request({
          method: "wallet_connect",
          params: [
            {
              capabilities: capabilities ?? {},
              chainIds: [
                numberToHex(targetChainId),
                ...config.chains
                  .filter((x) => x.id !== targetChainId)
                  .map((x) => numberToHex(x.id)),
              ],
            },
          ],
        });
        const parsedResponse = parseWalletConnectResponse(response);
        if (!parsedResponse) throw new Error("Unexpected wallet_connect response");

        const accounts = parsedResponse.accounts;
        let currentChainId = Number(parsedResponse.chainIds[0]);

        if (!accountsChanged) {
          accountsChanged = ((a: unknown) => {
            if (!Array.isArray(a) || a.some((x) => typeof x !== "string")) return;
            this.onAccountsChanged(a);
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

        if (chainId && currentChainId !== chainId) {
          const chain = await this.switchChain!({ chainId }).catch((error: unknown) => {
            if (getErrorCode(error) === UserRejectedRequestError.code) throw error;
            return { id: currentChainId };
          });
          currentChainId = typeof chain?.id === "number" ? chain.id : currentChainId;
        }

        const accountsResult = (withCapabilities ? accounts : accounts.map((account) => account.address)) as unknown as withCapabilities extends true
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
        const { createBaseAccountSDK } = await import("@base-org/account");
        const sdk = createBaseAccountSDK({
          ...parameters,
          appChainIds: config.chains.map((x) => x.id),
          preference,
        } as Parameters<typeof createBaseAccountSDK>[0]);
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
