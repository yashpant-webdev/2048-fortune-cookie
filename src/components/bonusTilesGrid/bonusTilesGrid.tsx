import React from "react";
import styles from "./bonusTilesGrid.module.css";
import { BonusTile } from "@utils/types";
import { BONUS_GRID_ROWS, BONUS_GRID_COLS } from "@utils/bonusGameLogic";

interface BonusTilesGridProps {
  tiles: BonusTile[];
  flippedTiles: number[];
  onTileClick: (id: number) => void;
}

interface TileComponentProps {
  tile: BonusTile;
  isFlipped: boolean;
  onClick: () => void;
}

const TileComponent: React.FC<TileComponentProps> = ({
  tile,
  isFlipped,
  onClick,
}) => {
  const className = [
    styles.memoryTile,
    isFlipped || tile.isMatched ? styles.isFlipped : "",
    tile.isMatched ? styles.isMatched : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={className} onClick={onClick}>
      <div className={styles.tileFlipContainer}>
        <div className={`${styles.tileFace} ${styles.tileFrontFace}`}>
          {tile.isMatched && (
            <span className={styles.matchedEmoji}>{tile.emoji}</span>
          )}
        </div>
        <div className={`${styles.tileFace} ${styles.tileBackFace}`}>
          {tile.emoji}
        </div>
      </div>
    </div>
  );
};

const BonusTilesGrid: React.FC<BonusTilesGridProps> = ({
  tiles,
  flippedTiles,
  onTileClick,
}) => {
  return (
    <div
      className={styles.tilesGrid}
      style={{
        gridTemplateColumns: `repeat(${BONUS_GRID_COLS}, 1fr)`,
        gridTemplateRows: `repeat(${BONUS_GRID_ROWS}, 1fr)`,
      }}
    >
      {tiles.map((tile) => (
        <TileComponent
          key={tile.id}
          tile={tile}
          isFlipped={flippedTiles.includes(tile.id)}
          onClick={() => onTileClick(tile.id)}
        />
      ))}
    </div>
  );
};

export default BonusTilesGrid;
