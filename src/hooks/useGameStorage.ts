import { useState, useEffect, useCallback } from "react";
import { GameData, GameSettings } from "@utils/types";
import {
  getGameData,
  saveGameData,
  getGameSettings,
  saveGameSettings,
} from "@utils/storageApi";
import { DEFAULT_GAME_SETTINGS } from "@utils/gameDefaults";

interface UseGameStorageReturn {
  initialGameData: GameData | null;
  gameSettings: GameSettings;
  setGameSettings: React.Dispatch<React.SetStateAction<GameSettings>>;
  isLoading: boolean;
  saveGame: (data: GameData) => void;
}

export function useGameStorage(): UseGameStorageReturn {
  const [initialGameData, setInitialGameData] = useState<GameData | null>(null);
  const [gameSettings, setGameSettings] = useState<GameSettings>(
    DEFAULT_GAME_SETTINGS,
  );
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [storedData, storedSettings] = await Promise.all([
          getGameData(),
          getGameSettings(),
        ]);

        if (storedSettings) {
          setGameSettings(storedSettings);
        }

        if (storedData && storedData.gameState === "IN_PROGRESS") {
          setInitialGameData(storedData);
        }
      } catch {
        // Storage unavailable (e.g., in dev mode without extension context)
      }
      setIsLoading(false);
    }
    load();
  }, []);

  // Save settings when they change
  useEffect(() => {
    if (!isLoading) {
      saveGameSettings(gameSettings).catch(() => {});
    }
  }, [gameSettings, isLoading]);

  const saveGame = useCallback((data: GameData) => {
    saveGameData(data).catch(() => {});
  }, []);

  return {
    initialGameData,
    gameSettings,
    setGameSettings,
    isLoading,
    saveGame,
  };
}
