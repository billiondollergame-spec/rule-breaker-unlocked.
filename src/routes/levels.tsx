import { createFileRoute, Link } from "@tanstack/react-router";
import { useSave } from "@/lib/rule-breaker/save";

export const Route = createFileRoute("/levels")({
  head: () => ({ meta: [{ title: "Levels — Rule Breaker" }] }),
  component: LevelsPage,
});

function LevelsPage() {
  const save = useSave();
  const unlocked = Math.max(save.highestLevel, 1);
  const total = unlocked + 30; // show ahead
  const list = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          ← Menu
        </Link>
        <h1 className="text-sm font-bold tracking-[0.25em]">LEVELS</h1>
        <span className="text-xs text-muted-foreground">{save.totalSolved} solved</span>
      </header>
      <div className="grid grid-cols-4 gap-2 p-3">
        {list.map((n) => {
          const prog = save.levels[n];
          const locked = n > unlocked;
          return (
            <Link
              key={n}
              to="/play"
              search={{ level: n, mode: "campaign" as const }}
              aria-disabled={locked}
              tabIndex={locked ? -1 : undefined}
              className={`aspect-square rounded-md border flex flex-col items-center justify-center gap-1 ${
                locked
                  ? "border-border/40 bg-card/40 text-muted-foreground/50 pointer-events-none"
                  : prog?.completed
                  ? "border-accent/50 bg-accent/10 box-glow"
                  : "border-border bg-card hover:bg-muted"
              }`}
            >
              <span className="text-lg font-black tabular-nums">{n}</span>
              <span className="text-[10px] text-accent">
                {locked ? "🔒" : prog?.completed ? "★".repeat(prog.stars) : "—"}
              </span>
            </Link>
          );
        })}
      </div>
      <p className="text-center text-[10px] uppercase tracking-[0.25em] text-muted-foreground py-6">
        Levels continue forever.
      </p>
    </div>
  );
}
