import React from "react";
import styles from "./tile2048.module.css";
import { Tile2048 as TileType } from "@utils/types";
import { getTileStyle } from "@utils/tileColors";

interface TileProps {
  tile: TileType;
  gridSize: number;
  cellSize: number;
  gap: number;
}

/**
 * Returns the font size in px based on grid size and tile value.
 * Matches the reference extension's sizing for 4x4, scales for other grids.
 */
function getTileFontSize(gridSize: number, value: number): string {
  if (gridSize <= 4) {
    // 3x3 and 4x4: large cells
    if (value < 16) return "36px";
    if (value < 128) return "34px";
    if (value < 1024) return "30px";
    if (value < 4096) return "24px";
    return "20px";
  }
  if (gridSize === 5) {
    // 5x5: medium cells
    if (value < 16) return "28px";
    if (value < 128) return "26px";
    if (value < 1024) return "22px";
    if (value < 4096) return "18px";
    return "15px";
  }
  // 6x6: small cells
  if (value < 16) return "22px";
  if (value < 128) return "20px";
  if (value < 1024) return "17px";
  if (value < 4096) return "14px";
  return "12px";
}

const Tile2048: React.FC<TileProps> = ({ tile, gridSize, cellSize, gap }) => {
  const tileStyle = getTileStyle(tile.value);

  const top = tile.row * (cellSize + gap);
  const left = tile.col * (cellSize + gap);

  const fontSize = getTileFontSize(gridSize, tile.value);

  const className = [
    styles.tile,
    tile.isNew ? styles.tileNew : "",
    tile.isMerged ? styles.tileMerged : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={className}
      style={{
        width: cellSize,
        height: cellSize,
        top,
        left,
        background: tileStyle.background,
        color: tileStyle.color,
        fontSize,
      }}
    >
      {tile.value}
    </div>
  );
};

export default React.memo(Tile2048);
