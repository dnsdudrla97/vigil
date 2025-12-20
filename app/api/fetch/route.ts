export const runtime = "nodejs";

import dns from "node:dns/promises";
import net from "node:net";
import { NextResponse } from "next/server";

type FetchRequestBody = {
  url?: unknown;
};

const MAX_REDIRECTS = 4;
const TIMEOUT_MS = 8_000;
const MAX_BODY_BYTES = 1_000_000;

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".").map((p) => Number(p));
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return null;
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3];
}

function isPrivateIPv4(ip: string): boolean {
  const int = ipv4ToInt(ip);
  if (int === null) return true;

  const inCidr = (base: string, maskBits: number) => {
    const baseInt = ipv4ToInt(base);
    if (baseInt === null) return false;
    const mask = maskBits === 0 ? 0 : (~0 << (32 - maskBits)) >>> 0;
    return (int & mask) === (baseInt & mask);
  };

  return (
    inCidr("0.0.0.0", 8) ||
    inCidr("10.0.0.0", 8) ||
    inCidr("127.0.0.0", 8) ||
    inCidr("169.254.0.0", 16) ||
    inCidr("172.16.0.0", 12) ||
    inCidr("192.168.0.0", 16) ||
    inCidr("100.64.0.0", 10) ||
    inCidr("192.0.2.0", 24) ||
    inCidr("198.51.100.0", 24) ||
    inCidr("203.0.113.0", 24) ||
    inCidr("224.0.0.0", 4) ||
    inCidr("240.0.0.0", 4) ||
    ip === "255.255.255.255" ||
    ip === "169.254.169.254"
  );
}

function isPrivateIPv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === "::" || normalized === "::1") return true;
  if (normalized.startsWith("fe80:")) return true; // link-local
  if (normalized.startsWith("fc") || normalized.startsWith("fd")) return true; // unique local
  if (normalized.startsWith("2001:db8")) return true; // documentation
  // IPv4-mapped IPv6 addresses (::ffff:x.x.x.x)
  if (normalized.startsWith("::ffff:")) {
    const ipv4Part = normalized.slice(7);
    // Check if the IPv4 portion is private
    if (isPrivateIPv4(ipv4Part)) return true;
  }
  // IPv4-compatible IPv6 addresses (::x.x.x.x) - deprecated but check anyway
  const ipv4CompatMatch = normalized.match(/^::(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/);
  if (ipv4CompatMatch && isPrivateIPv4(ipv4CompatMatch[1])) return true;
  return false;
}

function isPrivateIp(ip: string): boolean {
  const kind = net.isIP(ip);
  if (kind === 4) return isPrivateIPv4(ip);
  if (kind === 6) return isPrivateIPv6(ip);
  return true;
}

function isBlockedHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === "localhost") return true;
  if (host.endsWith(".local")) return true;
  if (host.endsWith(".internal")) return true;
  if (host.endsWith(".lan")) return true;
  return false;
}

async function assertUrlAllowed(url: URL): Promise<void> {
  if (url.protocol !== "https:") throw new Error("Only https:// URLs are allowed");
  if (url.username || url.password) throw new Error("Credentials in URL are not allowed");
  if (url.port && url.port !== "443") throw new Error("Only the default HTTPS port is allowed");

  const hostname = url.hostname;
  if (!hostname) throw new Error("Missing hostname");
  if (isBlockedHostname(hostname)) throw new Error("Blocked hostname");

  const ipLiteral = net.isIP(hostname);
  if (ipLiteral) {
    if (isPrivateIp(hostname)) throw new Error("Private IPs are not allowed");
    return;
  }

  const records = await dns.lookup(hostname, { all: true });
  if (records.length === 0) throw new Error("DNS resolution failed");
  for (const record of records) {
    if (isPrivateIp(record.address)) {
      throw new Error("Hostname resolves to a private IP (blocked)");
    }
  }
}

async function fetchWithRedirects(url: URL, signal: AbortSignal) {
  const redirects: string[] = [];
  let currentUrl = url;

  for (let i = 0; i <= MAX_REDIRECTS; i += 1) {
    await assertUrlAllowed(currentUrl);

    const response = await fetch(currentUrl, {
      method: "GET",
      redirect: "manual",
      signal,
      headers: {
        "user-agent": "MiniAppSafetyScanner/1.0 (+https://base.org)",
        accept: "application/json,text/html,text/plain,*/*;q=0.1",
      },
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) return { response, finalUrl: currentUrl, redirects };
      const nextUrl = new URL(location, currentUrl);
      redirects.push(nextUrl.toString());
      currentUrl = nextUrl;
      continue;
    }

    return { response, finalUrl: currentUrl, redirects };
  }

  throw new Error("Too many redirects");
}

async function readLimitedBody(response: Response): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > MAX_BODY_BYTES) {
      await reader.cancel();
      throw new Error(`Response too large (>${MAX_BODY_BYTES} bytes)`);
    }
    chunks.push(value);
  }

  return Buffer.concat(chunks).toString("utf-8");
}

export async function POST(request: Request) {
  let body: FetchRequestBody;
  try {
    body = (await request.json()) as FetchRequestBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body" }, { status: 400 });
  }

  if (typeof body.url !== "string") {
    return NextResponse.json({ ok: false, error: "Missing `url`" }, { status: 400 });
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(body.url);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid URL" }, { status: 400 });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const { response, finalUrl, redirects } = await fetchWithRedirects(parsedUrl, controller.signal);
    const contentType = response.headers.get("content-type") || "";
    const bodyText = await readLimitedBody(response);

    return NextResponse.json({
      ok: true,
      inputUrl: parsedUrl.toString(),
      finalUrl: finalUrl.toString(),
      redirects,
      status: response.status,
      contentType,
      body: bodyText,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Fetch failed";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
