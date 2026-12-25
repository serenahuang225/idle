# CLAUDE.md

Two independent Expo SDK 56 games in plain JavaScript: Toilet Tycoon (`mobile/`) and Bubble Bungalow (`spa/`). The root package holds the Three.js, Vite and Playwright tooling. There are three separate `package.json` files, and no workspaces, linter or type checker.

## Commands

Run everything from the repo root: the scripts and tests use paths relative to it.

```bash
npm start                         # Toilet Tycoon, port 8081
npm run spa                       # Bubble Bungalow, port 8082
node scripts/bundle-toilet.mjs    # scenes/toilet -> mobile/room.js
node scripts/bundle-spa.mjs       # scenes/spa -> spa/room.js
node scripts/render-resorts.mjs   # spa/room.js -> spa/resorts/ and spa/guests/ photos
node scripts/make-sounds.mjs      # music and chimes in spa/sounds/ (macOS only)
npm test                          # needs the 8081 server
npm run spa-test                  # needs the 8082 server
node tests/spa/art.mjs            # no server or browser needed
node tests/spa/saves.mjs          # no server or browser needed
node tests/spa/delights.mjs       # no server or browser needed
node tests/spa/pacing.mjs         # no server or browser needed
```

- Browser tests use installed Google Chrome (`channel: "chrome"`), not Playwright's Chromium.
- `tests/toilet/idle.mjs` and `tests/toilet/rooms.mjs` are not part of `npm test`. Run them directly.
- Tests overwrite tracked images in `screenshots/`. Don't commit those changes unless the visuals were meant to change.

## Scenes

- `mobile/room.js` and `spa/room.js` are generated and committed. Never edit them. Edit `scenes/`, run the bundle script and commit both.
- `room.js` is an HTML page in a string. `Scene.js` loads it in a WebView and `Scene.web.js` in an iframe. Keep the two wrappers in sync.
- The app sends state to the scene by calling `window.pulse(design)`. `design` must be JSON-serializable.
- Only the spa scene sends messages back: `{ station, action, ... }` goes to `onPick`, then `mapAction` in `spa/index.js`.
- The spa map fills the screen and the controls float over it. `inset` is the space the controls cover now, so the scene centers in what's left. `frame` is the space they cover with no tray open, and sets the zoomed-out scale.
- Dragging crew calls `window.drag(x, y, ok)` and `window.drop(worker)` through the `handle` prop, because state updates are too slow for it. Coordinates are screen pixels, so the scene must start at the top left of the screen.
- Price signs, status bubbles and the placing controls are HTML inside `scenes/spa/scene.js`. Everything else is React Native.
- `scenes/spa/` imports `spa/trails.mjs`, so changes there affect both the game and the bundle. Rebuild after editing it.
- `scripts/bundle-spa.mjs` embeds a font from `spa/node_modules`, so install the spa dependencies first.

## Game logic

- Toilet Tycoon: income and offline payouts are in `mobile/idle.js`, goals in `mobile/goals.js`. The rest, including rooms, prestige and UI, is in `mobile/index.js`.
- Bubble Bungalow: all rules are in `spa/game.js`, map layout and pathfinding in `spa/trails.mjs`, milestone names in `spa/transformations.js`. The main screen and its trays are in `spa/index.js`, shared glass components in `spa/ui.js`, and `Crew.js`, `Travel.js` and `Tour.js` hold the rest.
- `spa/delights.js` holds the tables for friendship, gifts, hats, crew training, resort events and grand rating marks. The rules that use them are in `spa/game.js`, the map drawings in `scenes/spa/delights.mjs`, and the banner, album and celebrations in `spa/Moments.js`.
- Visitors and resort events start only in live play (`watching` in `advance`), so time away stays predictable. They change through `greet` and `collect`.
- Layout bonuses come from `arrangement(g)`, which keeps its last result. Don't call `fee` on altered copies of `g` in a loop: each one works the layout out again.
- `spa/music.js` loops one track per resort. Browsers allow sound only after a touch, so map taps call the function it returns.
- Spa pacing: `PRICE_STEP` and `FEE_STEP` scale every price and fee by resort, `starGoals` and the `resorts` prices gate the next one, and `CALM` limits tapping. They are tuned together, so rerun `tests/spa/pacing.mjs` after changing any of them.
- Anything done by dragging or tapping the spa map also needs a button route for screen readers, such as the Build and Arrange trays.
- State updates return new objects. Actions that aren't allowed return the same `g`, and tests rely on that.
- Time is driven by timestamps. The same `advance` handles live ticks and offline catch-up, capped at 28,800 seconds.

## Things that must stay in sync

- `shore()` in `spa/trails.mjs` and the fragment shader in `scenes/spa/ground.mjs` both define the shoreline.
- Station 18 is the house special and changes with the resort. Its milestone track and art index is `18 + place`.
- Milestone levels (2, 5, 10, 20, 30, 40, 50) are in `spa/transformations.js` and hardcoded again in `scenes/spa/scene.js`.
- `gifts`, `spa/guests/*.jpg` and the hearts in saves all use the order of `guests`. Ornament kinds match the drawings in `scenes/spa/world.mjs`, and event order matches `things` in `scenes/spa/delights.mjs`.
- Milestone names in `spa/transformations.js` match the art in `scenes/spa/art.mjs`. `tests/spa/art.mjs` checks that every milestone changes the scene, not that it matches its name.

## Saves

- AsyncStorage keys are `tycoon1` (Toilet Tycoon) and `snooze1` (Bubble Bungalow). Renaming one wipes players' progress.
- Old saves must keep loading. Give new fields a default in `initial`, and in `fresh()` for per-resort spa state. Spa migrations and validation go in `restore()`, which must accept any saved object.
- The spa loads and saves only through `spa/save.js`. It keeps `snooze1-backup`, refreshed about once a minute, and moves unreadable saves to `snooze1-damaged`. If storage can't be read, autosave stays off so nothing is overwritten.
- The spa saves every 10 seconds, when the app is hidden, and at once when anything in `choices()` (`spa/index.js`) changes. Add new player decisions there. Tests that write a save must do it before the page loads, because leaving a page saves too.
- Settings (`sound`, `haptics`, `still`, `guide`) are saved with the spa game state. `still` also reaches the scene, which must honor it in new animations.
- Saves refer to stations, upgrades, resorts and collectibles by array index, and to goals by numeric ID. Append new ones; don't reorder. Spa code also hardcodes 18 as the house special, so adding a station needs extra care.
