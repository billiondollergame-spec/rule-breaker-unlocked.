import { pick, randInt, rng } from "./rng";
import type { Color, Level, LevelRules, Tile } from "./types";

const ALL_COLORS: Color[] = ["red", "blue", "green", "yellow"];

const TRUE_SIGNS = [
  "WALLS ARE SAFE",
  "WALLS WILL KILL",
  "RED IS DEATH",
  "BLUE IS DEATH",
  "GREEN OPENS THE EXIT",
  "YELLOW IS THE EXIT",
  "RED IS THE EXIT",
  "BLUE IS THE EXIT",
  "DO NOT TRUST SIGNS",
  "MOVES ARE REVERSED",
  "ONLY DIAGONAL",
  "FEWER MOVES THAN YOU THINK",
  "THE EXIT IS HIDDEN",
];

function idx(x: number, y: number, w: number) {
  return y * w + x;
}

function inBounds(x: number, y: number, w: number, h: number) {
  return x >= 0 && y >= 0 && x < w && y < h;
}

// BFS solvability checker honoring rules
export function isSolvable(level: Level): boolean {
  const { width: w, height: h, tiles, rules } = level;
  const need = rules.needKey;
  // State: x,y,hasKey
  const visited = new Set<string>();
  const start = { x: level.start.x, y: level.start.y, k: 0 };
  const key = (s: typeof start) => `${s.x},${s.y},${s.k}`;
  const queue: (typeof start)[] = [start];
  visited.add(key(start));
  const moves =
    rules.movement === "diagonal"
      ? [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ]
      : [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ];
  let steps = 0;
  const limit = rules.movesLimit ?? Infinity;
  while (queue.length) {
    const next: typeof queue = [];
    for (const cur of queue) {
      for (const [dx, dy] of moves) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (!inBounds(nx, ny, w, h)) continue;
        const t = tiles[idx(nx, ny, w)];
        // walls
        if (t.kind === "wall") {
          if (rules.walls === "solid") continue;
          if (rules.walls === "deadly") continue; // dies
        }
        // colored deadly
        if (t.kind === "colored" && t.color) {
          const role = rules.colorRole[t.color];
          if (role === "deadly") continue;
        }
        // exit reached
        let hasKey = cur.k;
        if (t.kind === "colored" && t.color && rules.colorRole[t.color] === "key") {
          hasKey = 1;
        }
        if (t.kind === "key") hasKey = 1;
        if (t.kind === "exit" || (t.kind === "colored" && t.color && rules.colorRole[t.color] === "exit")) {
          if (!need || hasKey) return true;
        }
        const k = `${nx},${ny},${hasKey}`;
        if (!visited.has(k)) {
          visited.add(k);
          next.push({ x: nx, y: ny, k: hasKey });
        }
      }
    }
    steps++;
    if (steps > limit) return false;
    queue.length = 0;
    queue.push(...next);
  }
  return false;
}

function buildRules(r: () => number, levelIndex: number): LevelRules {
  // Difficulty unlocks
  const tier = Math.min(5, Math.floor(levelIndex / 6));
  const colorRole: LevelRules["colorRole"] = {};
  // Always one exit color
  const exitColor = pick(r, ALL_COLORS);
  colorRole[exitColor] = "exit";
  // Pick another color as deadly often
  const remaining = ALL_COLORS.filter((c) => c !== exitColor);
  if (r() < 0.85) {
    const deadly = pick(r, remaining);
    colorRole[deadly] = "deadly";
  }
  // Maybe key
  const needKey = tier >= 1 && r() < 0.45;
  if (needKey) {
    const keyCandidates = ALL_COLORS.filter((c) => !colorRole[c]);
    if (keyCandidates.length) colorRole[pick(r, keyCandidates)] = "key";
  }
  // Walls
  const walls: LevelRules["walls"] =
    tier >= 2 && r() < 0.35 ? (r() < 0.5 ? "deadly" : "passable") : "solid";
  // Movement
  let movement: LevelRules["movement"] = "normal";
  let movesLimit: number | undefined;
  if (tier >= 2) {
    const roll = r();
    if (roll < 0.15) movement = "reverse";
    else if (roll < 0.25) movement = "diagonal";
    else if (roll < 0.4) {
      movement = "limited";
      movesLimit = randInt(r, 14, 22);
    }
  }
  const signsLie = tier >= 3 && r() < 0.45;
  const exitVisible = !(tier >= 4 && r() < 0.3);
  const exitMovesEvery = tier >= 4 && r() < 0.25 ? randInt(r, 4, 7) : undefined;
  return {
    colorRole,
    walls,
    movement,
    movesLimit,
    signsLie,
    exitVisible,
    needKey: !!needKey,
    exitMovesEvery,
  };
}

function makeHint(rules: LevelRules): string {
  const hints: string[] = [];
  const deadlyColor = (Object.entries(rules.colorRole).find(([, v]) => v === "deadly") || [])[0];
  if (deadlyColor) hints.push(`Beware of ${deadlyColor}.`);
  if (rules.walls === "deadly") hints.push("Walls may not be your friend.");
  if (rules.walls === "passable") hints.push("Solid does not always mean blocking.");
  if (rules.movement === "reverse") hints.push("Your input may betray you.");
  if (rules.movement === "diagonal") hints.push("Straight paths are forbidden.");
  if (rules.movement === "limited") hints.push("Every step counts.");
  if (rules.signsLie) hints.push("Words can deceive.");
  if (rules.needKey) hints.push("Find the key first.");
  if (!rules.exitVisible) hints.push("The exit hides in plain sight.");
  if (rules.exitMovesEvery) hints.push("The exit does not stay put.");
  if (!hints.length) hints.push("Observe. Test. Adapt.");
  return hints[0];
}

export function generateLevel(levelIndex: number, customSeed?: number): Level {
  const seed = customSeed ?? levelIndex * 9301 + 49297;
  const r = rng(seed);
  // grid grows with level
  const w = 7;
  const h = Math.min(11, 7 + Math.floor(levelIndex / 8));

  for (let attempt = 0; attempt < 60; attempt++) {
    const rules = buildRules(r, levelIndex);
    const tiles: Tile[] = Array.from({ length: w * h }, () => ({ kind: "floor" as const }));

    // Walls — border + some clusters
    const wallDensity = 0.1 + Math.min(0.2, levelIndex * 0.005);
    for (let i = 0; i < w * h; i++) {
      const x = i % w;
      const y = Math.floor(i / w);
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) {
        tiles[i] = { kind: "wall" };
      } else if (r() < wallDensity) {
        tiles[i] = { kind: "wall" };
      }
    }

    // start
    const start = { x: 1, y: 1 };
    tiles[idx(start.x, start.y, w)] = { kind: "floor" };
    // exit
    const exit = { x: w - 2, y: h - 2 };
    if (rules.exitVisible && !Object.values(rules.colorRole).includes("exit")) {
      tiles[idx(exit.x, exit.y, w)] = { kind: "exit" };
    } else if (rules.colorRole) {
      // place exit as colored exit tile
      const exitColor = Object.entries(rules.colorRole).find(([, v]) => v === "exit")?.[0] as
        | "red"
        | "blue"
        | "green"
        | "yellow"
        | undefined;
      tiles[idx(exit.x, exit.y, w)] = exitColor
        ? { kind: "colored", color: exitColor }
        : { kind: "exit" };
    }

    // sprinkle colored tiles
    const colorChoices = Object.keys(rules.colorRole) as Color[];
    const colorCount = 4 + Math.min(8, Math.floor(levelIndex / 3));
    let placed = 0;
    let safety = 0;
    while (placed < colorCount && safety++ < 200) {
      const x = randInt(r, 1, w - 2);
      const y = randInt(r, 1, h - 2);
      const i = idx(x, y, w);
      if ((x === start.x && y === start.y) || (x === exit.x && y === exit.y)) continue;
      if (tiles[i].kind !== "floor") continue;
      const c = pick(r, colorChoices);
      tiles[i] = { kind: "colored", color: c };
      placed++;
    }

    // place key if needed
    if (rules.needKey && !Object.values(rules.colorRole).includes("key")) {
      let s = 0;
      while (s++ < 200) {
        const x = randInt(r, 1, w - 2);
        const y = randInt(r, 1, h - 2);
        const i = idx(x, y, w);
        if (tiles[i].kind === "floor" && !(x === start.x && y === start.y)) {
          tiles[i] = { kind: "key" };
          break;
        }
      }
    }

    // signs
    const signCount = 1 + Math.min(2, Math.floor(levelIndex / 5));
    for (let s = 0; s < signCount; s++) {
      let safety2 = 0;
      while (safety2++ < 80) {
        const x = randInt(r, 1, w - 2);
        const y = randInt(r, 1, h - 2);
        const i = idx(x, y, w);
        if (tiles[i].kind === "floor" && !(x === start.x && y === start.y)) {
          const text = pickSignText(r, rules);
          tiles[i] = { kind: "sign", signText: text };
          break;
        }
      }
    }

    const level: Level = {
      seed,
      index: levelIndex,
      width: w,
      height: h,
      tiles,
      start,
      exit,
      rules,
      hint: makeHint(rules),
    };
    if (isSolvable(level)) return level;
  }

  // fallback simple level
  return fallbackLevel(levelIndex, seed);
}

function pickSignText(r: () => number, rules: LevelRules) {
  // Pool of statements; we don't enforce truth in text generation,
  // signsLie rule applies globally to interpretation.
  const exitColor = Object.entries(rules.colorRole).find(([, v]) => v === "exit")?.[0];
  const deadlyColor = Object.entries(rules.colorRole).find(([, v]) => v === "deadly")?.[0];
  const pool: string[] = [];
  if (exitColor) pool.push(`${exitColor.toUpperCase()} IS THE EXIT`);
  if (deadlyColor) pool.push(`${deadlyColor.toUpperCase()} WILL KILL`);
  if (rules.walls === "deadly") pool.push("WALLS WILL KILL");
  if (rules.walls === "passable") pool.push("WALLS ARE PASSABLE");
  if (rules.movement === "reverse") pool.push("YOUR MOVES LIE");
  if (rules.movement === "diagonal") pool.push("ONLY DIAGONAL");
  if (rules.needKey) pool.push("A KEY UNLOCKS THE EXIT");
  if (rules.signsLie) pool.push("EVERY SIGN TELLS TRUTH");
  if (!pool.length) pool.push(...TRUE_SIGNS);
  return pick(r, pool);
}

function fallbackLevel(index: number, seed: number): Level {
  const w = 7,
    h = 7;
  const tiles: Tile[] = Array.from({ length: w * h }, (_, i) => {
    const x = i % w,
      y = Math.floor(i / w);
    if (x === 0 || y === 0 || x === w - 1 || y === h - 1) return { kind: "wall" };
    return { kind: "floor" };
  });
  tiles[idx(w - 2, h - 2, w)] = { kind: "exit" };
  return {
    seed,
    index,
    width: w,
    height: h,
    tiles,
    start: { x: 1, y: 1 },
    exit: { x: w - 2, y: h - 2 },
    rules: {
      colorRole: { blue: "exit" },
      walls: "solid",
      movement: "normal",
      signsLie: false,
      exitVisible: true,
      needKey: false,
    },
    hint: "Reach the exit.",
  };
}
