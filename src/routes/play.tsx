import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { GameBoard } from "@/components/GameBoard";

const searchSchema = z.object({
  level: z.coerce.number().int().min(1).max(99999).catch(1),
  mode: z.enum(["campaign", "endless", "daily"]).catch("campaign"),
  seed: z.coerce.number().optional(),
});

export const Route = createFileRoute("/play")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Play — Rule Breaker" },
      { name: "description", content: "Discover the hidden rules and escape." },
    ],
  }),
  component: PlayPage,
});

function PlayPage() {
  const { level, mode, seed } = Route.useSearch();
  const navigate = useNavigate();
  return (
    <GameBoard
      key={`${mode}-${level}-${seed ?? "x"}`}
      levelIndex={level}
      mode={mode}
      customSeed={seed}
      onNext={() =>
        navigate({ to: "/play", search: { level: level + 1, mode } })
      }
    />
  );
}
