# 2048 Fortune Cookie 🍪

A feature-rich **2048 puzzle game** Chrome extension with fortune cookies, bonus rounds, and achievements.

## Features

- **Classic 2048 Gameplay** — Slide tiles, merge matching numbers, reach the 2048 tile
- **4 Difficulty Modes** — Easy (6×6), Medium (5×5), Hard (4×4), Crazy (3×3 — mathematically impossible!)
- **Fortune Cookies** — Earn a fortune cookie on every win with 100+ unique quotes
- **Bonus Rounds** — Flip-and-match memory mini-game at milestone tiles (256, 512, 1024, 2048)
- **Achievements** — 8 unlockable badges (First Merge, Century, 2048 Club, Cookie Monster, and more)
- **Daily Streaks** — Track consecutive days of play
- **3×3 Easter Egg** — A special surprise fortune cookie when you lose on Crazy mode
- **Solve Button** — Instantly win with one click (for testing or fun)
- **Smooth Animations** — 120ms slide transitions, merge pop effects, delayed tile spawns

## Tech Stack

- **React 18** + **TypeScript**
- **Vite** with `vite-plugin-web-extension`
- **CSS Modules** for scoped styling
- **Google Fonts** (Outfit)
- **webextension-polyfill** for cross-browser storage

## Install as Extension

1. Clone this repo
2. Install dependencies:
   ```bash
   npm install
   ```
3. Build the extension:
   ```bash
   npm run build
   ```
4. Open Chrome → `chrome://extensions/`
5. Enable **Developer mode**
6. Click **Load unpacked** → select the `dist/` folder

## Development

```bash
npm run dev     # Start dev server with hot reload
npm run build   # Production build to dist/
```

## Project Structure

```
src/
├── pages/          # Popup entry point
├── components/     # React components (Grid, Tile, Header, CookieScreen, etc.)
├── hooks/          # Custom hooks (useGameState, useBonusRound, useAchievements, etc.)
├── utils/          # Game logic, types, constants, storage API
├── assets/         # Icons, images
└── manifest.json   # Chrome extension manifest (MV3)
```
