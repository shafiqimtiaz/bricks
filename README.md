# BRICKS

*Brick Rooms Induce Claustrophobia. Keep Smiling.*

A browser-based brick-breaker with Solo mode, a global leaderboard, and a live, single-board multiplayer mode.

**Play:** https://bricks.shafq.dev  
**Multiplayer Lobby:** https://bricks.shafq.dev/multiplayer

The BRICKS home screen opens a unified **Lobby** with **Single Player** and **Multiplayer** choices, consistent pixel graphics and a compact in-game menu. Multiplayer keeps one authoritative room-shaped game world, chosen from the host's aspect ratio, and rotates the board locally so **every player sees their own paddle at the bottom**. The shared brick generator reflows square cells across portrait, tablet, desktop and TV layouts without stretching the game. Side paddles are proportionally balanced against top/bottom paddles; all four seats continue sharing the same bricks, balls and power-ups. Players keep their side as friends join or leave, without snapping to a new camera. Reopening a seat in another tab moves control to that tab rather than endlessly reconnecting the original tab. Use **COPY LINK** in a room to invite friends: opening a room-specific invite URL puts the guest straight into the room under their saved name or a random adjective–noun one, which they can change there. During a round every player has one colour for paddle, ball and score, and dragging anywhere on the board moves the paddle unless there is a ball to serve. Existing authenticated members resume their seat without duplicating it. Only `/multiplayer/CODE` invite links are supported; manual code joining remains available. Multiplayer boards come from the same generator as Solo: each round gets a fresh seed and is a complete brick field (walls, colour regions, corridors, power-ups) built on a smaller field that leaves a lane in front of every paddle. New boards use V4, a symmetric hybrid of the original eight geometric families and the newer ricochet mechanics. Every level is mirrored left-to-right and keeps the original concentric rings, lattices, nested shapes, chambers, bands, mosaics, organic regions, and spirals. Seeded reflector channels, two- or three-cell entrances, small ricochet pockets, and occasional reactive-brick clusters add variety without replacing each level with the same enclosure. Shared seed links always open V4; old version query parameters are ignored. There are no numbered levels. See [the multiplayer plan](docs/MULTIPLAYER_REDESIGN.md) for implemented features and remaining parity/testing work.

**Liminal Edition:** During gameplay, the CRT look, animations, and procedural V4 geometry are unchanged; persistent statistics are hidden in the hamburger menu and brief notices appear only on important events. Stereo MIDI-like notes use a subdued hallway reverb. The stage stays centred when menus and results panels open, with no panel-dependent resizing.

Solo opens with the paddle under a pulsing starter brick, so the first tap earns a power-up. While the ball is in play, dragging anywhere on the court moves the paddle; before a serve, dragging above the paddle aims.

**Classic** advances its board only after a lost life; once 15% of the bricks are left, every paddle return fires a beam up the columns above the paddle. It ranks completed runs by **Best Time**. **Infinite** automatically descends every 8 seconds initially and keeps accelerating (taller bricks on wide screens wait proportionally longer). Solo Infinite returns a ball missed in the first 30 seconds of play without costing a life, cracks unbreakable reflectors into plain bricks halfway down, and lets paddle returns fire a short beam through the nearest rows while the wall is within three rows of the line. Multiplayer Infinite keeps its 2.5-second minimum interval and spreads its wall from the middle toward every occupied edge; a wall that reaches a paddle costs the team one life and is knocked back, and the last life ends the round. The opening formation uses the same complete V4 pattern and original brick size as Classic, without cropping rows or shrinking the level. The timed crash still creates the increasing pressure. Infinite ranks **Best Score**, calculated by actual break/hit/return points with combo multipliers, and displays bricks broken and maximum combo. A run shows the score to beat (that board's best on the daily, otherwise the mode's best on this device) and announces a new best as it happens. **Daily** is one Classic board a day (UTC), the same size on every screen, with its own score ranking; it opens from the start screen, the result panel and the menu. The worldwide leaderboard has Time, Score and Daily tabs; swipe horizontally on touch screens to switch between them. Best Time records remain in `leaderboard_times`, while Best Score records use `leaderboard_scores`. Scores are community-submitted. Player renaming uses an in-game dialog.

## Pop-song MIDI playback

BRICKS can play MIDI files that you supply yourself. Download a `.mid` or `.midi` file (for example, from [BitMidi](https://bitmidi.com/)), open the in-game menu, choose **IMPORT MIDI**, and select one or more files. The **Music library** selector switches among your imported tracks and the built-in board melodies. Up to 12 extracted melody tracks are stored in your browser for use in Solo or Multiplayer; no file is uploaded to the game server.

Each brick hit plays **one MIDI note immediately**, with no automatic backing track or scheduled phrase. The game guesses the lead melody track; for complex multi-instrument MIDIs, this may not be the recognizable vocal line. Importing a MIDI does not authorize redistribution of its underlying song or arrangement. Commercial pop-song MIDI files are **not bundled with the public game**.

## Install as an app

Open BRICKS in a browser over HTTPS. On Chrome or Edge, use **Install app** from the address bar or browser menu; on Android Chrome use **Install app** or **Add to Home screen**. On iPhone or iPad, use Safari's Share menu and **Add to Home Screen**.

The installed app launches in a standalone window. Single Player can reopen offline after the initial online visit; live multiplayer rooms and world rankings still require internet access.

## Development and deployment

Requires Node.js 22.18 or later. Cloudflare Workers serves production requests; no always-running Node server is required.

```sh
npm install
npm run dev      # Run locally
npm run build    # Build/validate without uploading
npm run check    # Equivalent dry-run validation
npm test         # Shared-board regression tests
npm run deploy   # Deploy to Cloudflare
```

For a manual deployment, log in once with `npx wrangler login` or set `CLOUDFLARE_API_TOKEN`.

### Cloudflare Workers Builds (GitHub)

The Worker `bricks` is linked to [shafiqimtiaz/bricks-asmr](https://github.com/shafiqimtiaz/bricks-asmr). Workers Builds watches `main` and deploys from the repository root.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | `/` |
| Build command | `npm test && npm run build` |
| Deploy command | `npm run deploy` |
| Preview builds | Disabled |
| Build Node.js version | 24 (Cloudflare's default) |

The Build system uses an existing **user-scoped Cloudflare build token**; replace it with a dedicated Bricks token when one can be provisioned. Keep credentials in Cloudflare, never in GitHub source.

### Configuration and bindings

[wrangler.jsonc](wrangler.jsonc) is the **only** Worker deployment configuration. Cloudflare's beta `cf deploy` CLI currently rejects the first unattended deployment of a Worker that was previously uploaded via Cloudflare's script API; we switched to the supported Wrangler CLI to avoid that problem.

| Binding | Resource |
| --- | --- |
| `DB` | Existing D1 `786779d1-68ed-49d0-a6ee-434d76143b85` |
| `ROOMS` | Existing SQLite Durable Object class `BrickRoom`, migration `v1` |

Do not change, clear, or recreate these resources as part of app deployment. `schema.sql` is reference-only and must not be automatically applied to production.

`migrations/0002_leaderboard_scores.sql` adds the independent score table and ranking index; apply it once to the existing D1 database before deploying the score API.

### Current source

- `src/index.js` — routing and the leaderboard API
- `src/solo.html`, `src/leaderboard.html` — the Solo game and leaderboard pages
- `src/engine.js` — the one game simulation (bricks, balls, paddles, power-ups, lives, crusher) used by Solo in the browser and by every multiplayer room
- `src/multi.js` — multiplayer routing and the Durable Object that owns lobby, seats, auth, reconnects and broadcasts around one engine state per round
- `src/multiplayer.html` — the multiplayer lobby and game client
- `src/game-core.js` — shared physics helpers, the legacy board generator, player camera, stage layout, brick art and sound. The pages are imported as text and shared functions are injected when served.
- `src/level-v4.js` — mirrored procedural geometry overlay: reflector channels, usable entrances, and rare bounded domino reactions, built on the original eight geometric families.
- `public/preview.png` — the picture chats show for a BRICKS link; its title and text come from `src/pwa.js`
- `docs/MULTIPLAYER_REDESIGN.md` — shared-board implementation, accepted layout and remaining TypeScript/physics parity tasks

The future TypeScript migration is described in the design document, not implemented by this build-system change.

### After each deployment

Verify:

1. `/` — original Solo game
2. `/leaderboard` — leaderboard
3. `/multiplayer` — one responsive shared board, live room and occupied edge paddles
4. D1 and Durable Object bindings still resolve correctly
