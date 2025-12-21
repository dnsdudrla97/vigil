# Supplemental Providers · OnchainKit

> Customize the Wagmi and QueryClient providers

Under the hood, OnchainKit will create our recommended Wagmi and QueryClient
providers. If you wish to customize the providers, you can do so by creating
these providers with your own configuration.

For example, the following code creates custom Wagmi and QueryClient providers:

<CodeGroup>
  ```tsx wagmi.ts theme={null}
  // @noErrors: 2554
  import { http, cookieStorage, createConfig, createStorage } from 'wagmi';
  import { base } from 'wagmi/chains'; // add baseSepolia for testing // [!code ++]
  import { coinbaseWallet } from 'wagmi/connectors';

  export function getConfig() {
    return createConfig({
      chains: [base], // add baseSepolia for testing // [!code ++]
      connectors: [
        coinbaseWallet({
          appName: 'OnchainKit',
          preference: 'smartWalletOnly',
          version: '4',
        }),
      ],
      storage: createStorage({
        storage: cookieStorage,
      }),
      ssr: true,
      transports: {
        [base.id]: http(), // add baseSepolia for testing // [!code ++]
      },
    });
  }

  declare module 'wagmi' {
    interface Register {
      config: ReturnType<typeof getConfig>;
    }
  }
  ```

  ```tsx providers.tsx theme={null}
  // @noErrors: 2307 2580 2339 2554 - cannot find 'process', cannot find './wagmi', cannot find 'import.meta'
  import { OnchainKitProvider } from '@coinbase/onchainkit';
  import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
  import { base } from 'wagmi/chains'; // add baseSepolia for testing // [!code ++]
  import { type ReactNode, useState } from 'react';
  import { type State, WagmiProvider } from 'wagmi';

  import { getConfig } from '@/wagmi'; // your import path may vary // [!code ++]

  export function Providers(props: {
    children: ReactNode;
    initialState?: State;
  }) {
    const [config] = useState(() => getConfig());
    const [queryClient] = useState(() => new QueryClient());
    const apiKey = // [!code ++]
      typeof window !== 'undefined' // [!code ++]
        ? window.ENV?.PUBLIC_ONCHAINKIT_API_KEY // [!code ++]
        : undefined; // [!code ++]

    return (
      <WagmiProvider config={config} initialState={props.initialState}>
        <QueryClientProvider client={queryClient}>
          <OnchainKitProvider
            apiKey={apiKey} // [!code ++]
            chain={base} // add baseSepolia for testing // [!code ++]
          >
            {props.children}
          </OnchainKitProvider>
        </QueryClientProvider>
      </WagmiProvider>
    );
  }
  ```
</CodeGroup>

## Start building!

Explore our ready-to-use onchain components:

* [**`Identity`**](/onchainkit/identity/identity) – Show [Basenames](/onchainkit/identity/identity), [avatars](/onchainkit/identity/avatar), [badges](/onchainkit/identity/badge), and [addresses](/onchainkit/identity/address).
* [**`Wallet`**](/onchainkit/wallet/wallet) – Create or connect wallets with [Connect Wallet](/onchainkit/wallet/wallet).
* [**`Transaction`**](/onchainkit/transaction/transaction) – Handle [transactions](/onchainkit/transaction/transaction) using EOAs or Smart Wallets.
* [**`Checkout`**](/onchainkit/checkout/checkout) – Integrate USDC [checkout](/onchainkit/checkout/checkout) flows with ease.
* [**`Fund`**](/onchainkit/fund/fund-button) – Create a [funding](/onchainkit/fund/fund-button) flow to onboard users.
* [**`Tokens`**](/onchainkit/token/token-chip) – Search and display [tokens](/onchainkit/token/token-chip) with various components.
* [**`Swap`**](/onchainkit/swap/swap) – Enable [token swaps](/onchainkit/swap/swap) in your app.
* [**`Mint`**](/onchainkit/mint/nft-mint-card) – [View](/onchainkit/mint/nft-mint-card) and [Mint](/onchainkit/mint/nft-mint-card) NFTs in your app.


---

> To find navigation and other pages in this documentation, fetch the llms.txt file at: https://docs.base.org/llms.txt
