import { BonusTile } from "./types";
import { EMOJI_THEMES } from "./constants";

export const BONUS_GRID_ROWS = 3;
export const BONUS_GRID_COLS = 4;

export function createBonusGrid(): BonusTile[] {
  const themeIndex = Math.floor(Math.random() * EMOJI_THEMES.length);
  const emojis = EMOJI_THEMES[themeIndex];
  const pairsNeeded = (BONUS_GRID_ROWS * BONUS_GRID_COLS) / 2;
  const selected = emojis.slice(0, pairsNeeded);
  const paired = [...selected, ...selected];

  return paired
    .sort(() => Math.random() - 0.5)
    .map((emoji, index) => ({ id: index, emoji, isMatched: false }));
}
