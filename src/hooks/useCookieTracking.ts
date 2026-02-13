import { useState, useEffect, useRef } from "react";
import { GameStates } from "@utils/types";
import { getCookieCount, saveCookieCount } from "@utils/storageApi";

export function useCookieTracking(gameState: GameStates): number {
  const [cookieCount, setCookieCount] = useState(0);
  const prevGameState = useRef<GameStates>(gameState);

  // Load cookie count from storage on mount
  useEffect(() => {
    getCookieCount()
      .then((count) => setCookieCount(count))
      .catch(() => {});
  }, []);

  // Increment cookie count only on WIN (COOKIE_SCREEN from IN_PROGRESS)
  useEffect(() => {
    const wasPlaying =
      prevGameState.current === "IN_PROGRESS";
    const isGameEnd =
      gameState === "COOKIE_SCREEN";

    if (wasPlaying && isGameEnd) {
      setCookieCount((prev) => {
        const newCount = prev + 1;
        saveCookieCount(newCount).catch(() => {});
        return newCount;
      });
    }

    prevGameState.current = gameState;
  }, [gameState]);

  return cookieCount;
}
