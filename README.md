# Idle games

Two idle games for iOS, Android and the web, built with Expo and React Native, with 3D scenes in Three.js.

| Toilet Tycoon | Bubble Bungalow |
| :---: | :---: |
| <img src="screenshots/toilet/preview.png" width="260" alt="Toilet Tycoon"> | <img src="screenshots/spa/preview.png" width="260" alt="Bubble Bungalow"> |
| [`mobile/`](mobile) | [`spa/`](spa) |

**Toilet Tycoon**: flush for cash, buy upgrades and hire ducks. Auto-flush unlocks at level 2. Open seven locations, from Starter Stall to Orbital Outhouse, then prestige for a permanent 2× multiplier.

**Bubble Bungalow**: build and arrange up to 19 spa stations on a map, where animal guests walk between them. Assign staff, manage supplies and complete treatment packages across eight resorts. Stations change appearance at levels 2, 5, 10, 20, 30, 40 and 50.

Both games save on the device and pay up to eight hours of offline earnings.

## Getting started

You need Node.js 20.19.4+, 22.13+, 24.3+ or 25+.

Each app has its own dependencies, separate from the root:

```bash
npm install
npm --prefix mobile install
npm --prefix spa install
```

Start either game:

```bash
npm start      # Toilet Tycoon, port 8081
npm run spa    # Bubble Bungalow, port 8082
```

Press `w` for the web version, or scan the QR code with a phone on the same network. The phone needs a version of Expo Go that supports SDK 56.

## Commands

Run these from the repository root.

| Command | What it does |
| --- | --- |
| `npm start` | Start Toilet Tycoon |
| `npm run spa` | Start Bubble Bungalow |
| `npm run build` | Bundle the Toilet Tycoon scene and export the app to `mobile/dist/` |
| `npm run spa-build` | Bundle the Bubble Bungalow scene and export the app to `spa/dist/` |
| `npm test` | Test Toilet Tycoon |
| `npm run spa-test` | Test Bubble Bungalow |

The tests drive the web version in Google Chrome, so install Chrome and start the matching game first. Some tests overwrite images in `screenshots/`.

## Project layout

```
mobile/        Toilet Tycoon Expo app
spa/           Bubble Bungalow Expo app
scenes/        Three.js source for each game's 3D scene
scripts/       Bundle each scene into its app
tests/         Rule checks and browser tests
screenshots/   Images captured by the tests
```

The 3D scenes run in a WebView on phones and an iframe on the web. After changing anything in `scenes/`, rebuild the scene to see it in the app:

```bash
node scripts/bundle-toilet.mjs
node scripts/bundle-spa.mjs
```
