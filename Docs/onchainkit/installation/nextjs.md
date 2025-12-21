# Next.js Installation · OnchainKit

> Install OnchainKit using Next.js

Install and configure OnchainKit with Next.js.
If you are integrating OnchainKit into an existing project,
skip to the [OnchainKit installation](#install-onchainkit).

<Steps>
  <Step title="Install Next.js">
    Create a new Next.js project by using the Next.js CLI.
    More information about Next.js can be found [here](https://nextjs.org/docs/getting-started/installation).

    ```bash npm theme={null}
    npx create-next-app@14
    ```

    During the setup process you will encounter multiple prompts.
    Make sure you enable TypeScript, ESLint, and Tailwind CSS.
  </Step>

  <Step title="Install OnchainKit">
    Install OnchainKit in your project.

    <CodeGroup>
      ```bash npm theme={null}
      npm install @coinbase/onchainkit
      ```

      ```bash yarn theme={null}
      yarn add @coinbase/onchainkit
      ```

      ```bash pnpm theme={null}
      pnpm add @coinbase/onchainkit
      ```

      ```bash bun theme={null}
      bun add @coinbase/onchainkit
      ```
    </CodeGroup>
  </Step>

  <Step title="Get Your Client API Key">
    Get your [Client API Key](https://portal.cdp.coinbase.com/projects/api-keys/client-key) from Coinbase Developer Platform.

    <Frame>
      <img alt="OnchainKit copy Client API Key" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-api-key-guide.png?fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=2393d07a856206841ace84df99e64f60" height="364" data-og-width="3484" data-og-height="1050" data-path="images/onchainkit/copy-api-key-guide.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-api-key-guide.png?w=280&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=b4bdef08d8d16ed8933fa6b49d3bd8aa 280w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-api-key-guide.png?w=560&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=cd8133eeadfa06ce717476d7988358e8 560w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-api-key-guide.png?w=840&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=61e4db01e165e5a82ab35713b7369035 840w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-api-key-guide.png?w=1100&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=d077fa87111cc4b3a7b0aa42aeea9939 1100w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-api-key-guide.png?w=1650&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=778d20f39e5b3529b7b58175561734b5 1650w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/copy-api-key-guide.png?w=2500&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=519d39fceb236ca873bd664caab91ebe 2500w" />
    </Frame>

    Create a `.env` file in your project's root directory.

    <Frame>
      <img alt="OnchainKit define Client API Key" src="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/getting-started-create-env-file.png?fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=4f1d6e2db004ff8d1adf421476262bf5" width="250" loading="lazy" data-og-width="722" data-og-height="544" data-path="images/onchainkit/getting-started-create-env-file.png" data-optimize="true" data-opv="3" srcset="https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/getting-started-create-env-file.png?w=280&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=7bcfc096f4cb27ef895a8faa608f2a88 280w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/getting-started-create-env-file.png?w=560&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=665cd0d1f61c0bbf63be4c0f979c8fac 560w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/getting-started-create-env-file.png?w=840&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=8987e7ace6fcaa5d14192d7bb0b3b894 840w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/getting-started-create-env-file.png?w=1100&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=de8f6f2b7fba21c89b2046c1c4b977bb 1100w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/getting-started-create-env-file.png?w=1650&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=f5181170416a92732eec16e06aba4c93 1650w, https://mintcdn.com/base-a060aa97/-q4fo0uzIfxlH3Wn/images/onchainkit/getting-started-create-env-file.png?w=2500&fit=max&auto=format&n=-q4fo0uzIfxlH3Wn&q=85&s=b1ef35160eb274dd549f7fb94536e1a5 2500w" />
    </Frame>

    Add your Client API Key to the `.env` file:

    ```tsx .env theme={null}
    NEXT_PUBLIC_ONCHAINKIT_API_KEY=YOUR_CLIENT_API_KEY;
    ```
  </Step>

  <Step title="Add Providers">
    Create a `providers.tsx` file. Add `OnchainKitProvider` with your desired config.

    Under the hood, OnchainKit will create our recommended Wagmi and QueryClient
    providers. If you wish to customize these providers, check out [Custom
    Supplemental Providers](/onchainkit/config/supplemental-providers).

    ```tsx providers.tsx theme={null}
    // @noErrors: 2307 2580 2339 - cannot find 'process', cannot find './wagmi', cannot find 'import.meta'
    'use client';

    import type { ReactNode } from 'react';
    import { OnchainKitProvider } from '@coinbase/onchainkit';
    import { base } from 'wagmi/chains'; // add baseSepolia for testing // [!code ++]

    export function Providers(props: { children: ReactNode }) {
      return (
        <OnchainKitProvider
          apiKey={process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY} // [!code ++]
          chain={base} // add baseSepolia for testing // [!code ++]
        >
          {props.children}
        </OnchainKitProvider>
      );
    }
    ```
  </Step>

  <Step title="Wrap your app with <Providers />">
    After the setup, wrap your app with the above `<Providers />` component.

    ```javascript app.tsx theme={null}
    import './globals.css';
    import { Providers } from './providers'; // [!code ++]

    export default function RootLayout({
      children,
    }: Readonly<{
      children: React.ReactNode,
    }>) {
      return (
        <html lang="en">
          <body>
            <Providers> 
              {children}
            </Providers>
          </body>
        </html>
      );
    }
    ```
  </Step>

  <Step title="Add Styles">
    OnchainKit components come with pre-configured styles. To include these styles in your project, add the following import statement at the top of this file:

    ```javascript  theme={null}
    import '@coinbase/onchainkit/styles.css';
    ```

    For example, if you're using Next.js with the app router, your `app/layout.tsx` might look like this:

    ```tsx layout.tsx theme={null}
    import '@coinbase/onchainkit/styles.css'; // [!code ++]
    import './globals.css';
    import type { Metadata } from 'next';
    import { Inter } from 'next/font/google';
    import { headers } from 'next/headers';
    import { type ReactNode } from 'react';
    import { cookieToInitialState } from 'wagmi';

    import { getConfig } from '../wagmi';
    import { Providers } from './providers';

    const inter = Inter({ subsets: ['latin'] });

    export const metadata: Metadata = {
      title: 'Create Wagmi',
      description: 'Generated by create-wagmi',
    };

    export default function RootLayout(props: { children: ReactNode }) {
      const initialState = cookieToInitialState(
        getConfig(),
        headers().get('cookie')
      );
      return (
        <html lang="en">
          <body className={inter.className}>
            <Providers initialState={initialState}>{props.children}</Providers>
          </body>
        </html>
      );
    }
    ```

    This ensures that the OnchainKit styles are loaded and applied to your entire application.

    * For Tailwind CSS users, check out our [Tailwind Integration Guide](/onchainkit/guides/tailwind).

    * Update the appearance of components by using our built-in themes or crafting your own custom theme.
      Explore the possibilities in our [Theming Guide](/onchainkit/guides/themes).
  </Step>
</Steps>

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
