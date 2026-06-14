import { createFileRoute, Link } from "@tanstack/react-router";
import { updateSave, useSave } from "@/lib/rule-breaker/save";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Settings — Rule Breaker" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const save = useSave();
  const set = (key: keyof typeof save.settings, val: any) =>
    updateSave((s) => {
      (s.settings as any)[key] = val;
    });
  return (
    <div className="min-h-[100dvh] bg-background text-foreground">
      <header className="sticky top-0 z-10 bg-background/90 backdrop-blur border-b border-border px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          ← Menu
        </Link>
        <h1 className="text-sm font-bold tracking-[0.25em]">SETTINGS</h1>
        <span />
      </header>
      <div className="p-4 space-y-6">
        <Section title="Audio">
          <Slider
            label="Music"
            value={save.settings.music}
            onChange={(v) => set("music", v)}
          />
          <Slider
            label="Sound FX"
            value={save.settings.sfx}
            onChange={(v) => set("sfx", v)}
          />
        </Section>
        <Section title="Gameplay">
          <Toggle
            label="Vibration"
            value={save.settings.vibration}
            onChange={(v) => set("vibration", v)}
          />
          <Toggle
            label="Show Hints"
            value={save.settings.hints}
            onChange={(v) => set("hints", v)}
          />
        </Section>
        <Section title="Accessibility">
          <Toggle
            label="Colorblind symbols"
            value={save.settings.colorblind}
            onChange={(v) => set("colorblind", v)}
          />
          <Toggle
            label="High contrast"
            value={save.settings.highContrast}
            onChange={(v) => set("highContrast", v)}
          />
        </Section>
        <Section title="Language">
          <div className="grid grid-cols-3 gap-2">
            {(["en", "hi", "te"] as const).map((l) => (
              <button
                key={l}
                onClick={() => set("language", l)}
                className={`py-2 rounded-md text-xs uppercase tracking-[0.2em] border ${
                  save.settings.language === l
                    ? "border-accent bg-accent/10"
                    : "border-border bg-card"
                }`}
              >
                {l === "en" ? "English" : l === "hi" ? "हिंदी" : "తెలుగు"}
              </button>
            ))}
          </div>
        </Section>
        <Section title="Data">
          <button
            onClick={() => {
              if (confirm("Reset all progress? This cannot be undone.")) {
                localStorage.removeItem("rule-breaker:v1");
                location.reload();
              }
            }}
            className="w-full py-3 rounded-md border border-destructive/40 text-destructive text-xs uppercase tracking-[0.2em]"
          >
            Reset Progress
          </button>
        </Section>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground mb-2">
        {title}
      </h2>
      <div className="rounded-lg border border-border bg-card p-4 space-y-3">{children}</div>
    </div>
  );
}

function Slider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3">
      <span className="text-xs uppercase tracking-[0.2em]">{label}</span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.05}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="accent-accent w-40"
      />
    </label>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!value)}
      className="w-full flex items-center justify-between text-xs uppercase tracking-[0.2em]"
    >
      <span>{label}</span>
      <span
        className={`w-10 h-5 rounded-full relative transition-colors ${
          value ? "bg-accent" : "bg-muted"
        }`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-background transition-all ${
            value ? "left-5" : "left-0.5"
          }`}
        />
      </span>
    </button>
  );
}
