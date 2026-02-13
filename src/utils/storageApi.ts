import browser from "webextension-polyfill";
import { GameData, GameSettings, Achievement, Difficulty } from "./types";

export async function getGameData(): Promise<GameData | undefined> {
  const result = await browser.storage.local.get("gameData2048");
  return result.gameData2048 as GameData | undefined;
}

export async function saveGameData(data: GameData): Promise<void> {
  await browser.storage.local.set({ gameData2048: data });
}

export async function getGameSettings(): Promise<GameSettings | undefined> {
  const result = await browser.storage.local.get("gameSettings2048");
  return result.gameSettings2048 as GameSettings | undefined;
}

export async function saveGameSettings(settings: GameSettings): Promise<void> {
  await browser.storage.local.set({ gameSettings2048: settings });
}

export async function getBestScore(difficulty: Difficulty): Promise<number> {
  const key = `bestScore2048_${difficulty}`;
  const result = await browser.storage.local.get(key);
  return (result[key] as number) ?? 0;
}

export async function saveBestScore(
  difficulty: Difficulty,
  score: number,
): Promise<void> {
  const key = `bestScore2048_${difficulty}`;
  await browser.storage.local.set({ [key]: score });
}

export async function getCookieCount(): Promise<number> {
  const result = await browser.storage.local.get("cookieCount2048");
  return (result.cookieCount2048 as number) ?? 0;
}

export async function saveCookieCount(count: number): Promise<void> {
  await browser.storage.local.set({ cookieCount2048: count });
}

export async function getStreak(): Promise<{
  current: number;
  lastPlayedDate: string | null;
}> {
  const result = await browser.storage.local.get("streak2048");
  return (
    (result.streak2048 as {
      current: number;
      lastPlayedDate: string | null;
    }) ?? { current: 0, lastPlayedDate: null }
  );
}

export async function saveStreak(streak: {
  current: number;
  lastPlayedDate: string | null;
}): Promise<void> {
  await browser.storage.local.set({ streak2048: streak });
}

export async function getAchievements(): Promise<Achievement[] | undefined> {
  const result = await browser.storage.local.get("achievements2048");
  return result.achievements2048 as Achievement[] | undefined;
}

export async function saveAchievements(
  achievements: Achievement[],
): Promise<void> {
  await browser.storage.local.set({ achievements2048: achievements });
}

export async function getBonusRoundsCompleted(): Promise<number> {
  const result = await browser.storage.local.get("bonusRoundsCompleted2048");
  return (result.bonusRoundsCompleted2048 as number) ?? 0;
}

export async function saveBonusRoundsCompleted(count: number): Promise<void> {
  await browser.storage.local.set({ bonusRoundsCompleted2048: count });
}
