import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/credits")({
  head: () => ({ meta: [{ title: "Credits — Rule Breaker" }] }),
  component: CreditsPage,
});

function CreditsPage() {
  return (
    <div className="relative h-[100dvh] overflow-hidden bg-background text-foreground grid-bg">
      <header className="absolute top-0 left-0 right-0 z-10 px-4 py-3 flex items-center justify-between bg-background/80 backdrop-blur border-b border-border">
        <Link to="/" className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          ← Menu
        </Link>
        <h1 className="text-sm font-bold tracking-[0.25em]">CREDITS</h1>
        <span />
      </header>
      <div className="absolute inset-0 flex justify-center pt-16 overflow-hidden">
        <div className="animate-credits text-center space-y-8 px-6">
          <h2 className="text-4xl font-black tracking-[0.18em] text-glow">RULE BREAKER</h2>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Created entirely by
          </p>
          <p className="text-2xl font-bold">A 16-Year-Old Boy</p>
          <p className="text-sm text-accent">Solo Developer</p>
          <p className="text-xs text-muted-foreground max-w-xs mx-auto">
            Designed, developed, tested, and published by one person.
          </p>
          <div className="h-px w-24 bg-border mx-auto" />
          <p className="text-sm italic max-w-xs mx-auto">
            "Thank you for playing and supporting independent game development."
          </p>
          <div className="h-px w-24 bg-border mx-auto" />
          <h3 className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Special Thanks
          </h3>
          <ul className="space-y-2 text-sm">
            <li>Players</li>
            <li>Family</li>
            <li>Friends</li>
            <li>Puzzle Game Community</li>
          </ul>
          <div className="h-px w-24 bg-border mx-auto" />
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
            Made with curiosity.
          </p>
          <div className="h-40" />
        </div>
      </div>
    </div>
  );
}
