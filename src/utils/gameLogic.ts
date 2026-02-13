import { Tile2048, Direction } from "./types";

interface Cell {
  row: number;
  col: number;
}

interface MoveResult {
  board: (number | null)[][];
  tiles: Tile2048[];
  scoreDelta: number;
  moved: boolean;
  nextTileId: number;
  highestMergedValue: number;
}

// Create an empty NxN board
function createEmptyBoard(size: number): (number | null)[][] {
  return Array.from({ length: size }, () => Array(size).fill(null));
}

// Get all empty cells on the board
export function getEmptyCells(
  board: (number | null)[][],
  size: number,
): Cell[] {
  const cells: Cell[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === null) {
        cells.push({ row: r, col: c });
      }
    }
  }
  return cells;
}

// Spawn a new tile (90% chance of 2, 10% chance of 4)
export function spawnTile(
  board: (number | null)[][],
  size: number,
  nextTileId: number,
): { board: (number | null)[][]; newTile: Tile2048; nextTileId: number } | null {
  const emptyCells = getEmptyCells(board, size);
  if (emptyCells.length === 0) return null;

  const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  const value = Math.random() < 0.9 ? 2 : 4;

  const newBoard = board.map((row) => [...row]);
  newBoard[cell.row][cell.col] = value;

  const newTile: Tile2048 = {
    id: nextTileId,
    value,
    row: cell.row,
    col: cell.col,
    isNew: true,
    isMerged: false,
  };

  return { board: newBoard, newTile, nextTileId: nextTileId + 1 };
}

// Create initial board with two random tiles
export function createInitialBoard(size: number): {
  board: (number | null)[][];
  tiles: Tile2048[];
  nextTileId: number;
} {
  let board = createEmptyBoard(size);
  let nextTileId = 0;
  const tiles: Tile2048[] = [];

  const first = spawnTile(board, size, nextTileId);
  if (first) {
    board = first.board;
    tiles.push(first.newTile);
    nextTileId = first.nextTileId;
  }

  const second = spawnTile(board, size, nextTileId);
  if (second) {
    board = second.board;
    tiles.push(second.newTile);
    nextTileId = second.nextTileId;
  }

  return { board, tiles, nextTileId };
}

// Execute a move using direct traversal (reference-inspired approach).
// Does NOT spawn a new tile -- caller handles that with a delay.
export function executeMove(
  board: (number | null)[][],
  tiles: Tile2048[],
  direction: Direction,
  nextTileId: number,
  gridSize: number,
): MoveResult {
  // Deep-clone board
  const newBoard: (number | null)[][] = board.map((row) => [...row]);

  // Build a grid of tile references (by position)
  const tileGrid: (Tile2048 | null)[][] = Array.from({ length: gridSize }, () =>
    Array(gridSize).fill(null),
  );
  for (const tile of tiles) {
    tileGrid[tile.row][tile.col] = tile;
  }

  const vectors: Record<Direction, { dr: number; dc: number }> = {
    up: { dr: -1, dc: 0 },
    down: { dr: 1, dc: 0 },
    left: { dr: 0, dc: -1 },
    right: { dr: 0, dc: 1 },
  };

  const { dr, dc } = vectors[direction];

  // Traversal order: reverse when moving down or right
  const rows = [...Array(gridSize).keys()];
  const cols = [...Array(gridSize).keys()];
  if (dr === 1) rows.reverse();
  if (dc === 1) cols.reverse();

  // Track which cells have been merged this turn
  const merged: boolean[][] = Array.from({ length: gridSize }, () =>
    Array(gridSize).fill(false),
  );

  let moved = false;
  let scoreDelta = 0;
  let highestMergedValue = 0;
  let currentId = nextTileId;

  // Result tiles: start with copies preserving IDs, clear animation flags
  const resultTiles: Tile2048[] = tiles.map((t) => ({
    ...t,
    isNew: false,
    isMerged: false,
  }));

  // Map from old "row,col" to tile index in resultTiles
  const tileIndexByPos = new Map<string, number>();
  resultTiles.forEach((t, idx) => {
    tileIndexByPos.set(`${t.row},${t.col}`, idx);
  });

  for (const r of rows) {
    for (const c of cols) {
      if (newBoard[r][c] === null) continue;

      let newR = r;
      let newC = c;

      // Slide as far as possible
      while (true) {
        const nextR = newR + dr;
        const nextC = newC + dc;

        if (nextR < 0 || nextR >= gridSize || nextC < 0 || nextC >= gridSize)
          break;

        if (newBoard[nextR][nextC] === null) {
          newR = nextR;
          newC = nextC;
        } else if (
          newBoard[nextR][nextC] === newBoard[r][c] &&
          !merged[nextR][nextC]
        ) {
          // Can merge
          newR = nextR;
          newC = nextC;
          break;
        } else {
          break;
        }
      }

      if (newR !== r || newC !== c) {
        moved = true;
        const tileKey = `${r},${c}`;
        const tileIdx = tileIndexByPos.get(tileKey);

        if (
          newBoard[newR][newC] !== null &&
          newBoard[newR][newC] === newBoard[r][c]
        ) {
          // MERGE: create a new tile with doubled value and new ID
          const newValue = newBoard[r][c]! * 2;
          scoreDelta += newValue;
          highestMergedValue = Math.max(highestMergedValue, newValue);
          merged[newR][newC] = true;

          newBoard[newR][newC] = newValue;
          newBoard[r][c] = null;

          // Remove the consumed tile from resultTiles
          const targetKey = `${newR},${newC}`;
          const targetIdx = tileIndexByPos.get(targetKey);

          // Mark consumed tile for removal
          if (tileIdx !== undefined) {
            resultTiles[tileIdx] = null as unknown as Tile2048; // mark for removal
          }
          if (targetIdx !== undefined) {
            resultTiles[targetIdx] = null as unknown as Tile2048; // mark for removal
          }

          // Add new merged tile
          resultTiles.push({
            id: currentId++,
            value: newValue,
            row: newR,
            col: newC,
            isNew: false,
            isMerged: true,
          });
        } else {
          // MOVE: preserve tile ID, update position
          newBoard[newR][newC] = newBoard[r][c];
          newBoard[r][c] = null;

          if (tileIdx !== undefined) {
            resultTiles[tileIdx] = {
              ...resultTiles[tileIdx],
              row: newR,
              col: newC,
            };
            // Update position map
            tileIndexByPos.delete(tileKey);
            tileIndexByPos.set(`${newR},${newC}`, tileIdx);
          }
        }
      }
    }
  }

  if (!moved) {
    return {
      board,
      tiles,
      scoreDelta: 0,
      moved: false,
      nextTileId,
      highestMergedValue: 0,
    };
  }

  // Filter out removed tiles (null markers)
  const finalTiles = resultTiles.filter((t) => t !== null);

  return {
    board: newBoard,
    tiles: finalTiles,
    scoreDelta,
    moved: true,
    nextTileId: currentId,
    highestMergedValue,
  };
}

// Check if any moves are possible
export function hasMovesAvailable(
  board: (number | null)[][],
  gridSize: number,
): boolean {
  if (getEmptyCells(board, gridSize).length > 0) return true;

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const val = board[r][c];
      if (c + 1 < gridSize && board[r][c + 1] === val) return true;
      if (r + 1 < gridSize && board[r + 1][c] === val) return true;
    }
  }

  return false;
}

// Check if a tile with value 2048 exists on the board
export function hasWon(board: (number | null)[][]): boolean {
  for (const row of board) {
    for (const cell of row) {
      if (cell === 2048) return true;
    }
  }
  return false;
}
