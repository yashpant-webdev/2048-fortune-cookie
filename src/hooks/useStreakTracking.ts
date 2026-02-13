import { useState, useEffect } from "react";
import { getStreak, saveStreak } from "@utils/storageApi";

export function useStreakTracking(): {
  currentStreak: number;
  recordPlay: () => void;
} {
  const [currentStreak, setCurrentStreak] = useState(0);
  const [lastPlayedDate, setLastPlayedDate] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    getStreak()
      .then(({ current, lastPlayedDate: lpd }) => {
        // Check if streak is still valid
        const today = new Date().toISOString().split("T")[0];
        if (lpd) {
          const lastDate = new Date(lpd);
          const todayDate = new Date(today);
          const diffDays = Math.floor(
            (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
          );

          if (diffDays <= 1) {
            setCurrentStreak(current);
          } else {
            // Streak broken
            setCurrentStreak(0);
          }
        }
        setLastPlayedDate(lpd);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const recordPlay = () => {
    if (!loaded) return;

    const today = new Date().toISOString().split("T")[0];

    if (lastPlayedDate === today) return; // Already recorded today

    let newStreak: number;
    if (lastPlayedDate) {
      const lastDate = new Date(lastPlayedDate);
      const todayDate = new Date(today);
      const diffDays = Math.floor(
        (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (diffDays === 1) {
        newStreak = currentStreak + 1;
      } else if (diffDays === 0) {
        return; // Same day
      } else {
        newStreak = 1; // Streak broken, start fresh
      }
    } else {
      newStreak = 1; // First time playing
    }

    setCurrentStreak(newStreak);
    setLastPlayedDate(today);
    saveStreak({ current: newStreak, lastPlayedDate: today }).catch(() => {});
  };

  return { currentStreak, recordPlay };
}
