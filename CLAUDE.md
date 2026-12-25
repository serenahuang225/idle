# CLAUDE.md

Two independent Expo SDK 56 games in plain JavaScript: Toilet Tycoon (`mobile/`) and Bubble Bungalow (`spa/`). The root package holds the Three.js, Vite and Playwright tooling. There are three separate `package.json` files, and no workspaces, linter or type checker.

## Commands

Run everything from the repo root: the scripts and tests use paths relative to it.

```bash
npm start                         # Toilet Tycoon, port 8081
npm run spa                       # Bubble Bungalow, port 8082
node scripts/bundle-toilet.mjs    # scenes/toilet -> mobile/room.js
node scripts/bundle-spa.mjs       # scenes/spa -> spa/room.js
npm test                          # needs the 8081 server
npm run spa-test                  # needs the 8082 server
node tests/spa/art.mjs            # no server or browser needed
```

- Browser tests use installed Google Chrome (`channel: "chrome"`), not Playwright's Chromium.
- `tests/toilet/idle.mjs` and `tests/toilet/rooms.mjs` are not part of `npm test`. Run them directly.
- Tests overwrite tracked images in `screenshots/`. Don't commit those changes unless the visuals were meant to change.

## Scenes

- `mobile/room.js` and `spa/room.js` are generated and committed. Never edit them. Edit `scenes/`, run the bundle script and commit both.
- `room.js` is an HTML page in a string. `Scene.js` loads it in a WebView and `Scene.web.js` in an iframe. Keep the two wrappers in sync.
- The app sends state to the scene by calling `window.pulse(design)`. `design` must be JSON-serializable.
- Only the spa scene sends messages back: `{ station, action, worker, ... }` goes to `onPick`, then `mapAction` in `spa/index.js`.
- `scenes/spa/` imports `spa/trails.mjs`, so changes there affect both the game and the bundle. Rebuild after editing it.
- `scripts/bundle-spa.mjs` embeds a font from `spa/node_modules`, so install the spa dependencies first.

## Game logic

- Toilet Tycoon: income and offline payouts are in `mobile/idle.js`, goals in `mobile/goals.js`. The rest, including rooms, prestige and UI, is in `mobile/index.js`.
- Bubble Bungalow: all rules are in `spa/game.js`, map layout and pathfinding in `spa/trails.mjs`, milestone names in `spa/transformations.js`, UI in `spa/index.js`.
- State updates return new objects. Actions that aren't allowed return the same `g`, and tests rely on that.
- Time is driven by timestamps. The same `advance` handles live ticks and offline catch-up, capped at 28,800 seconds.

## Things that must stay in sync

- `shore()` in `spa/trails.mjs` and the fragment shader in `scenes/spa/ground.mjs` both define the shoreline.
- Station 18 is the house special and changes with the resort. Its milestone track and art index is `18 + place`.
- Milestone levels (2, 5, 10, 20, 30, 40, 50) are in `spa/transformations.js` and hardcoded again in `scenes/spa/scene.js`.
- Milestone names in `spa/transformations.js` match the art in `scenes/spa/art.mjs`. `tests/spa/art.mjs` checks that every milestone changes the scene, not that it matches its name.

## Saves

- AsyncStorage keys are `tycoon1` (Toilet Tycoon) and `snooze1` (Bubble Bungalow). Renaming one wipes players' progress.
- Old saves must keep loading. Give new fields a default in `initial`, and in `fresh()` for per-resort spa state. Spa migrations go in `restore()`.
- Saves refer to stations, upgrades, resorts and collectibles by array index, and to goals by numeric ID. Append new ones; don't reorder. Spa code also hardcodes 18 as the house special, so adding a station needs extra care.
