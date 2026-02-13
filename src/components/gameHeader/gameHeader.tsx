import React from "react";
import styles from "./gameHeader.module.css";
import { Difficulty } from "@utils/types";
import SettingsMenu from "@components/settingsMenu/settingsMenu";

interface GameHeaderProps {
  score: number;
  bestScore: number;
  cookieCount: number;
  currentStreak: number;
  currentDifficulty: Difficulty;
  onNewGame: () => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onToggleAchievements: () => void;
  onSolve?: () => void;
}

const GameHeader: React.FC<GameHeaderProps> = ({
  score,
  bestScore,
  cookieCount,
  currentStreak,
  currentDifficulty,
  onNewGame,
  onDifficultyChange,
  onToggleAchievements,
  onSolve,
}) => {
  return (
    <div className={styles.header}>
      <div className={styles.topRow}>
        <h1 className={styles.title}>2048</h1>
        <div className={styles.scoreBoxes}>
          <div className={styles.scoreBox}>
            <div className={styles.scoreLabel}>Score</div>
            <div className={styles.scoreValue}>{score}</div>
          </div>
          <div className={styles.scoreBox}>
            <div className={styles.scoreLabel}>Best</div>
            <div className={styles.scoreValue}>{bestScore}</div>
          </div>
        </div>
      </div>

      <div className={styles.bottomRow}>
        <div className={styles.counters}>
          <div className={styles.counter}>
            <span className={styles.counterIcon}>{"\u{1F36A}"}</span>
            <span>{cookieCount}</span>
          </div>
          {currentStreak > 0 && (
            <div className={styles.counter}>
              <span className={styles.counterIcon}>{"\u{1F525}"}</span>
              <span>{currentStreak}</span>
            </div>
          )}
        </div>

        <div className={styles.controls}>
          <button
            className={styles.trophyButton}
            onClick={onToggleAchievements}
            title="Achievements"
          >
            {"\u{1F3C6}"}
          </button>
          <SettingsMenu
            currentDifficulty={currentDifficulty}
            onDifficultyChange={onDifficultyChange}
          />
          {onSolve && (
            <button
              className={styles.solveButton}
              onClick={onSolve}
              title="Auto-solve the game"
            >
              Solve
            </button>
          )}
          <button className={styles.newGameButton} onClick={onNewGame}>
            New Game
          </button>
        </div>
      </div>
    </div>
  );
};

export default GameHeader;
