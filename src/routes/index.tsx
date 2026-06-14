import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useSave } from "@/lib/rule-breaker/save";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Rule Breaker — Every Level Has Different Rules" },
      {
        name: "description",
        content:
          "A mysterious puzzle game where the rules change every level. Discover them through observation, experimentation, and logic.",
      },
      { property: "og:title", content: "Rule Breaker" },
      {
        property: "og:description",
        content: "Every level has different rules. Discover them. Break them. Escape.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  const [phase, setPhase] = useState<"splash" | "menu">("splash");
  useEffect(() => {
    const t = setTimeout(() => setPhase("menu"), 2400);
    return () => clearTimeout(t);
  }, []);
  return phase === "splash" ? <Splash /> : <Menu />;
}

function Splash() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setProgress((p) => Math.min(100, p + 7)), 90);
    return () => clearInterval(i);
  }, []);
  return (
    <div className="relative h-[100dvh] w-full grid-bg overflow-hidden bg-background text-foreground flex flex-col items-center justify-center scanlines">
      <h1 className="relative text-4xl sm:text-5xl font-black tracking-[0.18em] text-glow">
        <span className="animate-glitch absolute inset-0 text-accent/60" aria-hidden>
          RULE BREAKER
        </span>
        RULE BREAKER
      </h1>
      <p className="mt-3 text-xs uppercase tracking-[0.3em] text-muted-foreground">
        Every Level Has Different Rules
      </p>
      <div className="mt-10 w-56 h-1 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full bg-accent transition-[width]"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="mt-2 text-[10px] tracking-[0.3em] text-muted-foreground">
        {progress < 100 ? "LOADING" : "READY"}
      </div>
    </div>
  );
}

function Menu() {
  const save = useSave();
  const items: { to: string; search?: any; label: string; accent?: boolean }[] = [
    { to: "/play", search: { level: save.highestLevel, mode: "campaign" }, label: "Start Game", accent: true },
    { to: "/play", search: { level: 1, mode: "endless" }, label: "Endless Mode" },
    { to: "/levels", label: "Levels" },
    { to: "/daily", label: "Daily Challenge" },
    { to: "/themes", label: "Themes" },
    { to: "/achievements", label: "Achievements" },
    { to: "/settings", label: "Settings" },
    { to: "/credits", label: "Credits" },
  ];
  return (
    <div className="relative h-[100dvh] w-full grid-bg overflow-hidden bg-background text-foreground flex flex-col">
      <header className="pt-10 pb-6 text-center">
        <h1 className="text-3xl font-black tracking-[0.18em] text-glow">RULE BREAKER</h1>
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mt-1">
          Observe · Test · Adapt
        </p>
      </header>

      <div className="px-6 grid grid-cols-3 gap-2 text-center text-xs">
        <Stat label="Highest" value={save.highestLevel} />
        <Stat label="Solved" value={save.totalSolved} />
        <Stat label="Coins" value={save.coins} />
      </div>

      <nav className="flex-1 px-6 mt-6 flex flex-col gap-2 overflow-auto pb-8">
        {items.map((it) => (
          <Link
            key={it.label}
            to={it.to}
            search={it.search as any}
            className={`group flex items-center justify-between rounded-md border px-4 py-4 transition-all ${
              it.accent
                ? "border-accent/60 bg-accent/10 text-foreground box-glow"
                : "border-border bg-card hover:bg-muted"
            }`}
          >
            <span className="text-sm uppercase tracking-[0.2em] font-bold">
              {it.label}
            </span>
            <span className="text-accent group-hover:translate-x-1 transition-transform">→</span>
          </Link>
        ))}
      </nav>

      <footer className="pb-4 text-center text-[10px] tracking-[0.3em] text-muted-foreground/60">
        THEME · {save.theme.toUpperCase()}
      </footer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-md border border-border bg-card/60 py-2">
      <div className="text-[9px] uppercase tracking-[0.25em] text-muted-foreground">{label}</div>
      <div className="text-lg font-bold tabular-nums">{value}</div>
    </div>
  );
}
