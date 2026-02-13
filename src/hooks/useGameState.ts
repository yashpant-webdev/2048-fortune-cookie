import { useState, useEffect, useCallback, useRef } from "react";
import { GameStates, GameData, Direction, Tile2048 } from "@utils/types";
import {
  createInitialBoard,
  executeMove,
  spawnTile,
  hasMovesAvailable,
  hasWon,
} from "@utils/gameLogic";
import { BONUS_MILESTONES } from "@utils/gameDefaults";

interface UseGameStateProps {
  initialGameData: GameData | null;
  gridSize: number;
  bestScore: number;
  onBestScoreUpdate: (score: number) => void;
}

interface UseGameStateReturn {
  gameData: GameData;
  gameState: GameStates;
  score: number;
  handleMove: (direction: Direction) => void;
  endGame: (endType: GameStates) => void;
  addBonusPoints: (points: number) => void;
  resetGame: (newGridSize?: number) => void;
  solveGame: () => void;
  pendingMilestone: number | null;
}

export function useGameState({
  initialGameData,
  gridSize,
  bestScore,
  onBestScoreUpdate,
}: UseGameStateProps): UseGameStateReturn {
  const [board, setBoard] = useState<(number | null)[][]>([]);
  const [tiles, setTiles] = useState<Tile2048[]>([]);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<GameStates>("IN_PROGRESS");
  const [nextTileId, setNextTileId] = useState(0);
  const [bonusMilestones, setBonusMilestones] = useState<number[]>([]);
  const [currentGridSize, setCurrentGridSize] = useState(gridSize);
  const [pendingMilestone, setPendingMilestone] = useState<number | null>(null);
  const [wonAcknowledged, setWonAcknowledged] = useState(false);
  const isMoving = useRef(false);

  useEffect(() => {
    if (initialGameData) {
      setBoard(initialGameData.board);
      setTiles(initialGameData.tiles);
      setScore(initialGameData.score);
      setGameState(initialGameData.gameState);
      setNextTileId(initialGameData.nextTileId);
      setBonusMilestones(initialGameData.bonusMilestones);
      setCurrentGridSize(initialGameData.gridSize);
    } else {
      initNewGame(gridSize);
    }
  }, [initialGameData]);

  function initNewGame(size: number) {
    const { board: newBoard, tiles: newTiles, nextTileId: newId } =
      createInitialBoard(size);
    setBoard(newBoard);
    setTiles(newTiles);
    setScore(0);
    setGameState("IN_PROGRESS");
    setNextTileId(newId);
    setBonusMilestones([]);
    setCurrentGridSize(size);
    setPendingMilestone(null);
    setWonAcknowledged(false);
    isMoving.current = false;
  }

  const handleMove = useCallback(
    (direction: Direction) => {
      if (gameState !== "IN_PROGRESS") return;
      if (isMoving.current) return; // Prevent moves during animation

      const result = executeMove(board, tiles, direction, nextTileId, currentGridSize);
      if (!result.moved) return;

      isMoving.current = true;

      // Immediately update board and tiles (triggers slide animation)
      setBoard(result.board);
      setTiles(result.tiles);
      setNextTileId(result.nextTileId);

      const newScore = score + result.scoreDelta;
      setScore(newScore);

      if (newScore > bestScore) {
        onBestScoreUpdate(newScore);
      }

      // After slide animation completes (130ms), spawn new tile and check game state
      setTimeout(() => {
        const spawn = spawnTile(result.board, currentGridSize, result.nextTileId);

        if (spawn) {
          setBoard(spawn.board);
          setTiles((prev) => [...prev, spawn.newTile]);
          setNextTileId(spawn.nextTileId);

          // Check for bonus round milestones
          if (result.highestMergedValue > 0) {
            const newMilestone = BONUS_MILESTONES.find(
              (m) => result.highestMergedValue >= m && !bonusMilestones.includes(m),
            );
            if (newMilestone) {
              setBonusMilestones((prev) => [...prev, newMilestone]);
              setPendingMilestone(newMilestone);
              setTimeout(() => {
                setGameState("BONUS_ROUND");
              }, 200);
              isMoving.current = false;
              return;
            }
          }

          // Check win condition
          if (!wonAcknowledged && hasWon(spawn.board)) {
            setWonAcknowledged(true);
            setGameState("COOKIE_SCREEN");
            isMoving.current = false;
            return;
          }

          // Check lose condition
          if (!hasMovesAvailable(spawn.board, currentGridSize)) {
            setGameState("LOST");
            isMoving.current = false;
            return;
          }
        }

        isMoving.current = false;
      }, 130);
    },
    [gameState, board, tiles, nextTileId, currentGridSize, score, bestScore, bonusMilestones, wonAcknowledged, onBestScoreUpdate],
  );

  const endGame = useCallback(
    (endType: GameStates) => {
      setGameState(endType);
    },
    [],
  );

  const addBonusPoints = useCallback(
    (points: number) => {
      const newScore = score + points;
      setScore(newScore);
      if (newScore > bestScore) {
        onBestScoreUpdate(newScore);
      }
      setPendingMilestone(null);
      setGameState("IN_PROGRESS");
    },
    [score, bestScore, onBestScoreUpdate],
  );

  const resetGame = useCallback(
    (newGridSize?: number) => {
      initNewGame(newGridSize || currentGridSize);
    },
    [currentGridSize],
  );

  const solveGame = useCallback(() => {
    const size = currentGridSize;

    // Build a solved board with 2048 tile and supporting tiles
    const solvedBoard: (number | null)[][] = Array.from({ length: size }, () =>
      Array(size).fill(null),
    );
    const solvedTiles: Tile2048[] = [];
    let tileId = 0;

    // Place tiles in descending order: 2048, 1024, 512, ...
    const values = [2048, 1024, 512, 256, 128, 64, 32, 16, 8, 4, 2];
    let valueIdx = 0;

    for (let r = 0; r < size && valueIdx < values.length; r++) {
      for (let c = 0; c < size && valueIdx < values.length; c++) {
        const val = values[valueIdx];
        solvedBoard[r][c] = val;
        solvedTiles.push({
          id: tileId++,
          value: val,
          row: r,
          col: c,
          isNew: true,
          isMerged: false,
        });
        valueIdx++;
      }
    }

    const solveScore = 20000;

    setBoard(solvedBoard);
    setTiles(solvedTiles);
    setScore(solveScore);
    setNextTileId(tileId);
    setBonusMilestones([...BONUS_MILESTONES]); // All milestones completed
    setWonAcknowledged(true);
    isMoving.current = false;

    if (solveScore > bestScore) {
      onBestScoreUpdate(solveScore);
    }

    // Transition to cookie screen after a brief moment for the tiles to render
    setTimeout(() => {
      setGameState("COOKIE_SCREEN");
    }, 300);
  }, [currentGridSize, bestScore, onBestScoreUpdate]);

  const gameData: GameData = {
    board,
    tiles,
    score,
    bestScore,
    gameState,
    nextTileId,
    bonusMilestones,
    gridSize: currentGridSize,
  };

  return {
    gameData,
    gameState,
    score,
    handleMove,
    endGame,
    addBonusPoints,
    resetGame,
    solveGame,
    pendingMilestone,
  };
}
