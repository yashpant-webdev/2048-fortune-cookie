import { useState, useCallback } from "react";
import { BonusTile, BonusRoundData } from "@utils/types";
import { createBonusGrid } from "@utils/bonusGameLogic";
import { MILESTONE_BONUS_POINTS } from "@utils/gameDefaults";
import {
  getBonusRoundsCompleted,
  saveBonusRoundsCompleted,
} from "@utils/storageApi";

interface UseBonusRoundReturn {
  bonusData: BonusRoundData | null;
  startBonusRound: (milestoneTile: number) => void;
  handleTileClick: (id: number) => void;
  handleSkip: () => void;
  isComplete: boolean;
}

export function useBonusRound(
  onComplete: (points: number) => void,
): UseBonusRoundReturn {
  const [bonusData, setBonusData] = useState<BonusRoundData | null>(null);
  const [isComplete, setIsComplete] = useState(false);

  const startBonusRound = useCallback((milestoneTile: number) => {
    const tiles = createBonusGrid();
    setBonusData({
      tiles,
      flippedTiles: [],
      matchedPair: null,
      milestoneTile,
      bonusPoints: MILESTONE_BONUS_POINTS[milestoneTile] || 100,
    });
    setIsComplete(false);
  }, []);

  const handleTileClick = useCallback(
    (id: number) => {
      if (!bonusData) return;

      const tile = bonusData.tiles[id];
      if (tile.isMatched) return;
      if (bonusData.flippedTiles.includes(id)) return;

      let newFlipped: number[];

      // If we have 2 mismatched tiles showing, start fresh
      if (
        bonusData.flippedTiles.length === 2 &&
        bonusData.matchedPair === null
      ) {
        newFlipped = [id];
      } else {
        newFlipped = [...bonusData.flippedTiles, id];
      }

      // Check for match when 2 tiles are flipped
      if (newFlipped.length === 2) {
        const [firstId, secondId] = newFlipped;
        const firstTile = bonusData.tiles[firstId];
        const secondTile = bonusData.tiles[secondId];

        if (firstTile.emoji === secondTile.emoji) {
          // Match!
          const newTiles = bonusData.tiles.map((t) =>
            t.id === firstId || t.id === secondId
              ? { ...t, isMatched: true }
              : t,
          );

          const allMatched = newTiles.every((t) => t.isMatched);

          setBonusData({
            ...bonusData,
            tiles: newTiles,
            flippedTiles: [],
            matchedPair: [firstId, secondId],
          });

          if (allMatched) {
            setIsComplete(true);
            // Increment bonus rounds completed
            getBonusRoundsCompleted()
              .then((count) => saveBonusRoundsCompleted(count + 1))
              .catch(() => {});
            setTimeout(() => {
              onComplete(bonusData.bonusPoints);
              setBonusData(null);
            }, 800);
          }
        } else {
          // No match
          setBonusData({
            ...bonusData,
            flippedTiles: newFlipped,
            matchedPair: null,
          });
        }
      } else {
        setBonusData({
          ...bonusData,
          flippedTiles: newFlipped,
          matchedPair: null,
        });
      }
    },
    [bonusData, onComplete],
  );

  const handleSkip = useCallback(() => {
    onComplete(0);
    setBonusData(null);
  }, [onComplete]);

  return {
    bonusData,
    startBonusRound,
    handleTileClick,
    handleSkip,
    isComplete,
  };
}
