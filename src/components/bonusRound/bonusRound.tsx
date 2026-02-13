import React from "react";
import styles from "./bonusRound.module.css";
import { BonusRoundData } from "@utils/types";
import BonusTilesGrid from "@components/bonusTilesGrid/bonusTilesGrid";

interface BonusRoundProps {
  bonusData: BonusRoundData;
  onTileClick: (id: number) => void;
  onSkip: () => void;
}

const BonusRound: React.FC<BonusRoundProps> = ({
  bonusData,
  onTileClick,
  onSkip,
}) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2 className={styles.title}>Bonus Round!</h2>
        <p className={styles.subtitle}>Match all pairs for bonus points</p>

        <BonusTilesGrid
          tiles={bonusData.tiles}
          flippedTiles={bonusData.flippedTiles}
          onTileClick={onTileClick}
        />

        <p className={styles.bonusInfo}>
          +{bonusData.bonusPoints} bonus points
        </p>

        <button className={styles.skipButton} onClick={onSkip}>
          Skip
        </button>
      </div>
    </div>
  );
};

export default BonusRound;
