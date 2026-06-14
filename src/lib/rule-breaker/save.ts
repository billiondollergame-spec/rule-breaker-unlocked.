import { useEffect, useState } from "react";

export interface LevelProgress {
  completed: boolean;
  stars: number; // 0-3
  moves?: number;
}

export interface SaveData {
  highestLevel: number;
  totalSolved: number;
  coins: number;
  theme: string;
  unlockedThemes: string[];
  achievements: string[];
  endlessBest: number;
  endlessAttempts: number;
  dailyClaimed: Record<string, boolean>;
  levels: Record<number, LevelProgress>;
  settings: {
    music: number;
    sfx: number;
    vibration: boolean;
    hints: boolean;
    colorblind: boolean;
    highContrast: boolean;
    language: "en" | "hi" | "te";
  };
}

const DEFAULT: SaveData = {
  highestLevel: 1,
  totalSolved: 0,
  coins: 0,
  theme: "classic",
  unlockedThemes: ["classic"],
  achievements: [],
  endlessBest: 0,
  endlessAttempts: 0,
  dailyClaimed: {},
  levels: {},
  settings: {
    music: 0.6,
    sfx: 0.8,
    vibration: true,
    hints: true,
    colorblind: false,
    highContrast: false,
    language: "en",
  },
};

const KEY = "rule-breaker:v1";

function load(): SaveData {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    return { ...DEFAULT, ...JSON.parse(raw), settings: { ...DEFAULT.settings, ...(JSON.parse(raw).settings || {}) } };
  } catch {
    return DEFAULT;
  }
}

function save(data: SaveData) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(data));
}

const listeners = new Set<() => void>();
let cached: SaveData | null = null;

function getData(): SaveData {
  if (cached) return cached;
  cached = load();
  return cached;
}

export function updateSave(mutator: (s: SaveData) => void) {
  const data = { ...getData() };
  mutator(data);
  cached = data;
  save(data);
  listeners.forEach((l) => l());
}

export function useSave(): SaveData {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force((n) => n + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  return getData();
}

export function recordLevelComplete(levelIndex: number, moves: number) {
  updateSave((s) => {
    const prev = s.levels[levelIndex];
    const stars = moves < 20 ? 3 : moves < 35 ? 2 : 1;
    if (!prev?.completed) s.totalSolved += 1;
    s.levels[levelIndex] = {
      completed: true,
      stars: Math.max(prev?.stars ?? 0, stars),
      moves: Math.min(prev?.moves ?? Infinity, moves),
    };
    if (levelIndex + 1 > s.highestLevel) s.highestLevel = levelIndex + 1;
    s.coins += 10 + stars * 5;
    checkAchievements(s);
  });
}

export function recordEndless(level: number) {
  updateSave((s) => {
    s.endlessAttempts += 1;
    if (level > s.endlessBest) s.endlessBest = level;
    checkAchievements(s);
  });
}

function unlock(s: SaveData, id: string) {
  if (!s.achievements.includes(id)) {
    s.achievements.push(id);
    s.coins += 50;
  }
}

function checkAchievements(s: SaveData) {
  if (s.totalSolved >= 1) unlock(s, "first-escape");
  if (s.highestLevel >= 10) unlock(s, "level-10");
  if (s.highestLevel >= 50) unlock(s, "level-50");
  if (s.highestLevel >= 100) unlock(s, "level-100");
  if (s.totalSolved >= 50) unlock(s, "solve-50");
  if (s.totalSolved >= 500) unlock(s, "solve-500");
  if (Object.keys(s.dailyClaimed).length >= 30) unlock(s, "daily-30");
}

export const ALL_ACHIEVEMENTS: { id: string; name: string; desc: string }[] = [
  { id: "first-escape", name: "First Escape", desc: "Complete your first level." },
  { id: "level-10", name: "Apprentice", desc: "Reach Level 10." },
  { id: "level-50", name: "Code Breaker", desc: "Reach Level 50." },
  { id: "level-100", name: "Rule Breaker", desc: "Reach Level 100." },
  { id: "solve-50", name: "Persistent", desc: "Solve 50 puzzles." },
  { id: "solve-500", name: "Obsessed", desc: "Solve 500 puzzles." },
  { id: "daily-30", name: "Daily Devotee", desc: "Complete 30 Daily Challenges." },
];

export const THEMES: { id: string; name: string; price: number; preview: string[] }[] = [
  { id: "classic", name: "Classic", price: 0, preview: ["#0f1116", "#e5e7eb", "#22d3ee"] },
  { id: "cyber", name: "Cyberpunk", price: 200, preview: ["#150a2c", "#ff36e0", "#22e2ff"] },
  { id: "horror", name: "Horror", price: 250, preview: ["#100403", "#c33", "#7a1a14"] },
  { id: "space", name: "Space", price: 300, preview: ["#0a0e25", "#8aa6ff", "#bcd6ff"] },
  { id: "matrix", name: "Matrix", price: 400, preview: ["#031208", "#19f06b", "#0a4a26"] },
  { id: "temple", name: "Ancient Temple", price: 350, preview: ["#211a0f", "#c8a76a", "#5b4520"] },
  { id: "dream", name: "Dream World", price: 500, preview: ["#f0d9ee", "#9e6ab3", "#7fb3d0"] },
];
