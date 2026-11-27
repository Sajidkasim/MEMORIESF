# Memories SF

An iPhone-first private memory vault for Sajid & Flaka (`2013` to today), built on **Cloudflare Workers + Workers Static Assets + D1 + private R2**.

## Project Layout

- `public/` — Zero-dependency mobile-first frontend (`index.html`, `styles.css`, `app.js`, `manifest.webmanifest`, `assets/`).
- `worker/index.js` — Cloudflare Worker serving `public/` assets and authenticated `/api/*` routes (WebAuthn ES256 Face ID Passkeys, one-time invite links, delta sync, and private R2 photo streaming).
- `migrations/0001_init.sql` — Cloudflare D1 SQLite schema (already applied to `memories-sf-db`).
- `wrangler.jsonc` — Cloudflare Workers Builds configuration wired to D1 (`memories-sf-db`), private R2 (`memories-sf-photos`), and Static Assets (`./public`).

## Run Locally

### Static offline preview (IndexedDB mode)
```sh
python3 -m http.server 4173 --bind 127.0.0.1 --directory public
```
Open `http://127.0.0.1:4173/`. When `/api/auth/me` is absent, the app automatically runs in local IndexedDB mode.

### Full-stack Cloudflare local dev & deploy (Cloud sync mode)
Install the Cloudflare CLI (`cf`, requires Node.js 22.18+):
```sh
npm install --global cf
cf auth login
```

Run locally with D1 + R2 bindings:
```sh
cf dev
```

Deploy to Cloudflare Workers (HTTPS):
```sh
cf deploy
```

## First-Time Two-Account Onboarding (Sajid & Flaka)

1. Deploy the Worker (`cf deploy`) and make sure your `workers.dev` subdomain (or custom domain) is enabled in the Cloudflare dashboard.
2. Open your one-time bootstrap invite link (`https://<your-vault-url>/?invite=<token>`) on Sajid's iPhone, add to Home Screen, and tap **Set up Face ID / Passkey**.
3. Open **Settings → Invite Flaka (or new phone)** to generate a 7-day one-time invite link and share it with Flaka so she can enroll Face ID on her iPhone.
4. Any memories, photos, cover photo changes, anniversary edits, or partner notes now sync privately across both iPhones via D1 and private R2 (zero public photo URLs).
