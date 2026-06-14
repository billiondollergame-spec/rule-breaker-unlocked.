import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { generateLevel } from "@/lib/rule-breaker/generator";
import { initState, tryMove, type GameState } from "@/lib/rule-breaker/engine";
import type { Level, Tile } from "@/lib/rule-breaker/types";
import { recordEndless, recordLevelComplete, useSave } from "@/lib/rule-breaker/save";

interface Props {
  levelIndex: number;
  mode: "campaign" | "endless" | "daily";
  customSeed?: number;
  onNext?: () => void;
}

const COLOR_CLASS: Record<string, string> = {
  red: "bg-tile-red",
  blue: "bg-tile-blue",
  green: "bg-tile-green",
  yellow: "bg-tile-yellow",
};

const COLOR_SYMBOL: Record<string, string> = {
  red: "■",
  blue: "▲",
  green: "●",
  yellow: "◆",
};

export function GameBoard({ levelIndex, mode, customSeed, onNext }: Props) {
  const save = useSave();
  const navigate = useNavigate();
  const level: Level = useMemo(
    () => generateLevel(levelIndex, customSeed),
    [levelIndex, customSeed],
  );
  const [state, setState] = useState<GameState>(() => initState(level));
  const [showHint, setShowHint] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Reset when level changes
  useEffect(() => {
    setState(initState(level));
    setShowHint(false);
  }, [level]);

  // Win/lose side effects
  useEffect(() => {
    if (state.won) {
      const t = setTimeout(() => {
        if (mode === "campaign") recordLevelComplete(levelIndex, state.moves);
        if (mode === "endless") recordEndless(levelIndex);
        if (save.settings.vibration && "vibrate" in navigator) navigator.vibrate(40);
      }, 50);
      return () => clearTimeout(t);
    }
    if (!state.alive) {
      if (save.settings.vibration && "vibrate" in navigator) navigator.vibrate([20, 40, 20]);
    }
  }, [state.won, state.alive, levelIndex, mode, state.moves, save.settings.vibration]);

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const map: Record<string, [number, number]> = {
        ArrowUp: [0, -1],
        ArrowDown: [0, 1],
        ArrowLeft: [-1, 0],
        ArrowRight: [1, 0],
        w: [0, -1],
        s: [0, 1],
        a: [-1, 0],
        d: [1, 0],
      };
      const m = map[e.key];
      if (m) {
        e.preventDefault();
        setState((s) => tryMove(s, m[0], m[1]));
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    const adx = Math.abs(dx);
    const ady = Math.abs(dy);
    if (Math.max(adx, ady) < 20) return;
    if (adx > ady) setState((s) => tryMove(s, dx > 0 ? 1 : -1, 0));
    else setState((s) => tryMove(s, 0, dy > 0 ? 1 : -1));
    touchStart.current = null;
  }

  const reset = () => setState(initState(level));

  const continueNext = () => {
    if (onNext) return onNext();
    navigate({ to: "/play", search: { level: levelIndex + 1, mode } });
  };

  return (
    <div className="flex h-[100dvh] flex-col bg-background text-foreground">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border/60">
        <Link
          to="/"
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground"
        >
          ← Menu
        </Link>
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            {mode === "endless" ? "Endless" : mode === "daily" ? "Daily" : "Level"}
          </div>
          <div className="text-lg font-bold text-glow">
            {String(levelIndex).padStart(3, "0")}
          </div>
        </div>
        <div className="text-right text-xs text-muted-foreground tabular-nums">
          <div>Moves</div>
          <div className="text-foreground font-bold">
            {state.moves}
            {level.rules.movesLimit ? `/${level.rules.movesLimit}` : ""}
          </div>
        </div>
      </div>

      {/* Board */}
      <div
        className="relative flex-1 flex items-center justify-center p-3 select-none"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="grid gap-[2px] rounded-lg p-2 bg-muted/40 box-glow"
          style={{
            gridTemplateColumns: `repeat(${level.width}, 1fr)`,
            width: `min(92vw, ${level.width * 48}px)`,
          }}
        >
          {level.tiles.map((tile, i) => {
            const x = i % level.width;
            const y = Math.floor(i / level.width);
            const isPlayer = x === state.playerX && y === state.playerY;
            return (
              <TileCell
                key={i}
                tile={tile}
                isPlayer={isPlayer}
                colorblind={save.settings.colorblind}
              />
            );
          })}
        </div>

        {/* Last message */}
        {state.message && state.alive && !state.won && (
          <div className="absolute bottom-24 left-1/2 -translate-x-1/2 text-xs text-muted-foreground animate-float-up">
            {state.message}
          </div>
        )}
      </div>

      {/* Discoveries */}
      <div className="px-4 py-2 min-h-[60px] border-t border-border/60">
        <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mb-1">
          Discovered
        </div>
        <div className="flex flex-wrap gap-1">
          {state.discovered.length === 0 ? (
            <span className="text-xs text-muted-foreground/60 italic">
              No rules discovered yet…
            </span>
          ) : (
            state.discovered.map((d, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/30 animate-float-up"
              >
                {d}
              </span>
            ))
          )}
        </div>
      </div>

      {/* D-pad / actions */}
      <div className="px-4 pb-5 pt-3 border-t border-border/60 grid grid-cols-3 gap-2">
        <button
          onClick={reset}
          className="text-xs uppercase tracking-widest py-3 rounded-md border border-border bg-card hover:bg-muted"
        >
          ↻ Restart
        </button>
        <DPad onMove={(dx, dy) => setState((s) => tryMove(s, dx, dy))} />
        <button
          onClick={() => setShowHint((h) => !h)}
          disabled={!save.settings.hints}
          className="text-xs uppercase tracking-widest py-3 rounded-md border border-border bg-card hover:bg-muted disabled:opacity-40"
        >
          ? Hint
        </button>
      </div>
      {showHint && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 max-w-[80%] text-center text-sm bg-card border border-accent/40 rounded-md px-4 py-2 box-glow animate-float-up z-20">
          {level.hint}
        </div>
      )}

      {/* Win overlay */}
      {state.won && (
        <Overlay>
          <div className="text-[10px] uppercase tracking-[0.4em] text-accent">Escaped</div>
          <div className="text-4xl font-black text-glow mt-2">Level {levelIndex}</div>
          <div className="text-sm text-muted-foreground mt-1">
            {state.moves} moves · +{10 + Math.max(1, 5 * (state.moves < 20 ? 3 : state.moves < 35 ? 2 : 1))} coins
          </div>
          <div className="mt-6 flex flex-col gap-2 w-full">
            <button
              onClick={continueNext}
              className="w-full py-3 rounded-md bg-accent text-accent-foreground font-bold tracking-widest uppercase text-sm box-glow"
            >
              Next →
            </button>
            <button
              onClick={reset}
              className="w-full py-3 rounded-md border border-border text-xs uppercase tracking-widest"
            >
              Replay
            </button>
            <Link
              to="/"
              className="w-full py-3 rounded-md text-center text-xs uppercase tracking-widest text-muted-foreground"
            >
              Menu
            </Link>
          </div>
        </Overlay>
      )}

      {/* Dead overlay */}
      {!state.alive && (
        <Overlay variant="bad">
          <div className="text-[10px] uppercase tracking-[0.4em] text-destructive animate-glitch">
            Rule Broken
          </div>
          <div className="text-3xl font-black mt-2">You did not survive</div>
          <div className="text-sm text-muted-foreground mt-1">{state.message ?? "Try again."}</div>
          <div className="mt-6 flex flex-col gap-2 w-full">
            <button
              onClick={reset}
              className="w-full py-3 rounded-md bg-foreground text-background font-bold tracking-widest uppercase text-sm"
            >
              ↻ Retry
            </button>
            <Link
              to="/"
              className="w-full py-3 rounded-md text-center text-xs uppercase tracking-widest text-muted-foreground"
            >
              Menu
            </Link>
          </div>
        </Overlay>
      )}
    </div>
  );
}

function TileCell({
  tile,
  isPlayer,
  colorblind,
}: {
  tile: Tile;
  isPlayer: boolean;
  colorblind: boolean;
}) {
  const base = "aspect-square rounded-sm flex items-center justify-center text-[10px] relative";
  let cls = "bg-tile-floor";
  let content: React.ReactNode = null;
  if (tile.kind === "wall") cls = "bg-tile-wall";
  if (tile.kind === "exit") {
    cls = "bg-foreground/10 ring-1 ring-accent";
    content = <span className="text-accent text-glow font-bold">⌂</span>;
  }
  if (tile.kind === "key") {
    cls = "bg-tile-floor";
    content = <span className="text-tile-yellow">⚷</span>;
  }
  if (tile.kind === "sign") {
    cls = "bg-tile-floor border border-border";
    content = <span className="text-muted-foreground">!</span>;
  }
  if (tile.kind === "colored" && tile.color) {
    cls = COLOR_CLASS[tile.color] + " text-background/80";
    if (colorblind) content = <span className="font-bold">{COLOR_SYMBOL[tile.color]}</span>;
  }
  return (
    <div className={`${base} ${cls}`}>
      {content}
      {tile.kind === "sign" && tile.signText && (
        <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[7px] whitespace-nowrap text-muted-foreground uppercase tracking-wider opacity-0 hover:opacity-100">
          {tile.signText}
        </span>
      )}
      {isPlayer && (
        <span className="absolute inset-1 rounded-sm bg-foreground animate-pulse-glow" />
      )}
    </div>
  );
}

function DPad({ onMove }: { onMove: (dx: number, dy: number) => void }) {
  const btn =
    "rounded-md bg-card border border-border active:bg-muted text-foreground text-lg leading-none flex items-center justify-center";
  return (
    <div className="grid grid-cols-3 grid-rows-2 gap-1 h-12">
      <div />
      <button className={btn} onClick={() => onMove(0, -1)} aria-label="up">↑</button>
      <div />
      <button className={btn} onClick={() => onMove(-1, 0)} aria-label="left">←</button>
      <button className={btn} onClick={() => onMove(0, 1)} aria-label="down">↓</button>
      <button className={btn} onClick={() => onMove(1, 0)} aria-label="right">→</button>
    </div>
  );
}

function Overlay({
  children,
  variant = "good",
}: {
  children: React.ReactNode;
  variant?: "good" | "bad";
}) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-background/85 backdrop-blur-sm animate-float-up">
      <div
        className={`relative w-[86%] max-w-sm rounded-xl border ${
          variant === "good" ? "border-accent/40" : "border-destructive/40"
        } bg-card p-6 text-center box-glow`}
      >
        {children}
      </div>
    </div>
  );
}

// Sign tooltip on hover doesn't work great on mobile; show all signs on a tap layer? Keep simple for now.
