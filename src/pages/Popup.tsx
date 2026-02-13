import React, { useState, useEffect, useCallback, useRef } from "react";
import styles from "./Popup.module.css";
import GameHeader from "@components/gameHeader/gameHeader";
import Grid2048 from "@components/grid2048/grid2048";
import GameOverOverlay from "@components/gameOverOverlay/gameOverOverlay";
import BonusRound from "@components/bonusRound/bonusRound";
import CookieScreen from "@components/cookieScreen/cookieScreen";
import AchievementsPanel from "@components/achievementsPanel/achievementsPanel";
import { useGameStorage } from "@/hooks/useGameStorage";
import { useGameState } from "@/hooks/useGameState";
import { useKeyboardControls } from "@/hooks/useKeyboardControls";
import { useCookieTracking } from "@/hooks/useCookieTracking";
import { useBonusRound } from "@/hooks/useBonusRound";
import { useStreakTracking } from "@/hooks/useStreakTracking";
import { useAchievements } from "@/hooks/useAchievements";
import { Difficulty } from "@utils/types";
import { DIFFICULTY_CONFIG, POPUP_WIDTH } from "@utils/gameDefaults";
import { getBestScore, saveBestScore } from "@utils/storageApi";

const Popup: React.FC = () => {
  const {
    initialGameData,
    gameSettings,
    setGameSettings,
    isLoading,
    saveGame,
  } = useGameStorage();

  const [bestScore, setBestScore] = useState(0);
  const [isNewBest, setIsNewBest] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [impossibleModeLoss, setImpossibleModeLoss] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const hasRecordedPlay = useRef(false);

  // Load best score for current difficulty
  useEffect(() => {
    getBestScore(gameSettings.difficulty)
      .then((score) => setBestScore(score))
      .catch(() => {});
  }, [gameSettings.difficulty]);

  const handleBestScoreUpdate = useCallback(
    (newScore: number) => {
      setBestScore(newScore);
      setIsNewBest(true);
      saveBestScore(gameSettings.difficulty, newScore).catch(() => {});
    },
    [gameSettings.difficulty],
  );

  const {
    gameData,
    gameState,
    score,
    handleMove,
    endGame,
    addBonusPoints,
    resetGame,
    solveGame,
    pendingMilestone,
  } = useGameState({
    initialGameData,
    gridSize: gameSettings.gridSize,
    bestScore,
    onBestScoreUpdate: handleBestScoreUpdate,
  });

  // Auto-save game data when it changes
  useEffect(() => {
    if (!isLoading) {
      saveGame(gameData);
    }
  }, [gameData, saveGame, isLoading]);

  // Cookie tracking
  const cookieCount = useCookieTracking(gameState);

  // Streak tracking
  const { currentStreak, recordPlay } = useStreakTracking();

  // Record play on first move
  useEffect(() => {
    if (score > 0 && !hasRecordedPlay.current) {
      recordPlay();
      hasRecordedPlay.current = true;
    }
  }, [score, recordPlay]);

  // Achievements
  const { achievements, checkAchievements } = useAchievements(
    gameData,
    currentStreak,
    gameSettings.difficulty,
  );

  // Check achievements on game data changes
  useEffect(() => {
    if (score > 0) {
      checkAchievements();
    }
  }, [score, gameState, checkAchievements]);

  // Bonus round
  const bonusRound = useBonusRound(addBonusPoints);

  // Start bonus round when triggered
  useEffect(() => {
    if (gameState === "BONUS_ROUND" && pendingMilestone) {
      bonusRound.startBonusRound(pendingMilestone);
    }
  }, [gameState, pendingMilestone]);

  // Keyboard controls (disabled during overlays)
  const keyboardEnabled =
    gameState === "IN_PROGRESS" && !showAchievements;
  useKeyboardControls(handleMove, keyboardEnabled);

  // Focus popup for keyboard events
  useEffect(() => {
    if (popupRef.current) {
      popupRef.current.focus();
    }
  }, [isLoading]);

  // Handle difficulty change
  const handleDifficultyChange = useCallback(
    (difficulty: Difficulty) => {
      const config = DIFFICULTY_CONFIG[difficulty];
      setGameSettings({
        difficulty,
        gridSize: config.gridSize,
      });
      // Load best score for new difficulty
      getBestScore(difficulty)
        .then((s) => setBestScore(s))
        .catch(() => {});
      resetGame(config.gridSize);
      setIsNewBest(false);
      setImpossibleModeLoss(false);
      hasRecordedPlay.current = false;
    },
    [setGameSettings, resetGame],
  );

  // Handle new game
  const handleNewGame = useCallback(() => {
    resetGame();
    setIsNewBest(false);
    setImpossibleModeLoss(false);
    hasRecordedPlay.current = false;
  }, [resetGame]);

  // Handle game over -> depends on grid size
  const handleTryAgain = useCallback(() => {
    if (gameData.gridSize === 3) {
      // 3x3 Easter egg: show impossible mode cookie screen
      setImpossibleModeLoss(true);
      endGame("COOKIE_SCREEN");
    } else {
      // Normal: reset directly
      resetGame();
      setIsNewBest(false);
      hasRecordedPlay.current = false;
    }
  }, [gameData.gridSize, endGame, resetGame]);

  // Handle play again after cookie
  const handlePlayAgain = useCallback(() => {
    resetGame();
    setIsNewBest(false);
    setImpossibleModeLoss(false);
    hasRecordedPlay.current = false;
  }, [resetGame]);

  // Handle solve
  const handleSolve = useCallback(() => {
    solveGame();
    setImpossibleModeLoss(false);
  }, [solveGame]);

  if (isLoading) {
    return (
      <div className={styles.popup} style={{ width: POPUP_WIDTH[gameSettings.gridSize] }}>
        <div className={styles.loading}>Loading...</div>
      </div>
    );
  }

  const popupWidth = POPUP_WIDTH[gameSettings.gridSize] || 400;

  return (
    <div
      className={styles.popup}
      style={{ width: popupWidth }}
      ref={popupRef}
      tabIndex={0}
    >
      <GameHeader
        score={score}
        bestScore={bestScore}
        cookieCount={cookieCount}
        currentStreak={currentStreak}
        currentDifficulty={gameSettings.difficulty}
        onNewGame={handleNewGame}
        onDifficultyChange={handleDifficultyChange}
        onToggleAchievements={() => setShowAchievements(!showAchievements)}
        onSolve={gameState === "IN_PROGRESS" ? handleSolve : undefined}
      />

      <div className={styles.gameArea}>
        <Grid2048 tiles={gameData.tiles} gridSize={gameData.gridSize} />

        {gameState === "LOST" && (
          <GameOverOverlay
            score={score}
            bestScore={bestScore}
            isNewBest={isNewBest}
            onTryAgain={handleTryAgain}
          />
        )}
      </div>

      <p className={styles.instructions}>
        Use{" "}
        <kbd className={styles.kbd}>↑</kbd>{" "}
        <kbd className={styles.kbd}>↓</kbd>{" "}
        <kbd className={styles.kbd}>←</kbd>{" "}
        <kbd className={styles.kbd}>→</kbd>{" "}
        arrow keys to move tiles.
      </p>

      {gameState === "BONUS_ROUND" && bonusRound.bonusData && (
        <BonusRound
          bonusData={bonusRound.bonusData}
          onTileClick={bonusRound.handleTileClick}
          onSkip={bonusRound.handleSkip}
        />
      )}

      {gameState === "COOKIE_SCREEN" && (
        <CookieScreen
          isWin={gameData.board.some((row) =>
            row.some((cell) => cell !== null && cell >= 2048),
          )}
          impossibleMode={impossibleModeLoss}
          onPlayAgain={handlePlayAgain}
        />
      )}

      {showAchievements && (
        <AchievementsPanel
          achievements={achievements}
          onClose={() => setShowAchievements(false)}
        />
      )}
    </div>
  );
};

export default Popup;
