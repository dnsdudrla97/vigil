"use client";

import "@coinbase/onchainkit/styles.css";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { OnchainKitProvider } from "@coinbase/onchainkit";
import { farcasterMiniApp } from "@farcaster/miniapp-wagmi-connector";
import { useMemo } from "react";
import { WagmiProvider, createConfig, http } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";
import { APP_CONFIG } from "@/lib/appConfig";
import { baseAccount } from "@/lib/baseAccountConnector";

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  const absoluteLogoUrl = useMemo(() => {
    if (typeof window !== "undefined") return new URL(APP_CONFIG.iconUrl, window.location.origin).toString();
    return APP_CONFIG.iconUrl;
  }, []);

  const wagmiConfig = useMemo(
    () =>
      createConfig({
        chains: [base, baseSepolia],
        transports: {
          [base.id]: http(),
          [baseSepolia.id]: http(),
        },
        connectors: [
          farcasterMiniApp(),
          baseAccount({
            appName: APP_CONFIG.name,
            appLogoUrl: absoluteLogoUrl,
          }),
        ],
        ssr: true,
      }),
    [absoluteLogoUrl],
  );

  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <OnchainKitProvider
          chain={base}
          apiKey={process.env.NEXT_PUBLIC_ONCHAINKIT_API_KEY}
          config={{
            appearance: {
              name: APP_CONFIG.name,
              logo: absoluteLogoUrl,
              mode: "auto",
              theme: "base",
            },
            wallet: {
              display: "modal",
              preference: "all",
            },
          }}
          miniKit={{ enabled: true, autoConnect: false }}
        >
          {children}
        </OnchainKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
