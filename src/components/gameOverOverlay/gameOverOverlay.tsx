import React from "react";
import styles from "./gameOverOverlay.module.css";

interface GameOverOverlayProps {
  score: number;
  bestScore: number;
  isNewBest: boolean;
  onTryAgain: () => void;
}

const GameOverOverlay: React.FC<GameOverOverlayProps> = ({
  score,
  bestScore,
  isNewBest,
  onTryAgain,
}) => {
  const gap = bestScore - score;

  return (
    <div className={styles.overlay}>
      <h1 className={styles.title}>Game Over!</h1>
      {isNewBest ? (
        <p className={styles.newBest}>NEW BEST!</p>
      ) : gap > 0 ? (
        <p className={styles.scoreGap}>
          {gap} points away from your best!
        </p>
      ) : null}
      <button className={styles.tryAgainButton} onClick={onTryAgain}>
        Try Again
      </button>
    </div>
  );
};

export default GameOverOverlay;
