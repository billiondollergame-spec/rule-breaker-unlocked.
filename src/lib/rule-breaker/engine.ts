import type { Level } from "./types";

export interface GameState {
  level: Level;
  playerX: number;
  playerY: number;
  hasKey: boolean;
  moves: number;
  alive: boolean;
  won: boolean;
  discovered: string[]; // discovered rule descriptions
  exitX: number;
  exitY: number;
  lastInput: { dx: number; dy: number } | null;
  message: string | null;
}

export function initState(level: Level): GameState {
  return {
    level,
    playerX: level.start.x,
    playerY: level.start.y,
    hasKey: false,
    moves: 0,
    alive: true,
    won: false,
    discovered: [],
    exitX: level.exit.x,
    exitY: level.exit.y,
    lastInput: null,
    message: null,
  };
}

function idx(x: number, y: number, w: number) {
  return y * w + x;
}

export function tryMove(state: GameState, dx: number, dy: number): GameState {
  if (!state.alive || state.won) return state;
  const { level } = state;
  const { rules } = level;
  let mdx = dx;
  let mdy = dy;

  // Diagonal-only: reject orthogonal
  if (rules.movement === "diagonal" && (dx === 0 || dy === 0)) {
    return { ...state, message: "Only diagonal moves are accepted." };
  }
  // Reverse: every 2nd move is reversed
  if (rules.movement === "reverse" && state.moves % 2 === 1) {
    mdx = -dx;
    mdy = -dy;
  }
  // Limited moves
  if (rules.movement === "limited" && rules.movesLimit && state.moves >= rules.movesLimit) {
    return { ...state, alive: false, message: "Out of moves." };
  }

  const nx = state.playerX + mdx;
  const ny = state.playerY + mdy;
  if (nx < 0 || ny < 0 || nx >= level.width || ny >= level.height) {
    return { ...state, message: "Blocked." };
  }
  const t = level.tiles[idx(nx, ny, level.width)];
  const discovered = [...state.discovered];
  const note = (s: string) => {
    if (!discovered.includes(s)) discovered.push(s);
  };

  // Walls
  if (t.kind === "wall") {
    if (rules.walls === "solid") return { ...state, message: "A wall blocks you." };
    if (rules.walls === "deadly") {
      note("Walls are deadly.");
      return { ...state, alive: false, discovered, message: "The wall kills you." };
    }
    if (rules.walls === "passable") {
      note("Walls can be crossed.");
    }
  }

  // Colored tiles
  let hasKey = state.hasKey;
  if (t.kind === "colored" && t.color) {
    const role = rules.colorRole[t.color];
    if (role === "deadly") {
      note(`${t.color.toUpperCase()} is deadly.`);
      return { ...state, alive: false, discovered, message: `${t.color.toUpperCase()} kills.` };
    }
    if (role === "key") {
      if (!hasKey) note(`${t.color.toUpperCase()} unlocks the exit.`);
      hasKey = true;
    }
    if (role === "exit") {
      if (!rules.needKey || hasKey) {
        note(`${t.color.toUpperCase()} is the exit.`);
        return {
          ...state,
          playerX: nx,
          playerY: ny,
          moves: state.moves + 1,
          won: true,
          hasKey,
          discovered,
        };
      } else {
        note("The exit needs a key.");
        return { ...state, message: "The exit will not open." };
      }
    }
  }

  if (t.kind === "key") {
    note("A key opens the exit.");
    hasKey = true;
  }

  if (t.kind === "exit") {
    if (!rules.needKey || hasKey) {
      return {
        ...state,
        playerX: nx,
        playerY: ny,
        moves: state.moves + 1,
        won: true,
        hasKey,
        discovered,
      };
    } else {
      return { ...state, message: "Locked. Find the key." };
    }
  }

  if (t.kind === "sign" && t.signText) {
    note(`Sign: "${t.signText}"`);
    note(rules.signsLie ? "Signs may lie." : "Signs tell truth.");
  }

  const newMoves = state.moves + 1;
  // Moving exit
  let ex = state.exitX;
  let ey = state.exitY;
  if (rules.exitMovesEvery && newMoves % rules.exitMovesEvery === 0) {
    // shuffle to a random floor tile
    const candidates: { x: number; y: number }[] = [];
    for (let y = 1; y < level.height - 1; y++) {
      for (let x = 1; x < level.width - 1; x++) {
        const tt = level.tiles[idx(x, y, level.width)];
        if (tt.kind === "floor" && !(x === nx && y === ny)) candidates.push({ x, y });
      }
    }
    if (candidates.length) {
      const r = (state.moves * 2654435761) % candidates.length;
      const pick = candidates[Math.abs(r)];
      // Move exit tile in level
      const oldI = idx(ex, ey, level.width);
      const newI = idx(pick.x, pick.y, level.width);
      if (level.tiles[oldI].kind === "exit") {
        level.tiles[oldI] = { kind: "floor" };
        level.tiles[newI] = { kind: "exit" };
        ex = pick.x;
        ey = pick.y;
      }
    }
  }

  return {
    ...state,
    playerX: nx,
    playerY: ny,
    moves: newMoves,
    hasKey,
    discovered,
    exitX: ex,
    exitY: ey,
    lastInput: { dx, dy },
    message: null,
  };
}
