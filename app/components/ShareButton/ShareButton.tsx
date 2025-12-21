"use client";

import { useComposeCast } from "@coinbase/onchainkit/minikit";
import { useCallback, useMemo, useState, useRef, useEffect } from "react";
import styles from "./ShareButton.module.css";

export type ScanSummary = {
  input: string;
  source: "direct" | "base_app";
  baseAppUrl?: string;
  origin: string;
  manifestUrl: string;
  manifestType: "miniapp" | "frame" | "unknown";
  homeUrl?: string;
  profile?: {
    name?: string;
    iconUrl?: string;
    heroImageUrl?: string;
    imageUrl?: string;
    ogImageUrl?: string;
    screenshotUrls: string[];
    requiredChains: string[];
    requiredCapabilities: string[];
  };
  score: number;
  level: "low" | "medium" | "high" | "critical";
  checks: {
    id: string;
    title: string;
    level: "pass" | "warn" | "fail";
    detail?: string;
    points: number;
  }[];
};

type ShareButtonProps = {
  summary: ScanSummary;
  className?: string;
};

type AppEnvironment = "base-app" | "warpcast" | "browser";

function resolveHttpUrl(value: string, base: string): string | null {
  try {
    const url = new URL(value, base);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
    return null;
  } catch {
    return null;
  }
}

// Detect app environment from User-Agent
function detectAppEnvironment(): AppEnvironment {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return "browser";
  }
  
  const ua = navigator.userAgent.toLowerCase();
  
  // Base App detection (Coinbase Wallet / Base App)
  if (ua.includes("coinbase") || ua.includes("base.app") || ua.includes("baseapp")) {
    return "base-app";
  }
  
  // Warpcast detection
  if (ua.includes("warpcast") || ua.includes("farcaster")) {
    return "warpcast";
  }
  
  return "browser";
}

export default function ShareButton({ summary, className }: ShareButtonProps) {
  const { composeCast } = useComposeCast();
  const [isSharing, setIsSharing] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [customMessage, setCustomMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [appEnv, setAppEnv] = useState<AppEnvironment>("browser");
  const [imageStatus, setImageStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Detect environment on mount
  useEffect(() => {
    setAppEnv(detectAppEnvironment());
  }, []);

  // Prepare share data
  const shareData = useMemo(() => {
    const profile = summary.profile;
    const appName = profile?.name || "Unknown App";
    const origin = summary.origin;

    // Calculate check counts
    const fails = summary.checks.filter((c) => c.level === "fail").length;
    const warns = summary.checks.filter((c) => c.level === "warn").length;
    const passes = summary.checks.filter((c) => c.level === "pass").length;

    // High-risk capabilities
    const highRiskCaps = [
      "actions.sendToken",
      "actions.swapToken",
      "wallet.getEthereumProvider",
      "wallet_sendCalls",
      "eth_sendTransaction",
      "eth_signTypedData_v4",
      "personal_sign",
    ];
    const highRiskCount = profile?.requiredCapabilities?.filter((cap) =>
      highRiskCaps.some((hr) => cap.includes(hr))
    ).length || 0;

    // Chain labels
    const chainLabels: Record<string, string> = {
      "eip155:1": "Ethereum",
      "eip155:8453": "Base",
      "eip155:84532": "Base Sepolia",
      "eip155:10": "Optimism",
      "eip155:42161": "Arbitrum",
      "eip155:137": "Polygon",
    };
    const chains = profile?.requiredChains?.map((c) => chainLabels[c] || c.replace("eip155:", "")).join(", ") || "";

    // Resolve asset URLs
    const heroCandidate =
      profile?.heroImageUrl ?? profile?.imageUrl ?? profile?.ogImageUrl ?? profile?.screenshotUrls?.[0];
    const heroUrl = heroCandidate ? resolveHttpUrl(heroCandidate, origin) : "";
    const iconUrl = profile?.iconUrl ? resolveHttpUrl(profile.iconUrl, origin) : "";

    // Build share image URL
    const params = new URLSearchParams({
      name: appName,
      origin: origin,
      score: String(summary.score),
      level: summary.level,
      fails: String(fails),
      warns: String(warns),
      passes: String(passes),
      chains: chains,
      highRiskCaps: String(highRiskCount),
      heroUrl: heroUrl || "",
      iconUrl: iconUrl || "",
    });

    const shareImageUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/api/share-image?${params.toString()}`;

    // Risk emoji
    const riskEmoji = 
      summary.level === "critical" ? "🚨" :
      summary.level === "high" ? "⚠️" :
      summary.level === "medium" ? "⚡" : "✅";

    // Compose text
    const riskLabel = summary.level.charAt(0).toUpperCase() + summary.level.slice(1);
    const defaultText = `${riskEmoji} Scanned "${appName}" with Vigil\n\n📊 Risk: ${riskLabel} (${summary.score}/100)\n❌ ${fails} fails · ⚠️ ${warns} warns · ✅ ${passes} passes\n\n🔍 Scan before you open.`;

    return {
      appName,
      defaultText,
      appUrl: summary.baseAppUrl || summary.origin,
      shareImageUrl,
      riskLabel,
      riskEmoji,
      fails,
      warns,
      passes,
      iconUrl,
    };
  }, [summary]);

  const imageLoading = imageStatus === "loading" || imageStatus === "idle";
  const imageError = imageStatus === "error";

  // Prefetch share image when scan results are ready
  useEffect(() => {
    if (!shareData.shareImageUrl) {
      setImageStatus("idle");
      return;
    }

    let canceled = false;
    setImageStatus("loading");

    const img = new Image();
    img.onload = () => {
      if (!canceled) setImageStatus("ready");
    };
    img.onerror = () => {
      if (!canceled) setImageStatus("error");
    };
    img.src = shareData.shareImageUrl;

    return () => {
      canceled = true;
    };
  }, [shareData.shareImageUrl]);

  // Focus textarea when preview opens
  useEffect(() => {
    if (showPreview && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [showPreview]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && showPreview) {
        setShowPreview(false);
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [showPreview]);

  const handleOpenPreview = useCallback(() => {
    setCustomMessage("");
    setCopied(false);
    setShowPreview(true);
    if (imageStatus === "error" || imageStatus === "idle") {
      setImageStatus("loading");
    }
  }, [imageStatus]);

  const handleClosePreview = useCallback(() => {
    setShowPreview(false);
    setCustomMessage("");
    setCopied(false);
  }, []);

  // Build share text
  const getShareText = useCallback(() => {
    const finalText = customMessage.trim()
      ? `${customMessage.trim()}\n\n${shareData.defaultText}`
      : shareData.defaultText;
    return `${finalText}\n\n${shareData.appUrl}`;
  }, [customMessage, shareData]);

  // Copy to clipboard
  const handleCopy = useCallback(async () => {
    try {
      const shareText = getShareText();
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  }, [getShareText]);

  // Share via composeCast or Warpcast
  const handleConfirmShare = useCallback(async () => {
    if (isSharing) return;
    setIsSharing(true);

    try {
      // Build final text with custom message if provided
      const finalText = customMessage.trim()
        ? `${customMessage.trim()}\n\n${shareData.defaultText}`
        : shareData.defaultText;

      // Include both the app URL and the share image
      const embeds: [string, string] = [shareData.appUrl, shareData.shareImageUrl];

      // Check if we're in Base App environment and composeCast is available
      if (appEnv === "base-app" && composeCast) {
        await composeCast({
          text: finalText,
          embeds,
        });
        setShowPreview(false);
        setCustomMessage("");
      } else if (appEnv === "warpcast") {
        // In Warpcast, try composeCast first
        if (composeCast) {
          await composeCast({
            text: finalText,
            embeds,
          });
        } else {
          // Warpcast deep link - add both embeds
          const warpcastUrl = `https://warpcast.com/~/compose?text=${encodeURIComponent(finalText)}&embeds[]=${encodeURIComponent(shareData.appUrl)}&embeds[]=${encodeURIComponent(shareData.shareImageUrl)}`;
          window.open(warpcastUrl, "_blank", "noopener,noreferrer");
        }
        setShowPreview(false);
        setCustomMessage("");
      } else {
        // Browser fallback: Open Warpcast web with both embeds
        const warpcastUrl = `https://warpcast.com/~/compose?text=${encodeURIComponent(finalText)}&embeds[]=${encodeURIComponent(shareData.appUrl)}&embeds[]=${encodeURIComponent(shareData.shareImageUrl)}`;
        window.open(warpcastUrl, "_blank", "noopener,noreferrer");
        setShowPreview(false);
        setCustomMessage("");
      }
    } catch (error) {
      console.error("Failed to share:", error);
      
      // Ultimate fallback: try to open Warpcast even on error
      try {
        const finalText = customMessage.trim()
          ? `${customMessage.trim()}\n\n${shareData.defaultText}`
          : shareData.defaultText;
        const warpcastUrl = `https://warpcast.com/~/compose?text=${encodeURIComponent(finalText)}&embeds[]=${encodeURIComponent(shareData.appUrl)}&embeds[]=${encodeURIComponent(shareData.shareImageUrl)}`;
        window.open(warpcastUrl, "_blank", "noopener,noreferrer");
        setShowPreview(false);
        setCustomMessage("");
      } catch {
        // Silently fail
      }
    } finally {
      setIsSharing(false);
    }
  }, [composeCast, shareData, customMessage, isSharing, appEnv]);

  const getRiskBadgeClass = () => {
    switch (summary.level) {
      case "critical":
      case "high":
        return styles.riskHigh;
      case "medium":
        return styles.riskMedium;
      default:
        return styles.riskLow;
    }
  };

  return (
    <>
      <button
        className={`${styles.shareButton} ${className || ""}`}
        onClick={handleOpenPreview}
        type="button"
        aria-label="Share scan results"
      >
        <svg
          className={styles.shareIcon}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
        </svg>
        <span className={styles.shareText}>Share</span>
      </button>

      {/* Share Preview Modal */}
      {showPreview && (
        <div className={styles.modalOverlay} onClick={handleClosePreview}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleRow}>
                <h3 className={styles.modalTitle}>Share to Base</h3>
                <span className={`${styles.previewRiskBadge} ${getRiskBadgeClass()}`}>
                  {shareData.riskLabel}
                </span>
              </div>
              <button
                className={styles.modalClose}
                onClick={handleClosePreview}
                type="button"
                aria-label="Close"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Custom Message Input */}
            <div className={styles.modalBody}>
              <label className={styles.inputLabel}>
                Add your message <span className={styles.optional}>(optional)</span>
              </label>
              <textarea
                ref={textareaRef}
                className={styles.customInput}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Write something about this scan..."
                maxLength={280}
                rows={3}
              />
              <div className={styles.charCount}>
                {customMessage.length}/280
              </div>

              {/* Share Image Preview */}
              <div className={styles.previewLabel}>Preview</div>
              <div className={styles.previewImageContainer}>
                {imageLoading && !imageError && (
                  <div className={styles.imageLoading}>
                    <span className={styles.spinner} />
                    <span>Generating preview...</span>
                  </div>
                )}
                {imageError && (
                  <div className={styles.imageError}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    <span>Failed to load preview</span>
                  </div>
                )}
                <img 
                  src={shareData.shareImageUrl} 
                  alt="Share preview"
                  className={`${styles.previewImage} ${imageLoading ? styles.imageHidden : ""}`}
                  onLoad={() => setImageStatus("ready")}
                  onError={() => {
                    setImageStatus("error");
                  }}
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className={styles.modalFooter}>
              {/* Copy Button - always visible */}
              <button
                className={`${styles.copyButton} ${copied ? styles.copyButtonSuccess : ""}`}
                onClick={handleCopy}
                type="button"
                aria-label="Copy to clipboard"
              >
                {copied ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                    Copy
                  </>
                )}
              </button>

              {/* Share Button */}
              <button
                className={styles.confirmButton}
                onClick={handleConfirmShare}
                disabled={isSharing}
                type="button"
              >
                {isSharing ? (
                  <>
                    <span className={styles.spinner} />
                    Sharing...
                  </>
                ) : appEnv === "base-app" ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <rect x="3" y="3" width="8" height="8" rx="1" />
                    </svg>
                    Share to Base
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="18" cy="5" r="3" />
                      <circle cx="6" cy="12" r="3" />
                      <circle cx="18" cy="19" r="3" />
                      <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                      <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                    Share to Warpcast
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
