/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Habit {
  id: string;
  name: string;
  category: "Health" | "Mind" | "Skills";
  difficulty: "Easy" | "Medium" | "Hard";
  xpReward: number;
  crystalReward: number;
  specialCondition: string;
  streak: number;
  completedToday: boolean;
  history: { [date: string]: boolean };
}

export interface ShopItem {
  id: string;
  name: string;
  cost: number;
  description: string;
  category: "utility" | "cosmetic" | "theme";
  unlockedAtXp?: number;
  icon?: string;
}

export interface Boss {
  name: string;
  level: number;
  description: string;
  maxHp: number;
  hp: number;
  attackName: string;
  attackDescription: string;
  minXp: number;
  maxXp: number;
}

export interface UserState {
  hasLoggedIn: boolean;
  email: string;
  xp: number;
  crystals: number;
  perfectDaysCount: number;
  bestStreak: number;
  currentStreakCount: number; // overall consecutive day streak
  activeCosmetic: string | null; // e.g., 'golden_headdress', 'black_cat_skin'
  unlockedSkins: string[]; // list of purchased item IDs
  activeTheme: "dark" | "papyrus";
  isAnubisBoostActive: boolean; // 2x XP for next 12 hours
  anubisBoostExpiresAt: number | null;
  hasScarabShield: boolean; // protects streak if miss 1 habit per week
  hasEyeOfHorusBadge: boolean;
  lastActiveDate: string; // YYYY-MM-DD
  levelNum: number;
  aiFeatureStates: {
    postureVerified: boolean;
    meditationVerified: boolean;
    focusVerified: boolean;
  };
}

export const INITIAL_USER_STATE: UserState = {
  hasLoggedIn: false,
  email: "",
  xp: 0,
  crystals: 100, // custom start bonus or default first login value
  perfectDaysCount: 0,
  bestStreak: 0,
  currentStreakCount: 0,
  activeCosmetic: null,
  unlockedSkins: [],
  activeTheme: "dark",
  isAnubisBoostActive: false,
  anubisBoostExpiresAt: null,
  hasScarabShield: false,
  hasEyeOfHorusBadge: false,
  lastActiveDate: "",
  levelNum: 1,
  aiFeatureStates: {
    postureVerified: false,
    meditationVerified: false,
    focusVerified: false,
  }
};
