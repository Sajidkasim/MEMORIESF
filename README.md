# Memories SF

An iPhone-first private memory vault for Sajid & Flaka (2013 to today). The Home screen shows your time together from your saved anniversary alongside your shared photo stack. Open the timeline to swipe through **Year Chapters**, jump straight to any year via the bottom thumb bar, read or add memories with fuzzy dates (`Exact day`, `Month`, `Season`, `Year`), add a partner note, search moments, or explore **Our places** on an offline world map.

## Run locally

Serve this directory over HTTP from the repository root:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`. No dependencies or build step are required. For a Home Screen check on an iPhone, serve the same files over HTTPS and use Safari's **Add to Home Screen** action.

## What's included in this local prototype

- **Year Chapters timeline** (`2013`–today) with horizontal year swiping, vertical in-year scrolling, per-year scroll restoration, and adaptive layouts for empty, single-photo, and dense years.
- **One-handed bottom thumb dock** (`‹ Year ▾ ›` + `Add`), 1-tap **Year Index** grid, and **"Surprise us"** random rediscovery.
- **Streamlined memory composer** with pre-filled active year, 1-tap Season pills, client-side **JPEG EXIF date detection**, duplicate-photo check, milestone toggle, and auto-saved drafts.
- **Story Reader** with swipeable photo gallery, tap-to-zoom, swipe-down dismiss, and co-authored **"Add your side"** partner notes.
- **Vault settings** with custom cover photo, anniversary date (dynamically wired to the unlock veil), optional unlock toggle with 15-minute grace window, recurring **Apple Calendar (`.ics`)** anniversary reminder export, and **JSON vault backup**.
- **IndexedDB v2 storage** separating lightweight memory metadata from individual resized photo blobs & thumbnails.

## Next step for shared multi-device release

Before uploading real personal material for both Sajid and Flaka across separate devices, pair this frontend with two invite-only authenticated accounts (e.g., passkey / magic-link auth) and private signed cloud image storage (such as Cloudflare D1 + R2 or Supabase).
