# CLAUDE.md

Three independent Expo SDK 56 games in plain JavaScript: Toilet Tycoon (`mobile/`), Bubble Bungalow (`spa/`) and Teahouse Tower (`tea/`). The root package holds the Three.js, Vite and Playwright tooling. There are four separate `package.json` files, and no workspaces, linter or type checker.

## Commands

Run everything from the repo root: the scripts and tests use paths relative to it.

```bash
npm start                         # Toilet Tycoon, port 8081
npm run spa                       # Bubble Bungalow, port 8082
npm run tea                       # Teahouse Tower, port 8083
node scripts/bundle-toilet.mjs    # scenes/toilet -> mobile/room.js
node scripts/bundle-spa.mjs       # scenes/spa -> spa/room.js
node scripts/render-icons.mjs     # every spa icon, spa/icons.js and scenes/spa/pictures.js
node scripts/render-resorts.mjs   # spa/room.js -> spa/resorts/ and spa/guests/ photos
node scripts/make-sounds.mjs      # music, nature and chimes in spa/sounds/ (macOS only)
node scripts/bundle-tea.mjs       # scenes/tea -> tea/room.js
node scripts/render-tea.mjs       # character portraits in tea/portraits/
node scripts/make-tea-sounds.mjs  # music and sounds in tea/sounds/ (macOS only); name some to make only those
node scripts/cut-tea-recordings.mjs <folder>  # rain, stream and fire loops, from the recordings in tea/sounds/SOURCES.md (macOS only)
npm test                          # needs the 8081 server
npm run spa-test                  # needs the 8082 server
node tests/spa/art.mjs            # no server or browser needed
node tests/spa/saves.mjs          # no server or browser needed
node tests/spa/delights.mjs       # no server or browser needed
node tests/spa/story.mjs          # no server or browser needed
node tests/spa/game.mjs games     # run only the named parts of the browser test
node tests/spa/pacing.mjs         # no server or browser needed
npm run tea-test                  # needs the 8083 server, for app.mjs and atelier.mjs only; TEA=<address> uses another (also reads tracked spa and toilet screenshots)
```

- Browser tests use installed Google Chrome (`channel: "chrome"`), not Playwright's Chromium.
- `tests/toilet/idle.mjs` and `tests/toilet/rooms.mjs` are not part of `npm test`. Run them directly.
- Tests overwrite tracked images in `screenshots/`. Don't commit those changes unless the visuals were meant to change.

## Scenes

- `mobile/room.js`, `spa/room.js` and `tea/room.js` are generated and committed. Never edit them. Edit `scenes/`, run the bundle script and commit both.
- `room.js` is an HTML page in a string. `Scene.js` loads it in a WebView and `Scene.web.js` in an iframe. Keep the two wrappers in sync.
- The app sends state to the scene by calling `window.pulse(design)`. `design` must be JSON-serializable.
- Only the spa scene sends messages back: `{ station, action, ... }` goes to `onPick`, then `mapAction` in `spa/index.js`.
- The spa map fills the screen and the controls float over it. `inset` is the space the controls cover now, so the scene centers in what's left. `frame` is the space they cover with no tray open, and sets the zoomed-out scale.
- `spa/trails.mjs` works in small units and exports everything `WIDE` times larger, including `shore()`. Saves record it as `land`, and `restore()` spreads out older layouts to match. After changing `WIDE`, also check `SPAN` in `ground.mjs`, the sun's shadow size in `scene.js` and the distances in `spa/game.js` and `delights.js`.
- Stations move only in Move mode (Build, then Move), because holding and sliding on a station is how guests are cared for. `arranging` in `design` turns it on: touching a station lifts it (`pickUp`, `carry` and `putDown` in `scene.js`), and caring is off. A good drop sends `place`. A bad one eases back and sends `blocked`. Never add a long press to the map for anything but care.
- Guests walk by `walk` in `scene.js`: the rules give the seconds left, and the scene keeps each guest's own steady progress between ticks. Move anything on the map with `ease(rate, dt)` or `follow`, never by a fixed amount per frame.
- Dragging crew calls `window.drag(x, y, ok)` and `window.drop(worker)` through the `handle` prop, because state updates are too slow for it. Coordinates are screen pixels, so the scene must start at the top left of the screen.
- The spa scene is split up: `kit.mjs` (shapes and materials), `animals.mjs`, `furniture.mjs`, `world.mjs` (the map), `land.mjs` (scenery on open ground: six landmarks per resort), `palette.mjs` (colors by resort, moonlight and hour), `ground.mjs`, `halls.mjs` (station buildings), and `stage.mjs` (mini games and the bungalow). When `design.stage` is set, `scene.js` draws the stage instead of the map.
- Mini games run in the scene. The app sends button presses with `window.play(name)`, and the scene answers with `score`, `beat` and `photo` messages. Tea blending and the puzzles in `spa/Puzzles.js` are React Native only.
- Text for map labels can hold icons by name, such as `":g2: → :s3:"`. Only icons in `scenes/spa/pictures.js` work there.
- Paths aren't objects. `ground.mjs` turns `plan.edges` into a texture of distances (`terrain.roads`), and the ground shader draws them as one shape, so bends and joins stay round. Their colors are `path` in `palette.mjs`. Only bridges are built from shapes.
- The map is lit by the device clock. Pass `hour` in `design` to fix it.
- Price signs, status bubbles and the placing controls are HTML inside `scenes/spa/scene.js`. Everything else is React Native.
- `scenes/spa/` imports `spa/trails.mjs`, so changes there affect both the game and the bundle. Rebuild after editing it.
- `scripts/bundle-spa.mjs` embeds a font from `spa/node_modules`, so install the spa dependencies first.

## Game logic

- Toilet Tycoon: income and offline payouts are in `mobile/idle.js`, goals in `mobile/goals.js`. The rest, including rooms, prestige and UI, is in `mobile/index.js`.
- Bubble Bungalow: all rules are in `spa/game.js`, map layout and pathfinding in `spa/trails.mjs`, milestone names in `spa/transformations.js`. The main screen and its trays are in `spa/index.js`, shared glass components in `spa/ui.js`, and `Crew.js`, `Travel.js`, `Tour.js`, `Journal.js` (the Story and Games pages), `Home.js` (bungalow), `Play.js` (mini games), `Telling.js` (story scenes) and `Share.js` hold the rest.
- `spa/story.js` holds all story text: 8 chapters of 4 scenes, 5 tales per guest, and one line per chapter in `aims` (what it's for) and `recaps` (what we learned), which the Story page and chapter titles show. A line is `"Name: words"`. `spa/keepsakes.js` holds the rules for pages, tales, treasures, teas, weekly wishes, months, furniture and game rewards. `game.js` exports them all, so import from there.
- The dock always shows the same four buttons: Build, Games, Story and Travel. `features(g)` decides which are open; the rest are dim and say when they open. Build has four tabs (Stations, Helpers, Decor, Move). Put anything new inside one of these or the Menu, not in another button.
- The single card at the top of the map is `step` in `spa/index.js`, in order of urgency. When nothing is urgent, `goalStep()` names the one action that moves the goal along. Add new prompts there instead of adding another box or dialog.
- `spa/codes.js` packs a save or a postcard of one spa into text. Both are read through `restore()`.
- `spa/reminders.js` decides what reminders say and when, and `spa/notify.js` schedules them on the phone (`notify.web.js` does nothing). They're off by default, two at most, and set each time the app is hidden. Load `expo-notifications` only inside functions: on Android it throws inside Expo Go.
- Never punish missing a day. Monthly decorations return each year and can be bought with tickets.
- `spa/delights.js` holds the tables for friendship, gifts, hats, crew training, resort events and grand rating marks. The rules that use them are in `spa/game.js`, the map drawings in `scenes/spa/delights.mjs`, and the banner, album and celebrations in `spa/Moments.js`.
- The main action is looking after guests. `g.asks` lists up to three stations whose guests want something, `spa/care.js` says what and how (hold, rub or tap), the scene plays the gesture in `tend` and sends `care` with a score of 1 to 3, and `care(g, i, score)` pays. A waiting guest's station runs at `WAITING` speed.
- Requests, visitors and resort events start only in live play (`watching` in `advance`), so time away stays predictable. Visitors and events also wait for the first few stars. They change through `greet` and `collect`.
- New players see `Meet` (in `Telling.js`) first, then the first story scene after two cares. `g.met` records it. "How to play" in the Menu opens it again.
- `g.skills` holds each puzzle's level, which rises after a score of 2 or more.
- Layout bonuses come from `arrangement(g)`, which keeps its last result. Don't call `fee` on altered copies of `g` in a loop: each one works the layout out again.
- `spa/music.js` loops one track per resort. Browsers allow sound only after a touch, so map taps call the function it returns. `useNature` loops water, wind, steam, birds and crickets, with volumes the scene sends as `ear` when the view moves (`listen` in `scene.js`).
- Spa pacing: `PRICE_STEP` and `FEE_STEP` scale every price and fee by resort, `starGoals` and the `resorts` prices gate the next one, and `spa/care.js` sets what caring pays against what stations earn alone (`ALONE`, `AWAY`). They are tuned together, so rerun `tests/spa/pacing.mjs` after changing any of them.
- Anything done by dragging or tapping the spa map also needs a button route for screen readers, such as the Build tray and the arrange tray ("Use buttons" in Move mode).
- State updates return new objects. Actions that aren't allowed return the same `g`, and tests rely on that.
- Time is driven by timestamps. The same `advance` handles live ticks and offline catch-up, capped at 28,800 seconds.

## Teahouse Tower

- Rules are in `tea/game.js`, tables in `tea/content.js`, the main screen in `tea/index.js` and its trays in `tea/Panels.js`.
- `useBig()` in `tea/ui.js` is true on tablets (both sides at least 600): larger text and a centered bar, with panels beside the tower when held sideways. `inset.left` moves the scene over for them.
- Phones too short for the column of round buttons (`stack` in `tea/index.js`) fold the tools behind "More" (`folds`), leaving only the buttons for whoever needs you. Unfolded, they cover the honored guest's cup. `Dialog` in `tea/ui.js` scrolls when it is taller than the screen, and `foot` keeps its button in view. Check both at 320 by 568.
- `tea/icons.js` draws the color icons (ingredients, blend cups, floors, signs) from path lists, in the same order as `tea/content.js`. A new ingredient or floor needs a picture there too.
- `tea/tips.js` holds the first-time tips. Closed ones are saved in `g.tips` by ID. Each goal in `tea/game.js` ends with where it leads: a room index, a menu or `"bell"`.
- "Reset the game" in Settings shows only when `__DEV__` is true. It keeps photos and settings.
- In `scenes/tea/`: `ink.mjs` has the shaders and ink lines, `paint.mjs` the textures, `kit.mjs` the shape builder, `cast.mjs` the characters, `rooms.mjs` and `wings.mjs` the building, `front.mjs` the closed-up view, `outside.mjs` the sides and back, `island.mjs` the rock, `crowd.mjs` the personal space rules, and `scene.js` the crowd's plans, camera and touch.
- `space()` in `crowd.mjs` pushes people apart every frame. Anyone moved by something else (boat, lift, whale) sets `boating` or `riding` and is skipped, so give them clear landing spots. `steer()` walks people around each other, and `stroll` in `scene.js` lets anyone held up squeeze past. Legs move only as far as the body did (`a.pace`). Guests on screen don't affect income, but each one floating down from the whale can be tapped for a tip (`land` and `greet` in `tea/game.js`).
- The waiting line (`line`, 0 to 1) and rating (`stars`, 1 to 5, kept per teahouse) are worked out in `wait` in `tea/game.js`, only in live play and once floor 3 is open. Boats bring guests at the dock's rate, and `excess` is the share the other rooms can't serve. `lowest` is where the rating settles for that share. `leaving` goes to the scene, where that share of new guests turn around (`sour`, `huff`).
- Lift lines: `lineUp` in `scene.js` sends whoever is nearest first, `long` keeps guests off floors with a full line, and anyone who gets nowhere for `PATIENCE` seconds goes home. People in a line can be nudged aside (`yields` in `crowd.mjs`). `tests/tea/crowds.mjs` plays minutes of crowds fast to prove nobody jams, so run it after changing how people move: a jam can take five minutes to show.
- Boarding and stepping off the lift take turns (`landed` and `ready` in `scene.js`), and anyone landing hovers until their spot is free. `halt()` in `crowd.mjs` runs last each frame and puts two people back where they were rather than let them overlap, so `a.was` must be set before anything moves people. The first person in line waits away from the spots in `OUT`.
- Up to two guests at a time go home by boat (`waitForBoat`, `servePier`), and float home if none comes. Boats and the whale never arrive together.
- `tower.html` in that folder shows the scene without the app. Serve the repo root with Vite.
- The scene posts `{ tea: 1, type, ... }` to `heard` in `tea/index.js`. `view` in `design` moves the camera only when `view.command` changes; `view.shut` closes the front. The rock over the cellar (floor 0) stays shut unless `view.room` is 0.
- `blocks()` in `ink.mjs` cuts away whatever stands between the camera and the room being looked at. People are never sliced: the vertex shader shows or hides each one whole. `peek` in `scene.js` picks that room and turns it off for the whole tower, the closed front and the back.
- The memory book is `tea/Book.js`, with its list rules in `tea/memories.js`. Pictures are stored by `tea/shelf.js` (files) and `tea/shelf.web.js` (IndexedDB), which must keep the same functions. Taking a photo calls `window.snap()` in the scene, which answers with a `photo` message.
- Floors, helpers and guests use the same order in `tea/content.js`, `rooms.mjs` and `cast.mjs` (ten staff first, then guests). Saves and `tea/portraits/` use it too, so append only.
- `tea/wonders.js` has the rules for the opening, rare guests, bad weather, sky moments, secrets, yearly events (`feasts`) and the "While you were away" scene. They are kept in `g.wonders`, and its tables are saved by index, so append only. Most of `g.wonders` changes every tick: list its parts in `choices()`, never the whole thing. `tea/first-ten-minutes.md` is the plan the opening follows.
- The screens for these are in `tea/Surprises.js`, and `tea/Brew.js` is tea made by hand (`game.serve(g, score)`, 1 to 3). Don't name a file `Wonders.js`: macOS would write over `wonders.js`.
- A new game starts in the dark (`begin` in `design` is 0, then 1 once the lantern is lit) until the scene posts `dawn`. `reveals(g)` says which menus and buttons are showing. An old save shows everything.
- `scenes/tea/wonders.mjs` draws the weather, event particles, secrets (`nooks`, in the order of `secrets`), the opening and the first repair. Repaired floors post `repair` with a before-and-after picture while `design.picture` is true. `scenes/tea/rares.mjs` has the ten rare guests, added to the end of `kinds` from `RARE`. They also need `tea/portraits/<name>.jpg` and `<name>-shade.jpg` (`node scripts/render-tea.mjs wick`).
- `tea/music.js` plays a tune, the sound of the place and the bad weather together, one of each per teahouse.
- `sides` in `tea/content.js` lists the tower's 17 side rooms (name, floor, place, kind) and `sideKinds` what each kind does. A place counts outward from the middle, negative on the left, and must match `spans()` in `scenes/tea/style.mjs`. A kind's number is also its furniture in `chamber` (`scenes/tea/wings.mjs`) and its picture in `tea/icons.js`. `lessons` gives each helper two `talents`, which count only while the helper is in a room.
- Each teahouse has its own outline. In `style.mjs`, `REACH` and `DEEP` set each floor's width and depth, `ROCK` the rock's size, and `APART` the gap between the Spirit Inn's two towers. Use `start(side)` for where a wing begins, never `GAP`. `lands.mjs` has the rock's `profile` and the scenery around it (sea stacks, snowy ridge, lagoon, drifting pieces), and `forms.mjs` the lodge's thatched slopes, the island house's terraces, and the inn's bridges and roofs. `blocks(i)` lists the separate buildings on a floor. Keep the front left clear, where the boats come in.
- Changing how wide a room is is safe, but never change how many there are or their numbers: saves use them.
- Each teahouse has its own wood. `SKINS` swaps `pale`, `dark` and `floor` for textures in `patterns.mjs`, and each page loads only the ones it uses. They also show on catalog objects, so rerun `tea-samples.mjs` after changing them.
- `scenes/tea/worn.mjs` draws the damage. `wear(level)` runs from 3 (falling apart) to 0, for a floor's stage and a side room's level alike. A floor is redrawn when `lookOf(i)` in `scene.js` changes.
- Prices, side room and training costs, fees and `GROWTH` are tuned together. `tests/tea/pacing.mjs` plays 60 days as someone who visits four times a day for five minutes, and checks the day each floor opens. Rerun it after changing any of them.
- There are four teahouses, listed in `places` in `tea/content.js`: the tower (0), Snowbell Lodge (1), Tidesong House (2) and the Moonlit Spirit Inn (3). `g.house` is the current one. Its `cash`, `earned`, `levels` and `sides` sit at the top of `g`, and the others wait in `g.houses`. Everything else is shared. `within(g, h)` gives the rules another house's numbers.
- A helper's post is `house * 10 + floor`, or -1 to rest. Read it with `post(g, j)`.
- The arrow bar moves between rooms (`ways` and `step` in `tea/index.js`), and an open room panel follows. When the player drags to another room, the scene posts `here` so the arrows start from there.
- Goals are kept by ID in `g.done`, and `ORDER` in `tea/game.js` sets the order they are offered. Add new ones to both lists.
- The scene draws one teahouse per page load. The wrappers set `window.house` before it starts, and changing house remounts them. `tower.html?house=1` shows another one, and node tests use `HOUSE=1`.
- In `scenes/tea/`, `style.mjs` has each house's sizes, colors and wing layout, `houses.mjs` the roofs, centerpieces and grounds of the lodge and island house, `patterns.mjs` their textures and `travelers.mjs` their guests. `path.mjs` reads where people can walk from the furniture's own shapes, so new furniture is walked around without being listed.
- `tea/culture.js` holds the 22 culture cards, with one picture each in the same order in `customs` (`tea/icons.js`). `g.read` saves them by ID, so append only. A card opens when its floor reaches `MENDED`. Name the right tradition, keep Okinawan culture separate from Japanese, say where people disagree, and give a source you have read. Cards never pay anything. `tea/story.md` outlines a story that is on hold.
- Leaks, whale tips, lanterns and honored guests are done by hand, up close (`upclose` in `scene.js`). From far away they are small, and a tap posts `goto`. Their buttons call `attend` in `tea/index.js`, which only goes there. With a screen reader on (`reader`), the buttons do the task.
- Decorating is `Studio` in `tea/Atelier.js`: a folder with five tabs, sized by `studioSize`, which also sets the scene's `inset`. The draft lives in `tea/index.js` until Save. `draft.slot` is the chosen piece (-1 shows the catalog) and `draft.swap` replaces it.
- Placing rules are in `scenes/tea/layout.mjs`. `resolve` puts each piece at the nearest clear spot, and `push` (from the arrow buttons) keeps it going one way. While a piece is held, `plot` in `scene.js` outlines where it will land. Dropping it on another piece sends `trade`.
- Catalog pictures are `tea/samples-*.png`. After changing an object, a finish or the keepsake list, rerun `node scripts/tea-samples.mjs`. An object's color depends only on its ID, so it always matches its picture.
- `scenes/tea/keepsakes.mjs` has one model for each keepsake, in the order of `keepsakes` in `tea/tales.js`. They share a plinth, so saved rooms still fit.
- The Spirit Inn's guests are see-through. They are in a scene of their own (`spirits` in `ink.mjs`), and `painter` draws them into a picture and lays it over the building, only in the part of the screen they cover. That picture has no smoothing (MSAA) and its shader skips the lamps, because both were slow. Never make them see-through by skipping pixels: the ink lines then outline every hole and they turn into dark smudges.
- `cleanFrag` in `ink.mjs` is the last step of every frame. It smooths the stair steps in ink lines and outlines, which the scene's own smoothing can't reach because the lines are drawn afterwards.
- `tune` in `scene.js` lowers the picture's sharpness on phones that can't keep up, brings it back when things run well, and leaves it alone when lowering it doesn't help. Pauses over 0.1 seconds don't count.
- `tea/ErrorBoundary.js` is the crash screen ("Too many guests!"). On phones it also appears if the scene's WebView is closed four times in a minute. Keep the line saying the last save is still on the device.
- A character whose legs hang all around (tentacles, tassels, roots) needs `skirt: 1` and its leg pivots where they join the body, or they come apart when it sits.
- `uSeason` in `ink.mjs` colors the treetops outside (anything that moves as `LEAF`) and the sky.
- `leaks` in `scene.js` draws a storm's holes, drips and pails.
- `tea/tales.js` has guest stories, keepsakes and favors, in the order of `guests`. `tea/Journal.js` draws goals (one slim row until the arrow opens it, to leave small phones room), daily requests, teahouses, stories and the shelf.
- Festival lanterns and the honored guest's tea are drawn in front of everything (`FRONT` in `ink.mjs`). `design.clear` is the space no menu covers, and lanterns float only there.
- `g.sheet` is how much of the screen a panel covers. `fit()` in `scene.js` frames the room in the space left over.
- Honored guests, events, the whale's tips and new daily requests start only in live play, as in the spa.
- Characters and places must stay original. The style is hand-painted anime, but nothing copies a film.

## Things that must stay in sync

- `scenes/spa/sizes.mjs` sets how big and how high a station is at each look, up to `GRAND` (`spa/trails.mjs`), and `built` in `scene.js` sets how much of its building it has. A new one has none. `scenes/spa/bases.mjs` gives each station its own ground shape. After changing sizes or shapes, check that all 19 still fit at every resort. `settle` moves saved stations and decorations that no longer fit, and `restore()` calls it.
- `shore()` in `spa/trails.mjs` and the fragment shader in `scenes/spa/ground.mjs` both define the shoreline.
- Icons are drawn from the 3D models: `Icon` takes a name such as `s0` (station), `g2` (guest), `o14` (ornament) or `t5` (treasure). After changing a model, ornament, treasure or furniture list, rerun `scripts/render-icons.mjs`.
- macOS ignores letter case in file names, so `spa/story.js` and a `Story.js` would overwrite each other. The scene component is `Telling.js`.
- Station 18 is the house special and changes with the resort. Its milestone track and art index is `18 + place`.
- Milestone levels (2, 5, 10, 20, 30, 40, 50) are in `spa/transformations.js` and hardcoded again in `scenes/spa/scene.js`.
- `gifts`, `spa/guests/*.jpg` and the hearts in saves all use the order of `guests`. Ornament kinds match the drawings in `scenes/spa/world.mjs`, and event order matches `things` in `scenes/spa/delights.mjs`.
- Milestone names in `spa/transformations.js` match the art in `scenes/spa/art.mjs`. `tests/spa/art.mjs` checks that every milestone changes the scene, not that it matches its name.

## Saves

- AsyncStorage keys are `tycoon1` (Toilet Tycoon), `snooze1` (Bubble Bungalow) and `steep1` (Teahouse Tower). Renaming one wipes players' progress. Photo details are under `memories1`, and pictures are stored by ID because app folders move after updates.
- Old saves must keep loading. Give new fields a default in `initial`, and in `fresh()` for per-resort spa state. Spa migrations and validation go in `restore()`, which must accept any saved object.
- The spa loads and saves only through `spa/save.js`. It keeps `snooze1-backup`, refreshed about once a minute, and moves unreadable saves to `snooze1-damaged`. If storage can't be read, autosave stays off so nothing is overwritten.
- The spa saves every 10 seconds, when the app is hidden, and at once when anything in `choices()` (`spa/index.js`) changes. Add new player decisions there. Tests that write a save must do it before the page loads, because leaving a page saves too.
- Settings (`sound`, `music`, `nature`, `haptics`, `still`, `guide`, `reminders`) are saved with the spa game state. `still` also reaches the scene, which must honor it in new animations.
- Saves refer to stations, upgrades, resorts, collectibles, story pages, tales, treasures, teas and furniture by array index, and to goals by numeric ID. Append new ones; don't reorder. Spa code also hardcodes 18 as the house special, so adding a station needs extra care.
