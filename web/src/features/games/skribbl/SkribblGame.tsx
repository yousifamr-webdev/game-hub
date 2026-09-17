"use client";

import { useState } from "react";

interface SkribblGameProps {
  roomCode: string;
}

export default function SkribblGame({ roomCode }: SkribblGameProps) {
  const [guessInput, setGuessInput] = useState("");
  const dummyChat = [
    { sender: "System", text: "Alex is drawing now!", isSystem: true },
    { sender: "Yousif", text: "tree?" },
    { sender: "Sarah", text: "forest" },
    { sender: "System", text: "Sarah guessed the word!", isSystem: true },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* Left Column: Canvas and Drawing Controls */}
      <div className="flex flex-col gap-4">
        {/* Top Info Bar */}
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-400">
              Round:
            </span>
            <span className="font-black text-white">2 / 3</span>
          </div>

          <div className="text-xl font-black tracking-[0.3em] text-amber-400">
            _ _ _ _ _
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800 font-mono text-sm font-bold text-emerald-400">
            45
          </div>
        </div>

        {/* Canvas Area Mockup */}
        <div className="relative flex aspect-video w-full items-center justify-center rounded-2xl border border-white/10 bg-white text-slate-950 shadow-inner">
          <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
            [ HTML5 Canvas Element Renders Here ]
          </p>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/60 p-3">
          <div className="flex gap-2">
            {["bg-black", "bg-red-500", "bg-blue-500", "bg-emerald-500"].map(
              (colorClass, idx) => (
                <button
                  key={idx}
                  className={`h-7 w-7 rounded-full border border-white/20 ${colorClass}`}
                  aria-label="Color option"
                />
              ),
            )}
          </div>
          <button className="rounded-xl border border-white/10 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-700">
            Clear Canvas
          </button>
        </div>
      </div>

      {/* Right Column: Chat & Guess Feed */}
      <div className="flex flex-col rounded-2xl border border-white/10 bg-slate-900/60 p-4">
        <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
            Guesses
          </h3>
          <span className="font-mono text-xs text-slate-500">{roomCode}</span>
        </div>

        <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1 text-sm">
          {dummyChat.map((msg, i) => (
            <div
              key={i}
              className={`rounded-lg px-2.5 py-1.5 ${
                msg.isSystem
                  ? "bg-emerald-500/10 text-xs font-bold text-emerald-300"
                  : "bg-white/5 text-slate-200"
              }`}
            >
              {!msg.isSystem && (
                <span className="mr-1.5 font-bold text-slate-400">
                  {msg.sender}:
                </span>
              )}
              {msg.text}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setGuessInput("");
          }}
          className="mt-4 flex gap-2"
        >
          <input
            value={guessInput}
            onChange={(e) => setGuessInput(e.target.value)}
            placeholder="Type your guess..."
            className="w-full rounded-xl border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-sky-400"
          />
          <button
            type="submit"
            className="rounded-xl bg-sky-400 px-4 text-xs font-black text-slate-950 hover:bg-sky-300"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
