"use client";

import { useEffect } from "react";
import { useMiniKit } from "@coinbase/onchainkit/minikit";
import { Providers } from "@/app/providers";

function MiniKitReady() {
  const { isFrameReady, setFrameReady } = useMiniKit();

  useEffect(() => {
    if (!isFrameReady) setFrameReady();
  }, [isFrameReady, setFrameReady]);

  return null;
}

export default function MiniKitReadyShell() {
  return (
    <Providers>
      <MiniKitReady />
    </Providers>
  );
}
