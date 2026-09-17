"use client";

import { useState } from "react";

interface CodenamesGameProps {
  roomCode: string;
}

export default function CodenamesGame({ roomCode }: CodenamesGameProps) {
  const [activeTurn] = useState<"red" | "blue">("red");

  // 5x5 grid dummy cards for layout testing
  const dummyCards = [
    { word: "APPLE", revealed: false, team: "red" },
    { word: "ORBIT", revealed: true, team: "blue" },
    { word: "SHADOW", revealed: false, team: "neutral" },
    { word: "OCTOPUS", revealed: false, team: "assassin" },
    { word: "BERLIN", revealed: false, team: "red" },
    { word: "RIVER", revealed: true, team: "red" },
    { word: "PIRATE", revealed: false, team: "blue" },
    { word: "EAGLE", revealed: false, team: "neutral" },
    { word: "ENGINE", revealed: false, team: "red" },
    { word: "CROWN", revealed: false, team: "blue" },
    { word: "DESERT", revealed: false, team: "neutral" },
    { word: "NIGHT", revealed: false, team: "red" },
    { word: "DIAMOND", revealed: true, team: "neutral" },
    { word: "SUBMARINE", revealed: false, team: "blue" },
    { word: "FOREST", revealed: false, team: "red" },
    { word: "ROBOT", revealed: false, team: "blue" },
    { word: "MATCH", revealed: false, team: "neutral" },
    { word: "TORCH", revealed: false, team: "red" },
    { word: "PIANO", revealed: false, team: "neutral" },
    { word: "COMET", revealed: false, team: "blue" },
    { word: "TRAIN", revealed: false, team: "neutral" },
    { word: "POISON", revealed: false, team: "assassin" },
    { word: "GARDEN", revealed: false, team: "blue" },
    { word: "DRAGON", revealed: false, team: "red" },
    { word: "HOTEL", revealed: false, team: "neutral" },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Game status header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-rose-500/20 px-3 py-1 text-sm font-black text-rose-400">
            Red: 8 left
          </div>
          <div className="rounded-xl bg-sky-500/20 px-3 py-1 text-sm font-black text-sky-400">
            Blue: 7 left
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-slate-400">
            Current Turn:
          </span>
          <span
            className={`font-black uppercase ${
              activeTurn === "red" ? "text-rose-400" : "text-sky-400"
            }`}
          >
            {activeTurn} Team
          </span>
        </div>

        <button className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold transition hover:bg-slate-700">
          End Turn
        </button>
      </div>

      {/* 5x5 Card Board */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
        {dummyCards.map((card, index) => (
          <button
            key={index}
            disabled={card.revealed}
            className={`flex min-h-20 items-center justify-center rounded-2xl border p-2 text-center text-sm font-black tracking-wider transition ${
              card.revealed
                ? "border-transparent bg-slate-800/50 text-slate-500 line-through"
                : "border-white/10 bg-slate-900 text-white hover:border-sky-400 hover:bg-slate-800"
            }`}
          >
            {card.word}
          </button>
        ))}
      </div>

      {/* Clue Bar / Spymaster Panel placeholder */}
      <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-4 text-center">
        <p className="text-sm font-medium text-slate-400">
          Clue: <span className="font-bold text-white">OCEAN (3)</span> — Room:{" "}
          <span className="font-mono text-xs text-sky-400">{roomCode}</span>
        </p>
      </div>
    </div>
  );
}
