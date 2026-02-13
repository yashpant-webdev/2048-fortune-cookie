import { useState, useEffect, useCallback } from "react";
import { Achievement, GameData, Difficulty } from "@utils/types";
import { DEFAULT_ACHIEVEMENTS } from "@utils/gameDefaults";
import {
  getAchievements,
  saveAchievements,
  getCookieCount,
  getBonusRoundsCompleted,
} from "@utils/storageApi";

export function useAchievements(
  gameData: GameData,
  currentStreak: number,
  difficulty: Difficulty,
): {
  achievements: Achievement[];
  checkAchievements: () => void;
} {
  const [achievements, setAchievements] = useState<Achievement[]>(
    DEFAULT_ACHIEVEMENTS,
  );

  // Load achievements from storage
  useEffect(() => {
    getAchievements()
      .then((stored) => {
        if (stored && stored.length > 0) {
          // Merge with defaults to pick up new achievements
          const merged = DEFAULT_ACHIEVEMENTS.map((def) => {
            const existing = stored.find((s) => s.id === def.id);
            return existing || def;
          });
          setAchievements(merged);
        }
      })
      .catch(() => {});
  }, []);

  const unlock = useCallback(
    (id: string) => {
      setAchievements((prev) => {
        const alreadyUnlocked = prev.find(
          (a) => a.id === id && a.unlockedAt !== null,
        );
        if (alreadyUnlocked) return prev;

        const updated = prev.map((a) =>
          a.id === id && a.unlockedAt === null
            ? { ...a, unlockedAt: new Date().toISOString() }
            : a,
        );
        saveAchievements(updated).catch(() => {});
        return updated;
      });
    },
    [],
  );

  const checkAchievements = useCallback(() => {
    // First Merge: score > 0 means at least one merge happened
    if (gameData.score > 0) {
      unlock("first_merge");
    }

    // Century: score >= 100
    if (gameData.score >= 100) {
      unlock("century");
    }

    // Half Way: 1024 tile exists
    for (const row of gameData.board) {
      for (const cell of row) {
        if (cell && cell >= 1024) {
          unlock("halfway");
        }
        if (cell && cell >= 2048) {
          unlock("club_2048");
          if (difficulty === "crazy") {
            unlock("crazy_player");
          }
        }
      }
    }

    // Streak Master: 7-day streak
    if (currentStreak >= 7) {
      unlock("streak_master");
    }

    // Cookie Monster: 10 cookies (async check)
    getCookieCount()
      .then((count) => {
        if (count >= 10) unlock("cookie_monster");
      })
      .catch(() => {});

    // Bonus Ace: 5 bonus rounds completed (async check)
    getBonusRoundsCompleted()
      .then((count) => {
        if (count >= 5) unlock("bonus_ace");
      })
      .catch(() => {});
  }, [gameData, currentStreak, difficulty, unlock]);

  return { achievements, checkAchievements };
}
