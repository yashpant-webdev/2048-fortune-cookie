export type GameStates =
  | "IN_PROGRESS"
  | "WON"
  | "LOST"
  | "BONUS_ROUND"
  | "COOKIE_SCREEN";

export type Difficulty = "easy" | "medium" | "hard" | "crazy";

export type Direction = "up" | "down" | "left" | "right";

export interface GameSettings {
  difficulty: Difficulty;
  gridSize: number;
}

export interface Tile2048 {
  id: number;
  value: number;
  row: number;
  col: number;
  isNew: boolean;
  isMerged: boolean;
}

export interface GameData {
  board: (number | null)[][];
  tiles: Tile2048[];
  score: number;
  bestScore: number;
  gameState: GameStates;
  nextTileId: number;
  bonusMilestones: number[];
  gridSize: number;
}

export interface BonusTile {
  id: number;
  emoji: string;
  isMatched: boolean;
}

export interface BonusRoundData {
  tiles: BonusTile[];
  flippedTiles: number[];
  matchedPair: number[] | null;
  milestoneTile: number;
  bonusPoints: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string | null;
}

export interface PersistentData {
  gameData: GameData;
  cookieCount: number;
  bestScores: Record<Difficulty, number>;
  settings: GameSettings;
  streak: { current: number; lastPlayedDate: string | null };
  achievements: Achievement[];
}
