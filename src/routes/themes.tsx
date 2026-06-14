import { createFileRoute, Link } from "@tanstack/react-router";
import { THEMES, updateSave, useSave } from "@/lib/rule-breaker/save";

export const Route = createFileRoute("/themes")({
  head: () => ({ meta: [{ title: "Themes — Rule Breaker" }] }),
  component: ThemesPage,
});

function ThemesPage() {
  const save = useSave();
  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          ← Menu
        </Link>
        <h1 className="text-sm font-bold tracking-[0.25em]">THEMES</h1>
        <span className="text-xs text-muted-foreground">◎ {save.coins}</span>
      </header>
      <div className="p-4 grid gap-3">
        {THEMES.map((t) => {
          const owned = save.unlockedThemes.includes(t.id);
          const active = save.theme === t.id;
          return (
            <div
              key={t.id}
              className={`rounded-lg border p-4 flex items-center gap-4 ${
                active ? "border-accent/60 box-glow" : "border-border bg-card"
              }`}
            >
              <div className="flex gap-1">
                {t.preview.map((c, i) => (
                  <span
                    key={i}
                    className="block w-6 h-12 rounded-sm"
                    style={{ background: c }}
                  />
                ))}
              </div>
              <div className="flex-1">
                <div className="text-sm font-bold uppercase tracking-[0.2em]">{t.name}</div>
                <div className="text-[10px] text-muted-foreground">
                  {owned ? (active ? "Active" : "Unlocked") : `${t.price} coins`}
                </div>
              </div>
              <button
                disabled={!owned && save.coins < t.price}
                onClick={() => {
                  if (!owned) {
                    if (save.coins < t.price) return;
                    updateSave((s) => {
                      s.coins -= t.price;
                      s.unlockedThemes.push(t.id);
                      s.theme = t.id;
                    });
                  } else {
                    updateSave((s) => {
                      s.theme = t.id;
                    });
                  }
                }}
                className="text-xs uppercase tracking-[0.2em] py-2 px-3 rounded-md border border-border bg-background hover:bg-muted disabled:opacity-40"
              >
                {active ? "Active" : owned ? "Use" : "Unlock"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
