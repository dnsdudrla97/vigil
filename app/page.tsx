"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FocusEvent } from "react";
import dynamic from "next/dynamic";
import styles from "./page.module.css";

const DynamicDotBackground = dynamic(() => import("./components/Background/DynamicDotBackground"), {
  ssr: false,
});

const MiniKitReadyShell = dynamic(() => import("./components/MiniKitReadyShell"), {
  ssr: false,
  loading: () => null,
});

type CheckLevel = "pass" | "warn" | "fail";

type ScanCheck = {
  id: string;
  title: string;
  level: CheckLevel;
  detail?: string;
  points: number;
};

type ScanAppProfile = {
  version?: string;
  name?: string;
  homeUrl?: string;
  iconUrl?: string;
  splashImageUrl?: string;
  splashBackgroundColor?: string;
  subtitle?: string;
  tagline?: string;
  description?: string;
  buttonTitle?: string;
  imageUrl?: string;
  heroImageUrl?: string;
  screenshotUrls: string[];
  primaryCategory?: string;
  tags: string[];
  ogTitle?: string;
  ogDescription?: string;
  ogImageUrl?: string;
  noindex?: boolean;
  requiredCapabilities: string[];
  requiredChains: string[];
};

type ScanSummary = {
  input: string;
  source: "direct" | "base_app";
  baseAppUrl?: string;
  origin: string;
  manifestUrl: string;
  manifestType: "miniapp" | "frame" | "unknown";
  homeUrl?: string;
  profile?: ScanAppProfile;
  score: number;
  level: "low" | "medium" | "high" | "critical";
  checks: ScanCheck[];
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function riskLevel(score: number): ScanSummary["level"] {
  if (score >= 70) return "critical";
  if (score >= 40) return "high";
  if (score >= 20) return "medium";
  return "low";
}

function normalizeUrlInput(input: string): { ok: true; url: URL } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: "Enter a URL." };

  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { ok: false, error: "Only http(s) URLs are supported." };
    }
    return { ok: true, url };
  } catch {
    return { ok: false, error: "Invalid URL." };
  }
}

function hostnameLooksSuspicious(hostname: string): boolean {
  const h = hostname.toLowerCase();
  // Punycode or unusually long labels
  if (h.includes("xn--") || h.split(".").some((p) => p.length >= 32)) return true;
  // Reserved/internal keywords
  const reservedKeywords = ["localhost", "internal", ".local", ".lan", "127.0.0.", "192.168.", "10.0.", "172.16."];
  if (reservedKeywords.some((kw) => h.includes(kw))) return true;
  // Brand impersonation patterns (non-exhaustive)
  const brandPatterns = ["coinbase", "metamask", "opensea", "uniswap", "aave", "compound"];
  const officialDomains = ["coinbase.com", "coinbase.org", "metamask.io", "opensea.io", "uniswap.org", "aave.com", "compound.finance"];
  const hasBrandKeyword = brandPatterns.some((brand) => h.includes(brand));
  const isOfficialDomain = officialDomains.some((official) => h === official || h.endsWith(`.${official}`));
  if (hasBrandKeyword && !isOfficialDomain) return true;
  return false;
}

function formatPoints(points: number): string {
  if (points === 0) return "0";
  return points > 0 ? `+${points}` : `${points}`;
}

async function fetchViaProxy(
  url: string,
): Promise<
  | { ok: true; finalUrl: string; status: number; body: string; contentType: string; redirects: string[] }
  | { ok: false; error: string; status?: number }
> {
  let res: Response;
  try {
    res = await fetch("/api/fetch", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ url }),
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Proxy request failed";
    return { ok: false, error: message };
  }

  const status = res.status;
  const fallbackContentType = res.headers.get("content-type") || "";

  let json: unknown;
  try {
    json = (await res.json()) as unknown;
  } catch {
    const text = await res.text().catch(() => "");
    const snippet = text.replace(/\s+/g, " ").trim().slice(0, 140);
    const detail = snippet ? ` Snippet: ${snippet}` : "";
    return { ok: false, error: `Proxy returned a non-JSON response (status ${status}).${detail}`, status };
  }

  if (!isRecord(json) || typeof json.ok !== "boolean") {
    return { ok: false, error: `Proxy returned an unexpected response (status ${status}).`, status };
  }

  if (!json.ok) {
    return { ok: false, error: typeof json.error === "string" ? json.error : `Fetch failed (status ${status}).`, status };
  }

  const finalUrl = typeof json.finalUrl === "string" ? json.finalUrl : url;
  const body = typeof json.body === "string" ? json.body : "";
  const contentType = typeof json.contentType === "string" ? json.contentType : fallbackContentType;
  const responseStatus = typeof json.status === "number" ? json.status : status;
  const redirects =
    Array.isArray(json.redirects) && json.redirects.every((value) => typeof value === "string") ? json.redirects : [];

  return { ok: true, finalUrl, status: responseStatus, body, contentType, redirects };
}

function truncateText(value: string, max: number): string {
  if (value.length <= max) return value;
  return value.slice(0, max);
}

function countRegexMatches(value: string, regex: RegExp, limit = 50): number {
  if (!regex.global) return regex.test(value) ? 1 : 0;
  regex.lastIndex = 0;
  let count = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(value)) !== null) {
    count += 1;
    if (count >= limit) break;
  }
  regex.lastIndex = 0;
  return count;
}

function findBase64Candidates(value: string, limit = 3): string[] {
  const matches: string[] = [];
  BASE64_BLOB_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = BASE64_BLOB_REGEX.exec(value)) !== null) {
    if (match[1]) matches.push(match[1]);
    if (matches.length >= limit) break;
  }
  BASE64_BLOB_REGEX.lastIndex = 0;
  return matches;
}

function base64PrefixLooksLikeXz(value: string): boolean {
  const prefix = value.slice(0, 24);
  if (!prefix) return false;
  const padded = prefix + "=".repeat((4 - (prefix.length % 4)) % 4);
  try {
    const decoded = atob(padded);
    const bytes = Array.from(decoded).map((char) => char.charCodeAt(0));
    if (bytes.length < 6) return false;
    return bytes[0] === 0xfd && bytes[1] === 0x37 && bytes[2] === 0x7a && bytes[3] === 0x58 && bytes[4] === 0x5a && bytes[5] === 0x00;
  } catch {
    return false;
  }
}

function looksLikeJavaScriptResponse(contentType: string, url: string): boolean {
  const lowered = contentType.toLowerCase();
  if (lowered.includes("javascript")) return true;
  if (lowered.includes("text/plain")) return true;
  return /\.(mjs|cjs|js)(\?|#|$)/i.test(url);
}

async function scanStaticThreatSignals(params: {
  doc: Document;
  baseUrl: string;
  homeOrigin: string;
}): Promise<{ checks: ScanCheck[]; points: number }> {
  const { doc, baseUrl, homeOrigin } = params;
  const checks: ScanCheck[] = [];
  let points = 0;

  const bodyClone = doc.body ? (doc.body.cloneNode(true) as HTMLElement) : null;
  bodyClone?.querySelectorAll("script,style,noscript").forEach((node) => node.remove());
  const visibleText = (bodyClone?.textContent || "").toLowerCase();

  const walletUiHits = WALLET_UI_KEYWORDS.filter((keyword) => visibleText.includes(keyword));
  if (walletUiHits.length >= 4) {
    checks.push({
      id: "drainer_wallet_ui_keywords",
      title: "Wallet prompt language",
      level: "warn",
      detail: `Detected UI prompts: ${walletUiHits.slice(0, 5).join(", ")}.`,
      points: 4,
    });
    points += 4;
  }

  const inlineScripts = Array.from(doc.querySelectorAll("script:not([src])"))
    .map((el) => (el.textContent || "").trim())
    .filter(Boolean)
    .map((text) => truncateText(text, STATIC_INLINE_SCAN_LIMIT));

  const scriptSrcs = Array.from(doc.querySelectorAll("script[src]"))
    .map((el) => (el.getAttribute("src") || "").trim())
    .map((src) => resolveHttpUrl(src, baseUrl))
    .filter((src): src is string => typeof src === "string");

  const uniqueSrcs = Array.from(new Set(scriptSrcs));
  const uuidScripts = uniqueSrcs.filter((src) => UUID_SCRIPT_REGEX.test(src));

  if (uuidScripts.length > 0) {
    const samples = uuidScripts
      .slice(0, 3)
      .map((src) => src.split("/").pop() || src);
    checks.push({
      id: "drainer_uuid_scripts",
      title: "Suspicious script filenames",
      level: "warn",
      detail: `UUID-like script file${uuidScripts.length > 1 ? "s" : ""} detected: ${samples.join(", ")}.`,
      points: 8,
    });
    points += 8;
  }

  const sameOriginScripts = uniqueSrcs.filter((src) => src.startsWith(homeOrigin) && !uuidScripts.includes(src));
  const otherScripts = uniqueSrcs.filter((src) => !uuidScripts.includes(src) && !sameOriginScripts.includes(src));
  const scriptFetchTargets = [...uuidScripts, ...sameOriginScripts, ...otherScripts].slice(0, STATIC_SCRIPT_FETCH_LIMIT);

  const fetchedScripts: string[] = [];
  for (const src of scriptFetchTargets) {
    const res = await fetchViaProxy(src);
    if (!res.ok) continue;
    if (!looksLikeJavaScriptResponse(res.contentType, res.finalUrl)) continue;
    const scriptText = truncateText(res.body, STATIC_SCRIPT_SCAN_LIMIT);
    if (scriptText) fetchedScripts.push(scriptText);
  }

  const combinedText = [...inlineScripts, ...fetchedScripts].join("\n").slice(0, STATIC_TOTAL_SCAN_LIMIT);
  if (!combinedText) return { checks, points };

  const base64Candidates = findBase64Candidates(combinedText, 3);
  const hasXzPayload = base64Candidates.some((blob) => base64PrefixLooksLikeXz(blob));
  if (hasXzPayload) {
    checks.push({
      id: "drainer_xz_payload",
      title: "Compressed payload in scripts",
      level: "warn",
      detail: "Detected a Base64 blob that looks like an XZ-compressed payload.",
      points: 12,
    });
    points += 12;
  } else if (base64Candidates.length > 0) {
    checks.push({
      id: "drainer_base64_blob",
      title: "Large Base64 payloads",
      level: "warn",
      detail: `Found ${base64Candidates.length} large Base64 blob${base64Candidates.length > 1 ? "s" : ""} in scripts.`,
      points: 6,
    });
    points += 6;
  }

  const obfuscationHits = countRegexMatches(combinedText, OBFUSCATED_FUNC_REGEX, 30) + countRegexMatches(combinedText, PCALC_REGEX, 15);
  const computedPropHits = countRegexMatches(combinedText, COMPUTED_PROP_REGEX, 20);
  const totalObfuscationHits = obfuscationHits + computedPropHits;
  if (totalObfuscationHits >= 6) {
    checks.push({
      id: "drainer_obfuscation",
      title: "Obfuscated string decoders",
      level: "warn",
      detail: `Detected ${totalObfuscationHits} obfuscation-style decoder references.`,
      points: 8,
    });
    points += 8;
  }

  if (DEBUGGER_LOOP_REGEX.test(combinedText)) {
    checks.push({
      id: "drainer_anti_debug",
      title: "Anti-debugger loops",
      level: "warn",
      detail: "Found debugger loops commonly used by drainer kits.",
      points: 6,
    });
    points += 6;
  }

  if (CRYPTOJS_AES_REGEX.test(combinedText)) {
    checks.push({
      id: "drainer_crypto_aes",
      title: "AES-encrypted config traffic",
      level: "warn",
      detail: "CryptoJS AES routines detected in scripts.",
      points: 4,
    });
    points += 4;
  }

  if (INFERNO_KEY_REGEX.test(combinedText)) {
    checks.push({
      id: "drainer_inferno_key",
      title: "Inferno-style AES key",
      level: "warn",
      detail: 'Hardcoded AES key "inferno" detected.',
      points: 18,
    });
    points += 18;
  }

  if (ETHEREUM_OVERRIDE_REGEX.test(combinedText) || REQUEST_OVERRIDE_REGEX.test(combinedText)) {
    checks.push({
      id: "drainer_provider_override",
      title: "Provider override patterns",
      level: "warn",
      detail: "Detected code that overwrites window.ethereum or provider.request.",
      points: 6,
    });
    points += 6;
  }

  const multicallSelectors = MULTICALL3_SELECTORS.filter((selector) => combinedText.includes(selector));
  if (combinedText.includes(MULTICALL3_ADDRESS) || (combinedText.includes("aggregate3") && combinedText.includes("allowFailure"))) {
    const selectorHint = multicallSelectors.length > 0 ? ` selectors: ${multicallSelectors.join(", ")}` : "";
    checks.push({
      id: "drainer_multicall3",
      title: "Multicall3 C2 pattern",
      level: "warn",
      detail: `Multicall3 aggregate patterns detected${selectorHint}.`,
      points: 10,
    });
    points += 10;
  }

  if (POSTMESSAGE_OVERRIDE_REGEX.test(combinedText) || POSTMESSAGE_RPC_REGEX.test(combinedText)) {
    checks.push({
      id: "drainer_postmessage_rpc",
      title: "postMessage wallet bridge",
      level: "warn",
      detail: "window.postMessage is used alongside wallet RPC keywords.",
      points: 8,
    });
    points += 8;
  }

  const approvalHits = APPROVAL_KEYWORDS.filter((keyword) => combinedText.includes(keyword));
  if (approvalHits.length >= 3) {
    checks.push({
      id: "drainer_approval_keywords",
      title: "Approval-related script keywords",
      level: "warn",
      detail: `Detected approval keywords: ${approvalHits.slice(0, 5).join(", ")}.`,
      points: 6,
    });
    points += 6;
  }

  const eip7702KeywordHits = EIP7702_KEYWORDS.filter((keyword) => combinedText.includes(keyword));
  const eip7702Type04 = /"type"\s*:\s*"0x0?4"/i.test(combinedText);
  const hasDelegationPrefix = EIP7702_DELEGATION_REGEX.test(combinedText);
  if (eip7702KeywordHits.length > 0 || eip7702Type04 || hasDelegationPrefix) {
    const parts: string[] = [];
    if (eip7702KeywordHits.length > 0) parts.push(eip7702KeywordHits.join(", "));
    if (eip7702Type04) parts.push("type 0x04");
    if (hasDelegationPrefix) parts.push("0xef0100 prefix");
    checks.push({
      id: "drainer_eip7702",
      title: "EIP-7702 call patterns",
      level: "warn",
      detail: `Detected ${parts.join(" · ")}.`,
      points: 12,
    });
    points += 12;
  }

  const approveCount = countRegexMatches(combinedText, /0x095ea7b3/gi, 30);
  const transferFromCount = countRegexMatches(combinedText, /0x23b872dd/gi, 30);
  if (approveCount + transferFromCount >= 8) {
    checks.push({
      id: "drainer_batch_approvals",
      title: "Batch approval selectors",
      level: "warn",
      detail: `approve: ${approveCount}, transferFrom: ${transferFromCount}.`,
      points: 6,
    });
    points += 6;
  }

  if (IPJSONAPI_REGEX.test(combinedText)) {
    checks.push({
      id: "drainer_ipjsonapi",
      title: "Known drainer API domain",
      level: "warn",
      detail: "Detected reference to api.ipjsonapi.com.",
      points: 8,
    });
    points += 8;
  }

  return { checks, points };
}

function buildBadgeClass(level: ScanSummary["level"]): string {
  if (level === "critical" || level === "high") return `${styles.badge} ${styles.badgeHigh}`;
  if (level === "medium") return `${styles.badge} ${styles.badgeMedium}`;
  return `${styles.badge} ${styles.badgeLow}`;
}

function isSuspiciousTld(hostname: string): boolean {
  const parts = hostname.toLowerCase().split(".");
  const tld = parts[parts.length - 1];
  if (!tld) return false;
  const risky = new Set([
    "zip",
    "mov",
    "xyz",
    "top",
    "gq",
    "cf",
    "tk",
    "ml",
    "link",
    "click",
    "cam",
    "work",
    "ru",
  ]);
  return risky.has(tld);
}

function decodeBase64Url(input: string): string | null {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padding = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  try {
    return atob(normalized + padding);
  } catch {
    return null;
  }
}

function parseBase64UrlJson(input: string): Record<string, unknown> | null {
  const decoded = decodeBase64Url(input);
  if (!decoded) return null;
  try {
    const parsed = JSON.parse(decoded) as unknown;
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const MINIAPP_CATEGORIES = new Set([
  "games",
  "social",
  "finance",
  "utility",
  "productivity",
  "health-fitness",
  "news-media",
  "music",
  "shopping",
  "education",
  "developer-tools",
  "entertainment",
  "art-creativity",
]);

const SENSITIVE_TEXT_PATTERNS = [
  "seed phrase",
  "recovery phrase",
  "backup phrase",
  "private key",
  "secret key",
  "mnemonic",
  "wallet backup",
  "passphrase",
  "12-word",
  "24-word",
];

const SENSITIVE_INPUT_TOKENS = [
  "seed",
  "mnemonic",
  "recovery",
  "private",
  "secret",
  "passphrase",
  "backup",
];

const STAGING_HOST_HINTS = ["localhost", "127.0.0.1", "vercel.app", "netlify.app", "ngrok", "trycloudflare.com", "staging", "dev", "test"];

const STATIC_SCRIPT_FETCH_LIMIT = 4;
const STATIC_SCRIPT_SCAN_LIMIT = 240_000;
const STATIC_INLINE_SCAN_LIMIT = 120_000;
const STATIC_TOTAL_SCAN_LIMIT = 520_000;

const UUID_SCRIPT_REGEX = /\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.js\b/i;
const BASE64_BLOB_REGEX = /(?:^|[^A-Za-z0-9+/])([A-Za-z0-9+/]{1200,}={0,2})(?:$|[^A-Za-z0-9+/])/g;
const OBFUSCATED_FUNC_REGEX = /\b_0x[a-f0-9]{4,}\b/gi;
const PCALC_REGEX = /\bp\d{1,6}calc\s*\(/gi;
const DEBUGGER_LOOP_REGEX = /setInterval\s*\(\s*function\s*\([^)]*\)\s*\{\s*debugger/i;
const CRYPTOJS_AES_REGEX = /\bCryptoJS\.AES\.(encrypt|decrypt)\b/i;
const INFERNO_KEY_REGEX = /\bCryptoJS\.AES\.(encrypt|decrypt)\b[^;]{0,220}\b["']inferno["']/i;
const POSTMESSAGE_OVERRIDE_REGEX = /Object\.defineProperty\(\s*window\s*,\s*["']postMessage["']|window\.postMessage\s*=\s*function/i;
const POSTMESSAGE_RPC_REGEX = /postMessage[^;]{0,220}(eth_sendTransaction|wallet_sendCalls|personal_sign|eth_signTypedData)/i;
const COMPUTED_PROP_REGEX = /\[\s*["'][a-z]{2,6}["']\s*\+\s*["'][a-z]{1,6}["']\s*\]/gi;
const ETHEREUM_OVERRIDE_REGEX = /Object\.defineProperty\(\s*window\s*,\s*["']ethereum["']|window\.ethereum\s*=\s*/i;
const REQUEST_OVERRIDE_REGEX = /\b(ethereum|provider)\.request\s*=\s*/i;
const EIP7702_KEYWORDS = ["wallet_sendCalls", "setCode", "authorizationList", "signAuthorization"];
const EIP7702_DELEGATION_REGEX = /\bef0100[a-f0-9]{40}\b/i;
const MULTICALL3_ADDRESS = "0xca11bde05977b3631167028862be2a173976ca11";
const MULTICALL3_SELECTORS = ["0x6ee24abb", "0x89dfec91", "0xd3e0f3ba"];
const IPJSONAPI_REGEX = /api\.ipjsonapi\.com/i;
const WALLET_UI_KEYWORDS = [
  "connect wallet",
  "verify wallet",
  "claim",
  "airdrop",
  "mint",
  "security update",
  "upgrade wallet",
  "batch approval",
  "batch execution",
];
const APPROVAL_KEYWORDS = [
  "setapprovalforall",
  "permit",
  "permit2",
  "transferfrom",
  "approve",
  "eth_signtypeddata",
  "personal_sign",
];

function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function isValidTag(tag: string): boolean {
  if (!/^[a-z0-9-]+$/.test(tag)) return false;
  if (tag.length > 20) return false;
  return tag === tag.toLowerCase();
}

function looksLikeStagingHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return STAGING_HOST_HINTS.some((hint) => host.includes(hint));
}

function isJsonContentType(value: string): boolean {
  const lowered = value.toLowerCase();
  return lowered.includes("application/json") || lowered.includes("+json");
}

function isHtmlContentType(value: string): boolean {
  const lowered = value.toLowerCase();
  return lowered.includes("text/html") || lowered.includes("application/xhtml+xml");
}

function normalizeDomain(value: string): string {
  return value.trim().replace(/^https?:\/\//i, "").replace(/\/.*$/, "").toLowerCase();
}

function parseMetaRefreshUrl(content: string): string | null {
  const match = content.match(/url\s*=\s*([^;]+)/i);
  if (!match) return null;
  return match[1].trim().replace(/^['"]|['"]$/g, "");
}

function safeExternalHref(value: string): string | null {
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
    return null;
  } catch {
    return null;
  }
}

function resolveHttpUrl(value: string, base: string): string | null {
  try {
    const url = new URL(value, base);
    if (url.protocol === "https:" || url.protocol === "http:") return url.toString();
    return null;
  } catch {
    return null;
  }
}

function validateEmbedMeta(meta: Record<string, unknown>, baseUrl: string): string[] {
  const issues: string[] = [];

  const version = typeof meta.version === "string" ? meta.version : "";
  if (!version) issues.push("missing version");
  else if (version !== "1" && version !== "next") issues.push(`unsupported version (${version})`);

  const imageUrl = typeof meta.imageUrl === "string" ? meta.imageUrl : "";
  if (!imageUrl) {
    issues.push("missing imageUrl");
  } else if (imageUrl.length > 1024) {
    issues.push("imageUrl > 1024 chars");
  } else {
    const resolved = resolveHttpUrl(imageUrl, baseUrl);
    if (!resolved) issues.push("imageUrl invalid");
    else if (!resolved.startsWith("https://")) issues.push("imageUrl not https");
  }

  const button = isRecord(meta.button) ? meta.button : null;
  if (!button) {
    issues.push("missing button");
    return issues;
  }

  const title = typeof button.title === "string" ? button.title : "";
  if (!title) issues.push("missing button.title");
  else if (title.length > 32) issues.push("button.title > 32 chars");

  const action = isRecord(button.action) ? button.action : null;
  if (!action) {
    issues.push("missing button.action");
    return issues;
  }

  const actionType = typeof action.type === "string" ? action.type : "";
  if (!actionType) issues.push("missing button.action.type");
  else if (actionType !== "launch_frame") issues.push("button.action.type not launch_frame");

  const actionUrl = typeof action.url === "string" ? action.url : "";
  if (actionUrl) {
    if (actionUrl.length > 1024) issues.push("button.action.url > 1024 chars");
    const resolved = resolveHttpUrl(actionUrl, baseUrl);
    if (!resolved) issues.push("button.action.url invalid");
    else if (!resolved.startsWith("https://")) issues.push("button.action.url not https");
  }

  const actionName = typeof action.name === "string" ? action.name : "";
  if (actionName && actionName.length > 32) issues.push("button.action.name > 32 chars");

  const splashImageUrl = typeof action.splashImageUrl === "string" ? action.splashImageUrl : "";
  if (splashImageUrl) {
    if (splashImageUrl.length > 1024) issues.push("button.action.splashImageUrl > 1024 chars");
    const resolved = resolveHttpUrl(splashImageUrl, baseUrl);
    if (!resolved) issues.push("button.action.splashImageUrl invalid");
    else if (!resolved.startsWith("https://")) issues.push("button.action.splashImageUrl not https");
  }

  const splashBg = typeof action.splashBackgroundColor === "string" ? action.splashBackgroundColor : "";
  if (splashBg && !isValidHexColor(splashBg)) issues.push("button.action.splashBackgroundColor invalid");

  return issues;
}

function deriveMiniAppUrl(inputUrl: URL): { url: URL; source: ScanSummary["source"]; baseAppUrl?: string } {
  const host = inputUrl.hostname.toLowerCase();
  if (host !== "base.app") return { url: inputUrl, source: "direct" };

  const prefix = "/app/";
  if (!inputUrl.pathname.startsWith(prefix)) return { url: inputUrl, source: "direct" };

  const remainder = inputUrl.pathname.slice(prefix.length).replace(/^\/+/, "");
  if (!remainder) return { url: inputUrl, source: "direct" };

  const decoded = (() => {
    try {
      return decodeURIComponent(remainder);
    } catch {
      return remainder;
    }
  })();

  if (/^https?:\/\//i.test(decoded)) {
    try {
      return { url: new URL(decoded), source: "base_app", baseAppUrl: inputUrl.toString() };
    } catch {
      return { url: inputUrl, source: "direct" };
    }
  }

  const domain = decoded.split("/")[0];
  if (!domain) return { url: inputUrl, source: "direct" };

  try {
    return { url: new URL(`https://${domain}`), source: "base_app", baseAppUrl: inputUrl.toString() };
  } catch {
    return { url: inputUrl, source: "direct" };
  }
}

// Base App URL prefix - 고정
const BASE_APP_PREFIX = "https://base.app/app/";

const DOMAIN_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9-]*\.[a-zA-Z0-9-.]+$/;

function extractDomainFromBaseApp(value: string): string | null {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }

  if (url.hostname !== "base.app") return null;
  if (!url.pathname.startsWith("/app/")) return null;

  const remainder = url.pathname.slice("/app/".length).replace(/^\/+/, "");
  if (!remainder) return null;

  const decoded = (() => {
    try {
      return decodeURIComponent(remainder);
    } catch {
      return remainder;
    }
  })();

  if (/^https?:\/\//i.test(decoded)) {
    try {
      return new URL(decoded).hostname;
    } catch {
      return null;
    }
  }

  return decoded.split("/")[0] || null;
}

// app_site 입력값 검증 (도메인 형식)
function validateAppSite(value: string): { ok: true; domain: string } | { ok: false; error: string } {
  const trimmed = value.trim();
  if (!trimmed) return { ok: false, error: "Enter a mini app domain or base.app URL." };

  const looksLikeBaseApp = /base\.app/i.test(trimmed);
  if (looksLikeBaseApp) {
    const extracted = extractDomainFromBaseApp(trimmed);
    if (!extracted) {
      return { ok: false, error: "Invalid base.app URL. Example: https://base.app/app/zer0luck.kr" };
    }
    if (!DOMAIN_PATTERN.test(extracted)) {
      return { ok: false, error: "Invalid domain format inside base.app URL." };
    }
    return { ok: true, domain: extracted };
  }

  // 금지: 전체 URL 입력 시도 (base.app 제외)
  if (/^https?:\/\//i.test(trimmed)) {
    return { ok: false, error: "Enter only the domain (e.g., zer0luck.kr) or a base.app URL." };
  }

  // 허용: 도메인 형식 (example.com, sub.example.com 등)
  if (!DOMAIN_PATTERN.test(trimmed)) {
    return { ok: false, error: "Invalid domain format. Example: zer0luck.kr" };
  }

  return { ok: true, domain: trimmed };
}

export default function Page() {
  const inputRef = useRef<HTMLInputElement | null>(null);

  // app_site 부분만 저장 (예: "zer0luck.kr")
  const [appSite, setAppSite] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ScanSummary | null>(null);

  useEffect(() => {
    if (summary) return;
    const handle = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 0);
    return () => window.clearTimeout(handle);
  }, [summary]);

  useEffect(() => {
    const root = document.documentElement;
    const updateViewportVars = () => {
      const viewport = window.visualViewport;
      if (!viewport) {
        root.style.setProperty("--keyboard-offset", "0px");
        return;
      }
      const offset = Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop);
      root.style.setProperty("--keyboard-offset", `${Math.round(offset)}px`);
    };

    updateViewportVars();
    window.addEventListener("resize", updateViewportVars);
    window.visualViewport?.addEventListener("resize", updateViewportVars);
    window.visualViewport?.addEventListener("scroll", updateViewportVars);

    return () => {
      window.removeEventListener("resize", updateViewportVars);
      window.visualViewport?.removeEventListener("resize", updateViewportVars);
      window.visualViewport?.removeEventListener("scroll", updateViewportVars);
      root.style.setProperty("--keyboard-offset", "0px");
    };
  }, []);

  const handleInputFocus = (event: FocusEvent<HTMLInputElement>) => {
    if (!window.visualViewport) return;
    const target = event.currentTarget;
    window.setTimeout(() => {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  const resetResults = () => {
    setError(null);
    setSummary(null);
  };

  const scan = async () => {
    resetResults();

    // 먼저 appSite 검증
    const appSiteValidation = validateAppSite(appSite);
    if (!appSiteValidation.ok) {
      setError(appSiteValidation.error);
      return;
    }

    if (appSiteValidation.domain !== appSite.trim()) {
      setAppSite(appSiteValidation.domain);
    }

    const input = `${BASE_APP_PREFIX}${appSiteValidation.domain}`;
    const normalized = normalizeUrlInput(input);
    if (!normalized.ok) {
      setError(normalized.error);
      return;
    }

    const inputUrl = normalized.url;
    const derived = deriveMiniAppUrl(inputUrl);
    const url = derived.url;
    const origin = url.origin;
    const manifestUrl = `${origin}/.well-known/farcaster.json`;

    setLoading(true);
    try {
      const checks: ScanCheck[] = [];
      let points = 0;

      if (url.protocol !== "https:") {
        checks.push({
          id: "https",
          title: "Uses HTTPS",
          level: "fail",
          detail: "Mini apps should use HTTPS.",
          points: 30,
        });
        points += 30;
      } else {
        checks.push({ id: "https", title: "Uses HTTPS", level: "pass", points: 0 });
      }

      if (hostnameLooksSuspicious(url.hostname)) {
        checks.push({
          id: "hostname",
          title: "Suspicious hostname",
          level: "warn",
          detail: "Punycode (xn--) or unusually long labels are common in phishing.",
          points: 10,
        });
        points += 10;
      } else {
        checks.push({ id: "hostname", title: "Hostname looks normal", level: "pass", points: 0 });
      }

      if (isSuspiciousTld(url.hostname)) {
        checks.push({
          id: "tld",
          title: "Risky top-level domain",
          level: "warn",
          detail: "Some low-cost TLDs are frequently abused for impersonation.",
          points: 6,
        });
        points += 6;
      } else {
        checks.push({ id: "tld", title: "Top-level domain", level: "pass", points: 0 });
      }

      const manifestRes = await fetchViaProxy(manifestUrl);
      if (!manifestRes.ok) {
        setError("Not a mini app. Unable to fetch farcaster.json manifest.");
        return;
      }

      if (manifestRes.status === 404 || manifestRes.status === 410) {
        setError("Not a mini app. farcaster.json manifest not found.");
        return;
      }

      const manifestStatusOk = manifestRes.status >= 200 && manifestRes.status < 300;
      if (!manifestStatusOk) {
        checks.push({
          id: "manifest_status",
          title: "Manifest HTTP status",
          level: "warn",
          detail: `Non-2xx status (${manifestRes.status}) from manifest endpoint.`,
          points: 8,
        });
        points += 8;
      } else {
        checks.push({ id: "manifest_status", title: "Manifest HTTP status", level: "pass", points: 0 });
      }

      if (!isJsonContentType(manifestRes.contentType)) {
        checks.push({
          id: "manifest_content_type",
          title: "Manifest content type",
          level: "warn",
          detail: `Expected JSON but received ${manifestRes.contentType || "unknown"}.`,
          points: 6,
        });
        points += 6;
      } else {
        checks.push({ id: "manifest_content_type", title: "Manifest content type", level: "pass", points: 0 });
      }

      if (manifestRes.body.length > 200_000) {
        checks.push({
          id: "manifest_size",
          title: "Manifest size",
          level: "warn",
          detail: `Manifest is unusually large (${manifestRes.body.length.toLocaleString()} bytes).`,
          points: 6,
        });
        points += 6;
      } else {
        checks.push({ id: "manifest_size", title: "Manifest size", level: "pass", points: 0 });
      }

      if (manifestRes.redirects.length > 0) {
        checks.push({
          id: "manifest_redirect_chain",
          title: "Manifest redirect chain",
          level: "warn",
          detail: `${manifestRes.redirects.length} redirect${manifestRes.redirects.length > 1 ? "s" : ""} before final response.`,
          points: 6,
        });
        points += 6;
      } else {
        checks.push({ id: "manifest_redirect_chain", title: "Manifest redirect chain", level: "pass", points: 0 });
      }

      const redirected = new URL(manifestRes.finalUrl).origin !== origin;
      if (redirected) {
        checks.push({
          id: "manifest_redirect",
          title: "Manifest redirect",
          level: "warn",
          detail: `Final URL has a different origin: ${manifestRes.finalUrl}`,
          points: 10,
        });
        points += 10;
      } else {
        checks.push({ id: "manifest_redirect", title: "Manifest redirect", level: "pass", points: 0 });
      }

      let manifestJson: unknown;
      try {
        manifestJson = JSON.parse(manifestRes.body) as unknown;
        checks.push({ id: "manifest_parse", title: "Parse manifest JSON", level: "pass", points: 0 });
      } catch {
        setError("Not a mini app. farcaster.json manifest is missing or invalid.");
        return;
      }

      const manifestObj: Record<string, unknown> = isRecord(manifestJson) ? manifestJson : {};
      const miniapp = manifestObj.miniapp;
      const frame = manifestObj.frame;
      const manifestType: ScanSummary["manifestType"] = isRecord(miniapp) ? "miniapp" : isRecord(frame) ? "frame" : "unknown";
      if (manifestType === "miniapp") {
        checks.push({ id: "manifest_type", title: "Manifest schema: miniapp", level: "pass", points: 0 });
      } else if (manifestType === "frame") {
        checks.push({
          id: "manifest_type",
          title: "Manifest schema: frame",
          level: "warn",
          detail: "Uses `frame` instead of `miniapp` (compatibility issues are possible).",
          points: 8,
        });
        points += 8;
      } else {
        checks.push({
          id: "manifest_type",
          title: "Manifest schema",
          level: "fail",
          detail: "Missing `miniapp` or `frame` key.",
          points: 15,
        });
        points += 15;
      }

      const appObj = (isRecord(miniapp) ? miniapp : isRecord(frame) ? frame : {}) satisfies Record<string, unknown>;
      const profile: ScanAppProfile = {
        version: typeof appObj?.version === "string" ? appObj.version : undefined,
        name: typeof appObj?.name === "string" ? appObj.name : undefined,
        homeUrl: typeof appObj?.homeUrl === "string" ? appObj.homeUrl : undefined,
        iconUrl: typeof appObj?.iconUrl === "string" ? appObj.iconUrl : undefined,
        splashImageUrl: typeof appObj?.splashImageUrl === "string" ? appObj.splashImageUrl : undefined,
        splashBackgroundColor: typeof appObj?.splashBackgroundColor === "string" ? appObj.splashBackgroundColor : undefined,
        subtitle: typeof appObj?.subtitle === "string" ? appObj.subtitle : undefined,
        tagline: typeof appObj?.tagline === "string" ? appObj.tagline : undefined,
        description: typeof appObj?.description === "string" ? appObj.description : undefined,
        buttonTitle: typeof appObj?.buttonTitle === "string" ? appObj.buttonTitle : undefined,
        imageUrl: typeof appObj?.imageUrl === "string" ? appObj.imageUrl : undefined,
        heroImageUrl: typeof appObj?.heroImageUrl === "string" ? appObj.heroImageUrl : undefined,
        screenshotUrls: Array.isArray(appObj?.screenshotUrls)
          ? appObj.screenshotUrls.filter((x: unknown): x is string => typeof x === "string")
          : [],
        primaryCategory: typeof appObj?.primaryCategory === "string" ? appObj.primaryCategory : undefined,
        tags: Array.isArray(appObj?.tags) ? appObj.tags.filter((x: unknown): x is string => typeof x === "string") : [],
        ogTitle: typeof appObj?.ogTitle === "string" ? appObj.ogTitle : undefined,
        ogDescription: typeof appObj?.ogDescription === "string" ? appObj.ogDescription : undefined,
        ogImageUrl: typeof appObj?.ogImageUrl === "string" ? appObj.ogImageUrl : undefined,
        noindex: typeof appObj?.noindex === "boolean" ? appObj.noindex : undefined,
        requiredCapabilities: Array.isArray(appObj?.requiredCapabilities)
          ? appObj.requiredCapabilities.filter((x: unknown): x is string => typeof x === "string")
          : [],
        requiredChains: Array.isArray(appObj?.requiredChains)
          ? appObj.requiredChains.filter((x: unknown): x is string => typeof x === "string")
          : [],
      };
      const homeUrl = profile.homeUrl;
      if (manifestType === "miniapp") {
        const missing: string[] = [];
        if (profile.version !== "1") {
          checks.push({
            id: "manifest_version",
            title: "Manifest version",
            level: "warn",
            detail: `Expected version "1" but received "${profile.version ?? "missing"}".`,
            points: 6,
          });
          points += 6;
        } else {
          checks.push({ id: "manifest_version", title: "Manifest version", level: "pass", points: 0 });
        }

        if (!profile.name) missing.push("name");
        if (!homeUrl) missing.push("homeUrl");
        if (!profile.iconUrl) missing.push("iconUrl");
        if (!profile.splashImageUrl) missing.push("splashImageUrl");
        if (!profile.splashBackgroundColor) missing.push("splashBackgroundColor");
        if (!profile.primaryCategory) missing.push("primaryCategory");
        if (!profile.tags || profile.tags.length === 0) missing.push("tags");
        if (!profile.tagline) missing.push("tagline");
        if (!profile.heroImageUrl) missing.push("heroImageUrl");
        if (!profile.screenshotUrls || profile.screenshotUrls.length === 0) missing.push("screenshotUrls");

        if (missing.length > 0) {
          const pointsForMissing = clamp(missing.length * 2, 6, 18);
          checks.push({
            id: "manifest_required_fields",
            title: "Required manifest fields",
            level: "warn",
            detail: `Missing: ${missing.join(", ")}.`,
            points: pointsForMissing,
          });
          points += pointsForMissing;
        } else {
          checks.push({ id: "manifest_required_fields", title: "Required manifest fields", level: "pass", points: 0 });
        }

        const limitIssues: string[] = [];
        if (profile.name && profile.name.length > 32) limitIssues.push("name > 32 chars");
        if (profile.subtitle && profile.subtitle.length > 30) limitIssues.push("subtitle > 30 chars");
        if (profile.tagline && profile.tagline.length > 30) limitIssues.push("tagline > 30 chars");
        if (profile.description && profile.description.length > 170) limitIssues.push("description > 170 chars");
        if (profile.ogTitle && profile.ogTitle.length > 30) limitIssues.push("ogTitle > 30 chars");
        if (profile.ogDescription && profile.ogDescription.length > 100) limitIssues.push("ogDescription > 100 chars");
        if (homeUrl && homeUrl.length > 1024) limitIssues.push("homeUrl > 1024 chars");
        if (profile.iconUrl && profile.iconUrl.length > 1024) limitIssues.push("iconUrl > 1024 chars");
        if (profile.heroImageUrl && profile.heroImageUrl.length > 1024) limitIssues.push("heroImageUrl > 1024 chars");
        if (profile.splashImageUrl && profile.splashImageUrl.length > 1024) limitIssues.push("splashImageUrl > 1024 chars");
        if (limitIssues.length > 0) {
          checks.push({
            id: "manifest_limits",
            title: "Manifest field limits",
            level: "warn",
            detail: limitIssues.join(", "),
            points: 6,
          });
          points += 6;
        } else {
          checks.push({ id: "manifest_limits", title: "Manifest field limits", level: "pass", points: 0 });
        }

        if (profile.splashBackgroundColor && !isValidHexColor(profile.splashBackgroundColor)) {
          checks.push({
            id: "manifest_splash_color",
            title: "Splash background color",
            level: "warn",
            detail: "Expected a hex color like #0a0b0d.",
            points: 4,
          });
          points += 4;
        } else if (profile.splashBackgroundColor) {
          checks.push({ id: "manifest_splash_color", title: "Splash background color", level: "pass", points: 0 });
        }

        if (profile.primaryCategory && !MINIAPP_CATEGORIES.has(profile.primaryCategory)) {
          checks.push({
            id: "manifest_category",
            title: "Primary category",
            level: "warn",
            detail: `Unrecognized category: ${profile.primaryCategory}.`,
            points: 6,
          });
          points += 6;
        } else if (profile.primaryCategory) {
          checks.push({ id: "manifest_category", title: "Primary category", level: "pass", points: 0 });
        }

        if (profile.tags && profile.tags.length > 0) {
          const invalidTags = profile.tags.filter((tag) => !isValidTag(tag));
          const overLimit = profile.tags.length > 5;
          if (invalidTags.length > 0 || overLimit) {
            const parts = [];
            if (overLimit) parts.push("more than 5 tags");
            if (invalidTags.length > 0) parts.push(`invalid tags: ${invalidTags.slice(0, 5).join(", ")}`);
            checks.push({
              id: "manifest_tags",
              title: "Tags format",
              level: "warn",
              detail: parts.join("; "),
              points: 6,
            });
            points += 6;
          } else {
            checks.push({ id: "manifest_tags", title: "Tags format", level: "pass", points: 0 });
          }
        }

        if (profile.screenshotUrls && profile.screenshotUrls.length > 0) {
          if (profile.screenshotUrls.length > 3) {
            checks.push({
              id: "manifest_screenshots",
              title: "Screenshot count",
              level: "warn",
              detail: `Expected at most 3 screenshots, found ${profile.screenshotUrls.length}.`,
              points: 4,
            });
            points += 4;
          } else {
            checks.push({ id: "manifest_screenshots", title: "Screenshot count", level: "pass", points: 0 });
          }
        }

        if (profile.noindex !== true && looksLikeStagingHost(url.hostname)) {
          checks.push({
            id: "manifest_noindex",
            title: "noindex for staging",
            level: "warn",
            detail: "Staging host detected; set noindex: true to avoid indexing.",
            points: 4,
          });
          points += 4;
        } else if (profile.noindex === true) {
          checks.push({ id: "manifest_noindex", title: "noindex for staging", level: "pass", points: 0 });
        }
      } else if (manifestType === "frame") {
        const missing: string[] = [];
        if (!profile.name) missing.push("name");
        if (!profile.imageUrl) missing.push("imageUrl");
        if (missing.length > 0) {
          checks.push({
            id: "manifest_required_fields",
            title: "Required manifest fields",
            level: "warn",
            detail: `Missing: ${missing.join(", ")}.`,
            points: 4,
          });
          points += 4;
        } else {
          checks.push({ id: "manifest_required_fields", title: "Required manifest fields", level: "pass", points: 0 });
        }
      }
      let normalizedHomeUrl: string | undefined;

      const assoc = isRecord(manifestObj.accountAssociation) ? manifestObj.accountAssociation : {};
      const hasAssoc =
        typeof assoc?.header === "string" &&
        typeof assoc?.payload === "string" &&
        typeof assoc?.signature === "string" &&
        assoc.header.length > 0 &&
        assoc.payload.length > 0 &&
        assoc.signature.length > 0;
      if (hasAssoc) {
        checks.push({ id: "association", title: "Has accountAssociation", level: "pass", points: 0 });
      } else {
        checks.push({
          id: "association",
          title: "Has accountAssociation",
          level: "fail",
          detail: "accountAssociation is missing; domain ownership cannot be verified.",
          points: 20,
        });
        points += 20;
      }

      if (hasAssoc) {
        const header = parseBase64UrlJson(assoc.header as string);
        const payload = parseBase64UrlJson(assoc.payload as string);
        if (!header || !payload) {
          checks.push({
            id: "association_decode",
            title: "accountAssociation payload",
            level: "warn",
            detail: "Header or payload is not valid base64url JSON.",
            points: 8,
          });
          points += 8;
        } else {
          checks.push({ id: "association_decode", title: "accountAssociation payload", level: "pass", points: 0 });
          const payloadDomain = typeof payload.domain === "string" ? normalizeDomain(payload.domain) : "";
          if (!payloadDomain) {
            checks.push({
              id: "association_domain",
              title: "accountAssociation domain",
              level: "warn",
              detail: "Payload is missing `domain`.",
              points: 10,
            });
            points += 10;
          } else if (payloadDomain !== url.hostname) {
            checks.push({
              id: "association_domain",
              title: "accountAssociation domain",
              level: "warn",
              detail: `Payload domain (${payloadDomain}) does not match hostname (${url.hostname}).`,
              points: 12,
            });
            points += 12;
          } else {
            checks.push({ id: "association_domain", title: "accountAssociation domain", level: "pass", points: 0 });
          }

          const exp = typeof payload.exp === "number" ? payload.exp : null;
          const now = Math.floor(Date.now() / 1000);
          if (exp && exp < now) {
            checks.push({
              id: "association_exp",
              title: "accountAssociation expiry",
              level: "warn",
              detail: "Payload `exp` timestamp has already expired.",
              points: 8,
            });
            points += 8;
          } else if (exp) {
            checks.push({ id: "association_exp", title: "accountAssociation expiry", level: "pass", points: 0 });
          }
        }
      }

      if (homeUrl) {
        const parsedHome = normalizeUrlInput(homeUrl);
        if (!parsedHome.ok) {
          checks.push({
            id: "homeUrl",
            title: "homeUrl",
            level: "fail",
            detail: "homeUrl is not a valid URL.",
            points: 15,
          });
          points += 15;
        } else {
          const hu = parsedHome.url;
          normalizedHomeUrl = hu.toString();
          if (hu.protocol !== "https:") {
            checks.push({
              id: "homeUrl_https",
              title: "homeUrl uses HTTPS",
              level: "fail",
              detail: "homeUrl is not https.",
              points: 20,
            });
            points += 20;
          } else {
            checks.push({ id: "homeUrl_https", title: "homeUrl uses HTTPS", level: "pass", points: 0 });
          }

          if (hu.origin !== origin) {
            checks.push({
              id: "homeUrl_origin",
              title: "homeUrl origin matches",
              level: "warn",
              detail: `Manifest origin (${origin}) and homeUrl origin (${hu.origin}) differ.`,
              points: 15,
            });
            points += 15;
          } else {
            checks.push({ id: "homeUrl_origin", title: "homeUrl origin matches", level: "pass", points: 0 });
          }
        }
      } else {
        checks.push({
          id: "homeUrl",
          title: "homeUrl",
          level: "fail",
          detail: "Manifest is missing homeUrl.",
          points: 20,
        });
        points += 20;
      }

      const webhookUrl = typeof appObj?.webhookUrl === "string" ? appObj.webhookUrl : undefined;
      if (webhookUrl) {
        const parsedWebhook = normalizeUrlInput(webhookUrl);
        if (!parsedWebhook.ok) {
          checks.push({
            id: "webhook",
            title: "webhookUrl",
            level: "warn",
            detail: "Could not parse webhookUrl (possible misconfiguration).",
            points: 10,
          });
          points += 10;
        } else {
          const wu = parsedWebhook.url;
          const mismatch = wu.origin !== origin;
          if (mismatch) {
            checks.push({
              id: "webhook_origin",
              title: "webhookUrl origin matches",
              level: "warn",
              detail: `webhookUrl origin (${wu.origin}) differs from app origin (${origin}).`,
              points: 10,
            });
            points += 10;
          } else {
            checks.push({ id: "webhook_origin", title: "webhookUrl origin matches", level: "pass", points: 0 });
          }
        }
      } else {
        checks.push({ id: "webhook", title: "No webhookUrl", level: "pass", points: 0 });
      }

      const assetCandidates = [
        profile.iconUrl,
        profile.splashImageUrl,
        profile.heroImageUrl,
        profile.imageUrl,
        profile.ogImageUrl,
        ...profile.screenshotUrls,
      ].filter((value): value is string => typeof value === "string" && value.length > 0);

      if (assetCandidates.length > 0) {
        const invalidAssets: string[] = [];
        const nonHttpsAssets: string[] = [];
        const crossOriginAssets: string[] = [];

        assetCandidates.forEach((value) => {
          const resolved = resolveHttpUrl(value, origin);
          if (!resolved) {
            invalidAssets.push(value);
            return;
          }
          if (!resolved.startsWith("https://")) nonHttpsAssets.push(resolved);
          try {
            if (new URL(resolved).origin !== origin) crossOriginAssets.push(resolved);
          } catch {
            invalidAssets.push(value);
          }
        });

        if (invalidAssets.length > 0 || nonHttpsAssets.length > 0) {
          const parts = [];
          if (invalidAssets.length > 0) parts.push(`${invalidAssets.length} invalid`);
          if (nonHttpsAssets.length > 0) parts.push(`${nonHttpsAssets.length} non-HTTPS`);
          checks.push({
            id: "asset_urls",
            title: "Asset URLs",
            level: "warn",
            detail: `Potential issues: ${parts.join(", ")}.`,
            points: 8,
          });
          points += 8;
        } else {
          checks.push({ id: "asset_urls", title: "Asset URLs", level: "pass", points: 0 });
        }

        if (crossOriginAssets.length > 0) {
          checks.push({
            id: "asset_origin",
            title: "Asset hosting origin",
            level: "warn",
            detail: `${crossOriginAssets.length} asset URL${crossOriginAssets.length > 1 ? "s are" : " is"} hosted off-origin.`,
            points: 3,
          });
          points += 3;
        } else {
          checks.push({ id: "asset_origin", title: "Asset hosting origin", level: "pass", points: 0 });
        }
      }

      const requiredCaps: string[] = Array.isArray(appObj?.requiredCapabilities)
        ? appObj.requiredCapabilities.filter((c: unknown) => typeof c === "string")
        : [];
      const highRiskCaps = requiredCaps.filter((c) =>
        [
          "actions.sendToken",
          "actions.swapToken",
          "wallet.getEthereumProvider",
          "wallet_sendCalls",
          "eth_sendTransaction",
          "eth_signTypedData_v4",
          "personal_sign",
          "actions.requestCameraAndMicrophoneAccess",
        ].some((needle) => c.includes(needle)),
      );

      if (highRiskCaps.length > 0) {
        const riskPoints = clamp(highRiskCaps.length * 4, 6, 18);
        checks.push({
          id: "capabilities",
          title: "High-risk capabilities",
          level: "warn",
          detail: highRiskCaps.slice(0, 8).join(", "),
          points: riskPoints,
        });
        points += riskPoints;
      } else {
        checks.push({ id: "capabilities", title: "High-risk capabilities", level: "pass", points: 0 });
      }

      if (normalizedHomeUrl) {
        const htmlRes = await fetchViaProxy(normalizedHomeUrl);
        if (!htmlRes.ok) {
          checks.push({
            id: "embed_meta",
            title: "fc:miniapp meta tag",
            level: "warn",
            detail: `Failed to fetch homeUrl HTML: ${htmlRes.error}`,
            points: 5,
          });
          points += 5;
        } else {
          const homeOrigin = new URL(normalizedHomeUrl).origin;
          if (htmlRes.redirects.length > 0) {
            checks.push({
              id: "homeUrl_redirects",
              title: "homeUrl redirects",
              level: "warn",
              detail: `${htmlRes.redirects.length} redirect${htmlRes.redirects.length > 1 ? "s" : ""} before HTML response.`,
              points: 4,
            });
            points += 4;
          } else {
            checks.push({ id: "homeUrl_redirects", title: "homeUrl redirects", level: "pass", points: 0 });
          }

          const finalHomeOrigin = new URL(htmlRes.finalUrl).origin;
          if (finalHomeOrigin !== homeOrigin) {
            checks.push({
              id: "homeUrl_final_origin",
              title: "homeUrl final origin",
              level: "warn",
              detail: `Final HTML origin (${finalHomeOrigin}) differs from homeUrl origin (${homeOrigin}).`,
              points: 8,
            });
            points += 8;
          } else {
            checks.push({ id: "homeUrl_final_origin", title: "homeUrl final origin", level: "pass", points: 0 });
          }

          if (!isHtmlContentType(htmlRes.contentType)) {
            checks.push({
              id: "homeUrl_content_type",
              title: "homeUrl content type",
              level: "warn",
              detail: `Expected HTML but received ${htmlRes.contentType || "unknown"}.`,
              points: 6,
            });
            points += 6;
          } else {
            checks.push({ id: "homeUrl_content_type", title: "homeUrl content type", level: "pass", points: 0 });
          }

          let found = false;
          try {
            const parser = new DOMParser();
            const doc = parser.parseFromString(htmlRes.body, "text/html");
            const bodyClone = doc.body ? (doc.body.cloneNode(true) as HTMLElement) : null;
            bodyClone?.querySelectorAll("script,style,noscript").forEach((node) => node.remove());
            const textContent = (bodyClone?.textContent || "").toLowerCase();
            const keywordHits = SENSITIVE_TEXT_PATTERNS.filter((pattern) => textContent.includes(pattern));
            const inputs = Array.from(doc.querySelectorAll("input"));
            let sensitiveInput = false;
            let hasPasswordField = false;
            inputs.forEach((input) => {
              const type = (input.getAttribute("type") || "").toLowerCase();
              if (type === "password") hasPasswordField = true;
              const tokens = [
                input.getAttribute("name"),
                input.getAttribute("id"),
                input.getAttribute("placeholder"),
                input.getAttribute("aria-label"),
                input.getAttribute("autocomplete"),
              ]
                .filter((value): value is string => typeof value === "string" && value.length > 0)
                .join(" ")
                .toLowerCase();
              if (SENSITIVE_INPUT_TOKENS.some((token) => tokens.includes(token))) {
                sensitiveInput = true;
              }
            });

            if (sensitiveInput) {
              checks.push({
                id: "phishing_inputs",
                title: "Sensitive input fields",
                level: "fail",
                detail: "Detected input fields that may request seed phrases or private keys.",
                points: 30,
              });
              points += 30;
            } else if (keywordHits.length > 0) {
              checks.push({
                id: "phishing_keywords",
                title: "Sensitive keywords",
                level: "warn",
                detail: `Found keyword${keywordHits.length > 1 ? "s" : ""}: ${keywordHits.slice(0, 4).join(", ")}.`,
                points: 15,
              });
              points += 15;
            } else if (hasPasswordField) {
              checks.push({
                id: "password_fields",
                title: "Password inputs",
                level: "warn",
                detail: "Page contains password fields. Verify this is expected.",
                points: 6,
              });
              points += 6;
            }

            const forms = Array.from(doc.querySelectorAll("form[action]"));
            const crossOriginForms: string[] = [];
            const nonHttpsForms: string[] = [];
            const invalidForms: string[] = [];
            forms.forEach((form) => {
              const action = (form.getAttribute("action") || "").trim();
              if (!action || action === "#") return;
              if (/^(mailto|tel):/i.test(action)) return;
              const resolved = resolveHttpUrl(action, htmlRes.finalUrl);
              if (!resolved) {
                invalidForms.push(action);
                return;
              }
              if (!resolved.startsWith("https://")) nonHttpsForms.push(resolved);
              try {
                if (new URL(resolved).origin !== homeOrigin) crossOriginForms.push(resolved);
              } catch {
                invalidForms.push(action);
              }
            });
            if (crossOriginForms.length > 0 || nonHttpsForms.length > 0 || invalidForms.length > 0) {
              const issues: string[] = [];
              if (crossOriginForms.length > 0) issues.push(`${crossOriginForms.length} cross-origin`);
              if (nonHttpsForms.length > 0) issues.push(`${nonHttpsForms.length} non-HTTPS`);
              if (invalidForms.length > 0) issues.push(`${invalidForms.length} invalid`);
              checks.push({
                id: "form_actions",
                title: "Form action targets",
                level: "warn",
                detail: `Potentially risky form targets: ${issues.join(", ")}.`,
                points: 10,
              });
              points += 10;
            }

            const scriptElements = Array.from(doc.querySelectorAll("script[src]"));
            const iframeElements = Array.from(doc.querySelectorAll("iframe[src]"));
            const resourceChecks = [
              { label: "script", elements: scriptElements, points: 8 },
              { label: "iframe", elements: iframeElements, points: 10 },
            ];

            resourceChecks.forEach(({ label, elements, points: warnPoints }) => {
              if (elements.length === 0) return;
              const crossOrigin: string[] = [];
              const nonHttps: string[] = [];
              const invalid: string[] = [];
              elements.forEach((el) => {
                const src = (el.getAttribute("src") || "").trim();
                if (!src) return;
                const resolved = resolveHttpUrl(src, htmlRes.finalUrl);
                if (!resolved) {
                  invalid.push(src);
                  return;
                }
                if (!resolved.startsWith("https://")) nonHttps.push(resolved);
                try {
                  if (new URL(resolved).origin !== homeOrigin) crossOrigin.push(resolved);
                } catch {
                  invalid.push(src);
                }
              });

              if (crossOrigin.length > 0 || nonHttps.length > 0 || invalid.length > 0) {
                const issues: string[] = [];
                if (crossOrigin.length > 0) issues.push(`${crossOrigin.length} cross-origin`);
                if (nonHttps.length > 0) issues.push(`${nonHttps.length} non-HTTPS`);
                if (invalid.length > 0) issues.push(`${invalid.length} invalid`);
                checks.push({
                  id: `${label}_sources`,
                  title: `${label} sources`,
                  level: "warn",
                  detail: `Potentially risky ${label} sources: ${issues.join(", ")}.`,
                  points: warnPoints,
                });
                points += warnPoints;
              }
            });

            const staticSignals = await scanStaticThreatSignals({
              doc,
              baseUrl: htmlRes.finalUrl,
              homeOrigin,
            });
            if (staticSignals.checks.length > 0) {
              checks.push(...staticSignals.checks);
              points += staticSignals.points;
            }

            const refresh = doc.querySelector('meta[http-equiv="refresh"]');
            const refreshContent = refresh?.getAttribute("content");
            if (refreshContent) {
              const refreshUrl = parseMetaRefreshUrl(refreshContent);
              if (refreshUrl) {
                const resolvedRefresh = resolveHttpUrl(refreshUrl, htmlRes.finalUrl);
                if (resolvedRefresh) {
                  const refreshOrigin = new URL(resolvedRefresh).origin;
                  if (refreshOrigin !== homeOrigin) {
                    checks.push({
                      id: "homeUrl_meta_refresh",
                      title: "homeUrl meta refresh",
                      level: "warn",
                      detail: `Meta refresh redirects to ${refreshOrigin}.`,
                      points: 10,
                    });
                    points += 10;
                  }
                } else {
                  checks.push({
                    id: "homeUrl_meta_refresh",
                    title: "homeUrl meta refresh",
                    level: "warn",
                    detail: "Meta refresh points to an invalid URL.",
                    points: 6,
                  });
                  points += 6;
                }
              }
            }
            const metaCandidates = [
              { name: "fc:miniapp", element: doc.querySelector('meta[name="fc:miniapp"]') },
              { name: "fc:frame", element: doc.querySelector('meta[name="fc:frame"]') },
            ].filter((candidate) => candidate.element?.getAttribute("content"));

            if (metaCandidates.length > 0) {
              found = true;
              let parsedMeta: Record<string, unknown> | null = null;
              let parsedName = "";
              for (const candidate of metaCandidates) {
                const raw = candidate.element?.getAttribute("content") || "";
                try {
                  const parsed = JSON.parse(raw) as unknown;
                  if (isRecord(parsed)) {
                    parsedMeta = parsed;
                    parsedName = candidate.name;
                    break;
                  }
                } catch {
                  // try next candidate
                }
              }

              if (!parsedMeta) {
                checks.push({
                  id: "embed_meta",
                  title: "Embed meta JSON",
                  level: "warn",
                  detail: "Could not parse embed meta content as JSON.",
                  points: 5,
                });
                points += 5;
              } else {
                const issues = validateEmbedMeta(parsedMeta, htmlRes.finalUrl);
                if (issues.length > 0) {
                  checks.push({
                    id: "embed_meta",
                    title: `${parsedName} meta schema`,
                    level: "warn",
                    detail: issues.slice(0, 6).join(", "),
                    points: 8,
                  });
                  points += 8;
                } else {
                  checks.push({ id: "embed_meta", title: `${parsedName} meta tag`, level: "pass", points: 0 });
                }
              }
            }
          } catch {
            // ignore
          }

          if (!found) {
            checks.push({
              id: "embed_meta",
              title: "Embed meta tag",
              level: "warn",
              detail: 'Could not find meta[name="fc:miniapp"] or meta[name="fc:frame"] in homeUrl HTML.',
              points: 5,
            });
            points += 5;
          }
        }
      }

      const score = clamp(points, 0, 100);

      setSummary({
        input,
        source: derived.source,
        baseAppUrl: derived.baseAppUrl,
        origin,
        manifestUrl,
        manifestType,
        homeUrl: normalizedHomeUrl ?? homeUrl,
        profile,
        score,
        level: riskLevel(score),
        checks,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  };

  const scoreBadge = useMemo(() => {
    if (!summary) return null;
    const label =
      summary.level === "critical"
        ? "Critical"
        : summary.level === "high"
          ? "High"
          : summary.level === "medium"
            ? "Medium"
            : "Low";
    return (
      <span className={buildBadgeClass(summary.level)}>
        Risk: {label} · {summary.score}/100
      </span>
    );
  }, [summary]);

  const checkGroups = useMemo(() => {
    if (!summary) return null;
    const fails = summary.checks.filter((c) => c.level === "fail");
    const warns = summary.checks.filter((c) => c.level === "warn");
    const passes = summary.checks.filter((c) => c.level === "pass");
    return { fails, warns, passes };
  }, [summary]);

  const safeLinks = useMemo(() => {
    if (!summary) return null;
    return {
      baseApp: summary.baseAppUrl ? safeExternalHref(summary.baseAppUrl) : null,
      origin: safeExternalHref(summary.origin),
      manifest: safeExternalHref(summary.manifestUrl),
      home: summary.homeUrl ? safeExternalHref(summary.homeUrl) : null,
    };
  }, [summary]);

  const preview = useMemo(() => {
    if (!summary?.profile) return null;

    const originBase = summary.origin;
    const resolveAsset = (value?: string) => (value ? resolveHttpUrl(value, originBase) : null);

    const heroCandidate =
      summary.profile.heroImageUrl ??
      summary.profile.imageUrl ??
      summary.profile.ogImageUrl ??
      summary.profile.screenshotUrls[0];

    return {
      appName: summary.profile.name,
      subtitle: summary.profile.tagline ?? summary.profile.subtitle ?? summary.profile.description,
      heroSrc: resolveAsset(heroCandidate),
      iconSrc: resolveAsset(summary.profile.iconUrl),
      manifestType: summary.manifestType,
    };
  }, [summary]);

  // 체인 및 권한 인사이트 데이터
  const insights = useMemo(() => {
    if (!summary?.profile) return null;

    const profile = summary.profile;
    const chains = profile.requiredChains;
    const capabilities = profile.requiredCapabilities;

    // 체인 정보 파싱 (eip155:8453 -> Base Mainnet)
    const chainLabels: Record<string, { name: string; icon: string }> = {
      "eip155:1": { name: "Ethereum", icon: "⟠" },
      "eip155:8453": { name: "Base", icon: "🔵" },
      "eip155:84532": { name: "Base Sepolia", icon: "🔵" },
      "eip155:10": { name: "Optimism", icon: "🔴" },
      "eip155:42161": { name: "Arbitrum", icon: "🔷" },
      "eip155:137": { name: "Polygon", icon: "🟣" },
      "eip155:43114": { name: "Avalanche", icon: "🔺" },
      "eip155:56": { name: "BNB Chain", icon: "🟡" },
    };

    const parsedChains = chains.map((chain) => ({
      raw: chain,
      ...(chainLabels[chain] || { name: chain.replace("eip155:", "Chain "), icon: "⛓️" }),
    }));

    // 고위험 권한 분류
    const highRiskCaps = [
      "actions.sendToken",
      "actions.swapToken",
      "wallet.getEthereumProvider",
      "wallet_sendCalls",
      "eth_sendTransaction",
      "eth_signTypedData_v4",
      "personal_sign",
      "actions.requestCameraAndMicrophoneAccess",
    ];

    const mediumRiskCaps = [
      "actions.signIn",
      "actions.composeCast",
      "actions.viewProfile",
    ];

    const categorizedCaps = capabilities.map((cap) => {
      const isHighRisk = highRiskCaps.some((hr) => cap.includes(hr));
      const isMediumRisk = mediumRiskCaps.some((mr) => cap.includes(mr));
      return {
        name: cap,
        risk: isHighRisk ? "high" : isMediumRisk ? "medium" : "low",
        shortName: cap.replace("actions.", "").replace("wallet.", ""),
      };
    });

    const highRiskCount = categorizedCaps.filter((c) => c.risk === "high").length;
    const mediumRiskCount = categorizedCaps.filter((c) => c.risk === "medium").length;
    const lowRiskCount = categorizedCaps.filter((c) => c.risk === "low").length;
    const totalCaps = capabilities.length;

    // 위험도 레벨 계산
    type RiskLevel = "critical" | "high" | "medium" | "low";
    let permissionRisk: RiskLevel = "low";
    if (highRiskCount >= 4) permissionRisk = "critical";
    else if (highRiskCount >= 2) permissionRisk = "high";
    else if (highRiskCount >= 1 || mediumRiskCount >= 3) permissionRisk = "medium";

    return {
      chains: parsedChains,
      capabilities: categorizedCaps,
      stats: {
        total: totalCaps,
        high: highRiskCount,
        medium: mediumRiskCount,
        low: lowRiskCount,
      },
      permissionRisk,
    };
  }, [summary]);

  const specBadges = useMemo(() => {
    if (!summary?.profile) return null;

    type Tone = "ok" | "warn" | "fail";
    type Badge = { label: string; tone: Tone };

    const profile = summary.profile;
    const originBase = summary.origin;

    const textBadge = (label: string, value: string | undefined, max: number, required: boolean): Badge => {
      if (!value) return { label: `${label}: missing`, tone: required ? "fail" : "warn" };
      const len = value.length;
      const tone: Tone = len <= max ? "ok" : "warn";
      return { label: `${label}: ${len}/${max}`, tone };
    };

    const urlBadge = (label: string, value: string | undefined, required: boolean): Badge => {
      if (!value) return { label: `${label}: missing`, tone: required ? "fail" : "warn" };
      if (value.length > 1024) return { label: `${label}: too long`, tone: "warn" };
      const resolved = resolveHttpUrl(value, originBase);
      if (!resolved) return { label: `${label}: invalid`, tone: required ? "fail" : "warn" };
      if (!resolved.startsWith("https://")) return { label: `${label}: not https`, tone: "fail" };
      const isAbsolute = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(value);
      if (!isAbsolute) return { label: `${label}: relative`, tone: "warn" };
      return { label: `${label}: ok`, tone: "ok" };
    };

    const badges: Badge[] = [];
    badges.push(textBadge("Name", profile.name, 32, true));

    if (summary.manifestType === "miniapp") {
      badges.push(textBadge("Subtitle", profile.subtitle, 30, false));
      badges.push(textBadge("Tagline", profile.tagline, 30, true));
      badges.push(textBadge("OG title", profile.ogTitle, 30, false));
      badges.push(textBadge("OG desc", profile.ogDescription, 100, false));
      badges.push(urlBadge("Icon", profile.iconUrl, true));
      badges.push(urlBadge("Hero", profile.heroImageUrl, true));
      badges.push({ label: `Noindex: ${profile.noindex === true ? "true" : "false/absent"}`, tone: profile.noindex ? "ok" : "warn" });
    } else if (summary.manifestType === "frame") {
      badges.push(textBadge("Button", profile.buttonTitle, 32, false));
      badges.push(textBadge("Desc", profile.description, 130, false));
      badges.push(urlBadge("Icon", profile.iconUrl, true));
      badges.push(urlBadge("Image", profile.imageUrl, true));
    } else {
      badges.push(urlBadge("Icon", profile.iconUrl, false));
    }

    return badges;
  }, [summary]);

  const resultCounts = useMemo(() => {
    if (!checkGroups) return null;
    return `FAIL ${checkGroups.fails.length} · WARN ${checkGroups.warns.length} · PASS ${checkGroups.passes.length}`;
  }, [checkGroups]);

  // 결과 보기 상태
  const showResults = Boolean(summary && checkGroups);

  return (
    <main className={styles.main}>
      {/* Vigil cloud background */}
      <DynamicDotBackground
        baseColor="#0a0b0d"
        cloudColor="#32353d"
        highlightColor="#0090de"
        accentColor="#0033A0"
        density={0.7}
        speed={0.2}
        opacity={0.94}
        contrast={1.35}
        mouseStrength={0.3}
        className={styles.dynamicBackground}
      />
      <MiniKitReadyShell />

      {/* 상단 미니 스캔 바 - 결과 있을 때만 표시 */}
      <div className={`${styles.topScanBar} ${showResults ? styles.topScanBarVisible : ""}`}>
        <form
          className={styles.topScanForm}
          onSubmit={(e) => {
            e.preventDefault();
            void scan();
          }}
        >
          <span className={styles.topScanPrefix}>base.app/app/</span>
          <input
            className={styles.topScanInput}
            value={appSite}
            onChange={(e) => setAppSite(e.target.value)}
            placeholder="app-domain.com"
            inputMode="url"
            aria-label="Mini app domain"
          />
          <button className={styles.topScanButton} type="submit" disabled={loading}>
            {loading ? "..." : "Scan"}
          </button>
          <button
            className={styles.topScanButtonSecondary}
            type="button"
            onClick={() => {
              setAppSite("");
              resetResults();
              setTimeout(() => inputRef.current?.focus(), 100);
            }}
          >
            ← New
          </button>
        </form>
      </div>

      {/* 메인 히어로 스캐너 - 결과 없을 때 화면 중앙 */}
      <section className={`${styles.scannerHero} ${showResults ? styles.scannerHeroHidden : ""}`}>
        <div className={styles.scannerHeroContent}>
          <img
            className={styles.scannerHeroLogo}
            src="/brand/vigil-logo-5.svg"
            width={256}
            height={256}
            alt=""
            aria-hidden="true"
          />
          <h1 className={styles.scannerHeroTitle}>Scan before you open.</h1>
          <p className={styles.scannerHeroSubtitle}>
            Paste a mini app URL to check for risky signals
          </p>

          <form
            className={styles.scannerHeroForm}
            onSubmit={(e) => {
              e.preventDefault();
              void scan();
            }}
          >
            <div className={styles.scannerInputWrapper}>
              <span className={styles.scannerInputPrefix}>https://base.app/app/</span>
              <input
                ref={inputRef}
                className={styles.scannerHeroInput}
                id="miniapp-url"
                name="miniappUrl"
                value={appSite}
                onChange={(e) => setAppSite(e.target.value)}
                onFocus={handleInputFocus}
                placeholder="app-domain.com"
                inputMode="url"
                aria-label="Mini app domain"
                autoFocus
              />
            </div>
            <button className={styles.scannerHeroButton} type="submit" disabled={loading || !appSite.trim()}>
              {loading ? "Scanning…" : "Scan"}
            </button>
          </form>

          {error && <div className={styles.scannerHeroError}>{error}</div>}

          <p className={styles.scannerHeroNote}>
            We don&apos;t store what you enter. Analysis runs in your browser.
          </p>
        </div>
      </section>

      {/* 스캔 결과 컨테이너 */}
      <div className={`${styles.resultsContainer} ${showResults ? styles.resultsContainerVisible : ""}`}>
        {summary && checkGroups && (
          <div className={styles.resultsInner}>
            {/* 결과 요약 헤더 */}
            <div className={styles.resultsSummaryHeader}>
              <div className={styles.resultsSummaryBadges}>
                {scoreBadge}
                {resultCounts && <span className={styles.countBadge}>{resultCounts}</span>}
              </div>
              <div className={styles.resultsSummaryMeta}>
                <span className={styles.mono}>{summary.origin}</span>
              </div>
            </div>

            {summary.source === "base_app" && (
              <div className={styles.warningBanner} role="alert">
                <strong>⚠️ Passthrough:</strong> Target is <strong>{summary.origin}</strong>
              </div>
            )}

            {/* 앱 프리뷰 카드 */}
            <div className={styles.resultsPreview}>
              <div className={`${styles.featuredCard} ${styles.featuredCardCompact}`}>
                {preview?.heroSrc ? (
                  <img className={styles.featuredHero} src={preview.heroSrc} alt="" loading="lazy" referrerPolicy="no-referrer" />
                ) : (
                  <div className={styles.featuredHeroPlaceholder} />
                )}
                <div className={styles.featuredOverlay} />
                {!preview?.heroSrc && (
                  <div className={styles.heroEmpty}>
                    <div className={styles.heroEmptyTitle}>Preview</div>
                    <div className={styles.heroEmptySubtitle}>No hero image found</div>
                  </div>
                )}
                <div className={styles.featuredBottom}>
                  <div className={styles.featuredApp}>
                    <div className={styles.featuredIconWrap}>
                      {preview?.iconSrc ? (
                        <img className={styles.featuredIcon} src={preview.iconSrc} alt="" loading="lazy" referrerPolicy="no-referrer" />
                      ) : (
                        <div className={styles.featuredIconFallback} />
                      )}
                    </div>
                    <div className={styles.featuredText}>
                      <div className={styles.featuredName}>{preview?.appName || "Unknown"}</div>
                      <div className={styles.featuredSubtitle}>{preview?.subtitle || "—"}</div>
                    </div>
                  </div>
                  <span className={styles.getPill}>Get</span>
                </div>
              </div>
            </div>

            {/* 체인 & 권한 인사이트 */}
            {insights && (
              <div className={styles.insightsSection}>
                {/* 지원 체인 */}
                <div className={styles.insightCard}>
                  <div className={styles.insightHeader}>
                    <span className={styles.insightTitle}>⛓️ Supported Chains</span>
                    <span className={styles.insightCount}>{insights.chains.length}</span>
                  </div>
                  <div className={styles.chainList}>
                    {insights.chains.length > 0 ? (
                      insights.chains.map((chain) => (
                        <span key={chain.raw} className={styles.chainChip}>
                          <span className={styles.chainIcon}>{chain.icon}</span>
                          {chain.name}
                        </span>
                      ))
                    ) : (
                      <span className={styles.emptyHint}>No chains specified</span>
                    )}
                  </div>
                </div>

                {/* 권한 요약 */}
                <div className={styles.insightCard}>
                  <div className={styles.insightHeader}>
                    <span className={styles.insightTitle}>🔐 Permissions</span>
                    <span className={`${styles.insightRisk} ${styles[`risk${insights.permissionRisk.charAt(0).toUpperCase() + insights.permissionRisk.slice(1)}`]}`}>
                      {insights.permissionRisk.toUpperCase()}
                    </span>
                  </div>
                  
                  {/* 권한 통계 바 */}
                  <div className={styles.permissionStats}>
                    <div className={styles.permissionBar}>
                      {insights.stats.high > 0 && (
                        <div
                          className={`${styles.permissionSegment} ${styles.permissionHigh}`}
                          style={{ width: `${(insights.stats.high / insights.stats.total) * 100}%` }}
                          title={`High risk: ${insights.stats.high}`}
                        />
                      )}
                      {insights.stats.medium > 0 && (
                        <div
                          className={`${styles.permissionSegment} ${styles.permissionMedium}`}
                          style={{ width: `${(insights.stats.medium / insights.stats.total) * 100}%` }}
                          title={`Medium risk: ${insights.stats.medium}`}
                        />
                      )}
                      {insights.stats.low > 0 && (
                        <div
                          className={`${styles.permissionSegment} ${styles.permissionLow}`}
                          style={{ width: `${(insights.stats.low / insights.stats.total) * 100}%` }}
                          title={`Low risk: ${insights.stats.low}`}
                        />
                      )}
                    </div>
                    <div className={styles.permissionLegend}>
                      <span className={styles.legendItem}>
                        <span className={`${styles.legendDot} ${styles.permissionHigh}`} />
                        High {insights.stats.high}
                      </span>
                      <span className={styles.legendItem}>
                        <span className={`${styles.legendDot} ${styles.permissionMedium}`} />
                        Med {insights.stats.medium}
                      </span>
                      <span className={styles.legendItem}>
                        <span className={`${styles.legendDot} ${styles.permissionLow}`} />
                        Low {insights.stats.low}
                      </span>
                    </div>
                  </div>

                  {/* 권한 목록 */}
                  <div className={styles.capabilityList}>
                    {insights.capabilities.map((cap) => (
                      <span
                        key={cap.name}
                        className={`${styles.capChip} ${styles[`cap${cap.risk.charAt(0).toUpperCase() + cap.risk.slice(1)}`]}`}
                        title={cap.name}
                      >
                        {cap.shortName}
                      </span>
                    ))}
                    {insights.capabilities.length === 0 && (
                      <span className={styles.emptyHint}>No capabilities requested</span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* 메타 정보 */}
            <div className={styles.resultMeta}>
              {summary.baseAppUrl && (
                <div className={styles.metaRow}>
                  <span className={styles.metaLabel}>Base app</span>
                  {safeLinks?.baseApp ? (
                    <a className={`${styles.mono} ${styles.link}`} href={safeLinks.baseApp} target="_blank" rel="noreferrer">
                      {summary.baseAppUrl}
                    </a>
                  ) : (
                    <span className={styles.mono}>{summary.baseAppUrl}</span>
                  )}
                </div>
              )}
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Origin</span>
                {safeLinks?.origin ? (
                  <a className={`${styles.mono} ${styles.link}`} href={safeLinks.origin} target="_blank" rel="noreferrer">
                    {summary.origin}
                  </a>
                ) : (
                  <span className={styles.mono}>{summary.origin}</span>
                )}
              </div>
              <div className={styles.metaRow}>
                <span className={styles.metaLabel}>Manifest</span>
                {safeLinks?.manifest ? (
                  <a className={`${styles.mono} ${styles.link}`} href={safeLinks.manifest} target="_blank" rel="noreferrer">
                    {summary.manifestUrl}
                  </a>
                ) : (
                  <span className={styles.mono}>{summary.manifestUrl}</span>
                )}
              </div>
            </div>

            {/* 스펙 뱃지 */}
            {specBadges && (
              <div className={styles.chipRow}>
                {specBadges.map((b) => (
                  <span key={b.label} className={styles.chip} data-tone={b.tone}>
                    {b.label}
                  </span>
                ))}
              </div>
            )}

            {/* 체크 결과 */}
            {(checkGroups.fails.length > 0 || checkGroups.warns.length > 0) && (
              <ul className={styles.checkList}>
                {[...checkGroups.fails, ...checkGroups.warns].map((c) => (
                  <li key={c.id} className={styles.checkItem} data-level={c.level}>
                    <div className={styles.checkTop}>
                      <span className={styles.checkPill}>{c.level.toUpperCase()}</span>
                      <span className={styles.checkTitle}>{c.title}</span>
                      <span className={styles.checkPoints}>{formatPoints(c.points)}</span>
                    </div>
                    {c.detail && <div className={styles.checkDetail}>{c.detail}</div>}
                  </li>
                ))}
              </ul>
            )}

            {checkGroups.fails.length === 0 && checkGroups.warns.length === 0 && (
              <div className={styles.hint}>
                No WARN/FAIL signals found. Still review before approving.
              </div>
            )}

            {checkGroups.passes.length > 0 && (
              <details className={styles.details}>
                <summary className={styles.detailsSummary}>
                  Passed checks ({checkGroups.passes.length})
                </summary>
                <ul className={styles.checkList}>
                  {checkGroups.passes.map((c) => (
                    <li key={c.id} className={styles.checkItem} data-level={c.level}>
                      <div className={styles.checkTop}>
                        <span className={styles.checkPill}>{c.level.toUpperCase()}</span>
                        <span className={styles.checkTitle}>{c.title}</span>
                        <span className={styles.checkPoints}>{formatPoints(c.points)}</span>
                      </div>
                      {c.detail && <div className={styles.checkDetail}>{c.detail}</div>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </div>

      <footer className={styles.siteFooter}>
        <a className={styles.siteFooterLink} href="/terms">
          Terms of Service
        </a>
        <span className={styles.siteFooterDivider} aria-hidden="true">
          ·
        </span>
        <span className={styles.siteFooterNote}>
          Made by{" "}
          <a
            className={styles.siteFooterLink}
            href="https://x.com/zer0luck"
            target="_blank"
            rel="noreferrer"
          >
            zer0luck
          </a>
        </span>
      </footer>
    </main>
  );
}
