import { createFileRoute, Link } from "@tanstack/react-router";
import { ALL_ACHIEVEMENTS, useSave } from "@/lib/rule-breaker/save";

export const Route = createFileRoute("/achievements")({
  head: () => ({ meta: [{ title: "Achievements — Rule Breaker" }] }),
  component: AchievementsPage,
});

function AchievementsPage() {
  const save = useSave();
  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          ← Menu
        </Link>
        <h1 className="text-sm font-bold tracking-[0.25em]">ACHIEVEMENTS</h1>
        <span className="text-xs text-muted-foreground">
          {save.achievements.length}/{ALL_ACHIEVEMENTS.length}
        </span>
      </header>
      <ul className="p-4 space-y-2">
        {ALL_ACHIEVEMENTS.map((a) => {
          const got = save.achievements.includes(a.id);
          return (
            <li
              key={a.id}
              className={`rounded-md border p-4 flex items-center gap-4 ${
                got ? "border-accent/40 bg-accent/5 box-glow" : "border-border bg-card opacity-70"
              }`}
            >
              <div className="text-2xl">{got ? "★" : "☆"}</div>
              <div className="flex-1">
                <div className="text-sm font-bold uppercase tracking-[0.15em]">{a.name}</div>
                <div className="text-xs text-muted-foreground">{a.desc}</div>
              </div>
              <div className="text-[10px] text-muted-foreground">{got ? "+50 ◎" : "LOCKED"}</div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
