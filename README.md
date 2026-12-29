# Idle games

Three idle games for iOS, Android and the web, built with Expo and React Native, with 3D scenes in Three.js.

| Toilet Tycoon | Bubble Bungalow | Teahouse Tower |
| :---: | :---: | :---: |
| <img src="screenshots/toilet/preview.png" width="260" alt="Toilet Tycoon"> | <img src="screenshots/spa/preview.png" width="260" alt="Bubble Bungalow"> | <img src="screenshots/tea/closed.png" width="260" alt="Teahouse Tower"> |
| [`mobile/`](mobile) | [`spa/`](spa) | [`tea/`](tea) |

**Toilet Tycoon**: flush for cash, buy upgrades and hire ducks. Auto-flush unlocks at level 2. Open seven locations, from Starter Stall to Orbital Outhouse, then prestige for a permanent 2× multiplier.

**Bubble Bungalow**: Nana Plum has left you her spa and a cold lantern. Follow her across eight resorts, light the lantern at each one, and find out where she went.

- **Always know what's next.** One card at the top names the next step, and the same four buttons stay at the bottom: Build, Games, Story and Travel.
- **Look after guests by hand.** Hold to pour water, rub sore shoulders, or tap in time. Good care earns coins and stars, and stars move the story on. A spa left to itself earns very little.
- **Build on the map.** Tap stations to upgrade them, tap a price sign to build, and drag helpers where you need them. To rearrange the spa, open Build, then Move, and drag any station. Stations start as a simple platform, and grow and change appearance at levels 2, 5, 10, 20, 30, 40 and 50.
- **Get to know ten guests.** Each has five stories to tell, one new story a day.
- **Play nine small games**: fill a bath, stack sauna stones, massage in rhythm, blend tea, turn a garden until its path joins, and wait for koi. Three are puzzles that get harder: a towel tower (Tower of Hanoi), matching tea tins (like Set), and thawing frozen pipes. All of them are optional.
- **Collect** 36 treasures, 15 teas, monthly decorations, and furniture for your own bungalow.
- **Reopen finished resorts** by moonlight for a new look and a permanent bonus.

The story takes about six weeks at 15 minutes a day. Nothing is lost by missing a day. Players can turn on up to two quiet reminders in Settings; on Android these need a development build, not Expo Go.

**Teahouse Tower**: run three tea houses for spirits: a tower on a sea cliff, a thatched lodge in a snowy bamboo forest, and a coral palace in the southern islands. Each has ten floors, and each is bigger than the last. A sky whale carries you between them, and they all keep earning. Leaves, water and guests move at the pace of the slowest step, so choose what to upgrade. Discover 45 blends, hire ten helpers, and handle lantern festivals, leaky storms and honored visitors, all up close. Befriend 26 guests to hear their stories, do them favors and display their keepsakes. Three small requests come in each day, and the whale drops off crowds who leave tips. Zoom into any room, spin the tower all the way around, or close its front to see it from outside. Take photos, or add your own, and keep them in a memory book on your device. Ten rare guests turn up only in the right weather, at the right hour or for the right tea, and eight small secrets answer a tap. Make tea by hand for honored visitors, watch for sunsets and shooting stars, and join six small events that come round every year. Floors start run-down and get repaired as you upgrade them: rooms change at levels 5, 15, 30, 50, 75 and 100. Fully repair a floor to find its culture card: 22 short notes on tea, everyday customs, Shinto, Buddhism, Confucian thought, folklore, storytelling and Okinawa, each with a source. Fix up side rooms for bonuses (17 in the tower, 34 in the lodge and 45 in the island house), and train helpers to learn talents. If more guests arrive than your rooms can serve, the line fills up, some go home annoyed, and your star rating and prices drop.

All three games save on the device and pay up to eight hours of offline earnings.

## Getting started

You need Node.js 20.19.4+, 22.13+, 24.3+ or 25+.

Each app has its own dependencies, separate from the root:

```bash
npm install
npm --prefix mobile install
npm --prefix spa install
npm --prefix tea install
```

Start any game:

```bash
npm start      # Toilet Tycoon, port 8081
npm run spa    # Bubble Bungalow, port 8082
npm run tea    # Teahouse Tower, port 8083
```

Press `w` for the web version, or scan the QR code with a phone on the same network. The phone needs a version of Expo Go that supports SDK 56.

## Commands

Run these from the repository root.

| Command | What it does |
| --- | --- |
| `npm start` | Start Toilet Tycoon |
| `npm run spa` | Start Bubble Bungalow |
| `npm run tea` | Start Teahouse Tower |
| `npm run build` | Bundle the Toilet Tycoon scene and export the app to `mobile/dist/` |
| `npm run spa-build` | Bundle the Bubble Bungalow scene and export the app to `spa/dist/` |
| `npm run tea-build` | Bundle the Teahouse Tower scene and export the app to `tea/dist/` |
| `npm test` | Test Toilet Tycoon |
| `npm run spa-test` | Test Bubble Bungalow |
| `npm run tea-test` | Test Teahouse Tower |

The tests drive the web version in Google Chrome, so install Chrome and start the matching game first. Some tests overwrite images in `screenshots/`.

## Project layout

```
mobile/        Toilet Tycoon Expo app
spa/           Bubble Bungalow Expo app
tea/           Teahouse Tower Expo app
scenes/        Three.js source for each game's 3D scene
scripts/       Bundle each scene, and draw the icons and photos, and make the sounds
docs/          Play-testing guide
tests/         Rule checks and browser tests
screenshots/   Images captured by the tests
```

The 3D scenes run in a WebView on phones and an iframe on the web. After changing anything in `scenes/`, rebuild the scene to see it in the app:

```bash
node scripts/bundle-toilet.mjs
node scripts/bundle-spa.mjs
node scripts/bundle-tea.mjs
```
