export type Color = "red" | "blue" | "green" | "yellow";

export type TileKind =
  | "floor"
  | "wall"
  | "colored" // colored tile, role decided by rules
  | "sign"
  | "exit"
  | "key";

export interface Tile {
  kind: TileKind;
  color?: Color;
  signText?: string;
  // discovered marks
  revealed?: boolean;
}

export type MovementRule =
  | "normal"
  | "reverse" // every 2nd move is reversed
  | "diagonal" // only diagonal moves
  | "limited"; // limited moves count

export type WallRule = "solid" | "deadly" | "passable";

export interface LevelRules {
  // Mapping color -> behavior. behaviors: "safe", "deadly", "exit", "key"
  colorRole: Partial<Record<Color, "safe" | "deadly" | "exit" | "key">>;
  walls: WallRule;
  movement: MovementRule;
  movesLimit?: number;
  signsLie: boolean;
  exitVisible: boolean;
  needKey: boolean;
  exitMovesEvery?: number; // steps
}

export interface Level {
  seed: number;
  index: number; // level number
  width: number;
  height: number;
  tiles: Tile[]; // length = width*height
  start: { x: number; y: number };
  exit: { x: number; y: number };
  rules: LevelRules;
  hint: string;
}
