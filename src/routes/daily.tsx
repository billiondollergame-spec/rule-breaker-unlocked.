import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { GameBoard } from "@/components/GameBoard";
import { dailySeed } from "@/lib/rule-breaker/rng";

export const Route = createFileRoute("/daily")({
  head: () => ({ meta: [{ title: "Daily Challenge — Rule Breaker" }] }),
  component: DailyPage,
});

function DailyPage() {
  const navigate = useNavigate();
  const seed = dailySeed();
  return (
    <GameBoard
      levelIndex={10}
      mode="daily"
      customSeed={seed}
      onNext={() => navigate({ to: "/" })}
    />
  );
}
