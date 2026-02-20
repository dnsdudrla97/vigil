# vigil

A wallet-free **Mini App safety checker**.
Enter a Mini App URL to fetch its manifest and score common risky signals.

## Goals

- URL-based safety checks (phishing/misconfiguration/high-risk capability hints)
- Prefer **client-side analysis** (remote fetches go through `/api/fetch` due to browser CORS)

## Features

- Mini App URL scan
  - Fetch `/.well-known/farcaster.json` and detect schema (`miniapp` vs `frame`)
  - Supports Base App links like `https://base.app/app/example.com` (resolves to `https://example.com/.well-known/farcaster.json`)
  - Check `homeUrl` / `webhookUrl` / capabilities / redirects, then generate a risk score
  - (When possible) inspect `homeUrl` HTML for `meta[name="fc:miniapp"]`
  - Base App preview + simple spec badges (length/required/https)

## Branding (Base)

- Base brand-kit assets are included in `public/brand/`.
  - `public/brand/base-square-blue.png` (app icon)
  - `public/brand/base-lockup-2color.png` (OG/hero)

## Local dev

```bash
cd demos/mini-apps/templates/minikit/mini-app-safety-scanner
npm install
npm run dev
```

If you see a Next.js error like `Cannot find module './xxx.js'` under `.next/server`, delete `.next` and restart dev:

```bash
rm -rf .next
npm run dev
```

Recommended env vars:

- `NEXT_PUBLIC_URL` — deploy domain (e.g., `https://your-domain.com`)
- `NEXT_PUBLIC_ONCHAINKIT_API_KEY` — required for Base App sharing
- `FARCASTER_ACCOUNT_ASSOCIATION_HEADER` / `FARCASTER_ACCOUNT_ASSOCIATION_PAYLOAD` / `FARCASTER_ACCOUNT_ASSOCIATION_SIGNATURE` — from Base Build verification
- `MINIAPP_NOINDEX` — set `false` for production indexing

## Publish as Mini App

1. Deploy on HTTPS (e.g., Vercel)
2. Verify `https://<domain>/.well-known/farcaster.json` is reachable
3. Disable Vercel Deployment Protection so Base Build can fetch your manifest
4. Generate `accountAssociation` in Base Build and add it via env vars
5. Set `MINIAPP_NOINDEX=false` for production indexing
6. Test in Base App

## Security notes

- `/api/fetch` is a CORS helper and includes **SSRF protections** (https-only, private IP blocking, redirect validation, response size limits).
- Scores are heuristic. Still review `to`, `amount`, and `chain` before you approve anything.

## License

This project is licensed under the **Apache License 2.0**.

- `LICENSE`: full Apache-2.0 terms
- `NOTICE`: project copyright notice

Why Apache-2.0 for this repo:

- permissive for commercial and non-commercial use
- explicit patent grant/termination terms
- widely used and OSI-approved for public open-source projects
