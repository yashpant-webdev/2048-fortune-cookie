import { Difficulty, GameSettings, Achievement } from "./types";

export const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { gridSize: number; label: string; emoji: string }
> = {
  easy: { gridSize: 6, label: "Easy", emoji: "\u{1F331}" },
  medium: { gridSize: 5, label: "Medium", emoji: "\u{1F525}" },
  hard: { gridSize: 4, label: "Hard", emoji: "\u{1F480}" },
  crazy: { gridSize: 3, label: "Crazy", emoji: "\u{1F92F}" },
};

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  difficulty: "hard",
  gridSize: 4,
};

export const POPUP_WIDTH: Record<number, number> = {
  3: 340,
  4: 400,
  5: 460,
  6: 520,
};

export const BONUS_MILESTONES = [256, 512, 1024, 2048];

export const MILESTONE_BONUS_POINTS: Record<number, number> = {
  256: 100,
  512: 250,
  1024: 500,
  2048: 1000,
};

export const DEFAULT_ACHIEVEMENTS: Achievement[] = [
  {
    id: "first_merge",
    name: "First Merge",
    description: "Merge your first pair of tiles",
    icon: "\u{1F91D}",
    unlockedAt: null,
  },
  {
    id: "century",
    name: "Century",
    description: "Reach a score of 100",
    icon: "\u{1F4AF}",
    unlockedAt: null,
  },
  {
    id: "halfway",
    name: "Half Way",
    description: "Create a 1024 tile",
    icon: "\u{1F3AF}",
    unlockedAt: null,
  },
  {
    id: "club_2048",
    name: "2048 Club",
    description: "Reach the 2048 tile",
    icon: "\u{1F3C6}",
    unlockedAt: null,
  },
  {
    id: "cookie_monster",
    name: "Cookie Monster",
    description: "Collect 10 fortune cookies",
    icon: "\u{1F36A}",
    unlockedAt: null,
  },
  {
    id: "streak_master",
    name: "Streak Master",
    description: "Maintain a 7-day play streak",
    icon: "\u{1F525}",
    unlockedAt: null,
  },
  {
    id: "crazy_player",
    name: "Crazy Player",
    description: "Win on Crazy difficulty",
    icon: "\u{1F92F}",
    unlockedAt: null,
  },
  {
    id: "bonus_ace",
    name: "Bonus Ace",
    description: "Complete 5 bonus rounds",
    icon: "\u{2B50}",
    unlockedAt: null,
  },
];
