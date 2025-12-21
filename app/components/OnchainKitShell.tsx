"use client";

import { Providers } from "@/app/providers";
import { ShareButton, type ScanSummary } from "./ShareButton";

type OnchainKitShellProps = {
  summary: ScanSummary | null;
};

export default function OnchainKitShell({ summary }: OnchainKitShellProps) {
  if (!summary) return null;
  return (
    <Providers>
      <ShareButton summary={summary} />
    </Providers>
  );
}
