import React, { useMemo } from "react";
import styles from "./grid2048.module.css";
import { Tile2048 as TileType } from "@utils/types";
import Tile2048 from "@components/tile2048/tile2048";
import { POPUP_WIDTH } from "@utils/gameDefaults";

const BOARD_PADDING = 8;
const CELL_GAP = 8;

interface Grid2048Props {
  tiles: TileType[];
  gridSize: number;
}

const Grid2048: React.FC<Grid2048Props> = ({ tiles, gridSize }) => {
  const emptyCells = Array.from({ length: gridSize * gridSize });

  const { boardSize, cellSize } = useMemo(() => {
    const popupWidth = POPUP_WIDTH[gridSize] || 400;
    const maxBoard = popupWidth - 40; // 20px margin on each side
    // Floor cellSize, then compute exact board size from it
    const cSize = Math.floor(
      (maxBoard - 2 * BOARD_PADDING - (gridSize - 1) * CELL_GAP) / gridSize,
    );
    const bSize = cSize * gridSize + (gridSize - 1) * CELL_GAP + 2 * BOARD_PADDING;
    return { boardSize: bSize, cellSize: cSize };
  }, [gridSize]);

  return (
    <div
      className={styles.gridContainer}
      style={{ width: boardSize, margin: "0 auto 10px auto" }}
    >
      <div
        className={styles.gridBackground}
        style={{
          gridTemplateColumns: `repeat(${gridSize}, ${cellSize}px)`,
          gridTemplateRows: `repeat(${gridSize}, ${cellSize}px)`,
        }}
      >
        {emptyCells.map((_, i) => (
          <div key={i} className={styles.emptyCell} />
        ))}
      </div>
      <div className={styles.tilesLayer}>
        {tiles.map((tile) => (
          <Tile2048
            key={tile.id}
            tile={tile}
            gridSize={gridSize}
            cellSize={cellSize}
            gap={CELL_GAP}
          />
        ))}
      </div>
    </div>
  );
};

export default Grid2048;
