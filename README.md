# All Our Days

An iPhone-first memory journal for two. The home screen shows time together from the saved anniversary, measured from midnight in the device's local time. Open Memories to browse the timeline, swipe through a photo gallery, write a letter, or open Our places. The theme follows the device until you choose light or dark.

## Run locally

Serve this directory over HTTP. For example, from the repository root:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173/. No dependencies or build step are required. For a Home Screen check on an iPhone, serve the same files at an HTTPS address accessible to the phone and use Safari’s **Add to Home Screen** action.

## Beta scope

Memory entries, processed photo uploads, and settings are stored in IndexedDB in the current browser. The sample entries are explicitly marked and can be cleared together in Settings. Editing a sample converts it to a regular memory so the changes survive a sample cleanup. The first chapter includes an editable record for the confirmed anniversary. The photographs are generated placeholders.

For the shared release, add two authenticated accounts, server-enforced membership, and private image storage before uploading personal material to a deployed instance. The beta has no sign-in, cross-device sync, or reminder delivery.

## Our places

**Our places** uses an offline world map from Natural Earth. Choose a suggested place in the memory editor or add coordinates for a custom pin. You can also save a place name by itself. The map, fonts and timer require no external API.
