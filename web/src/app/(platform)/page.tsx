"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

// 5-character alphanumeric room generator (excluding confusing letters like O/0, I/1)
function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 5; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export default function HomePage() {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");

  const handleHost = () => {
    const code = generateRoomCode();
    // Host generates the code and routes directly into the lobby
    router.push(`/room/${code}?host=true`);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCode.trim().toUpperCase();
    if (cleanCode.length < 4) {
      setError("Please enter a valid 5-character room code.");
      return;
    }
    router.push(`/room/${cleanCode}`);
  };

  return (
    <div className="flex flex-col items-center justify-center px-4 py-12">
      {/* Title Hero */}
      <div className="mb-10 text-center">
        <div className="mb-3 inline-block -rotate-2 rounded-xl border-3 border-black bg-amber-300 px-4 py-1 text-xs font-black uppercase tracking-widest text-black shadow-[3px_3px_0px_0px_#000]">
          Instant Multiplayer
        </div>
        <h1 className="text-5xl font-black uppercase tracking-tight text-slate-950 sm:text-6xl">
          Game<span className="text-sky-500">Hub</span> Arena
        </h1>
        <p className="mt-2 text-sm font-black text-slate-700">
          Pick a party game, send a link to your crew, and play in seconds.
        </p>
      </div>

      {/* Main Dual-Action Card Grid */}
      <div className="grid w-full max-w-2xl grid-cols-1 gap-6 md:grid-cols-2">
        {/* Host Room Card */}
        <div className="flex flex-col justify-between rounded-3xl border-4 border-black bg-yellow-300 p-6 shadow-[6px_6px_0px_0px_#000]">
          <div>
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border-3 border-black bg-white text-2xl shadow-[3px_3px_0px_0px_#000]">
              👑
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-slate-950">
              Host a Game
            </h2>
            <p className="mt-2 text-xs font-bold leading-relaxed text-slate-800">
              Create a fresh room, choose game modes from the catalog, and
              invite your party with a 1-click code.
            </p>
          </div>

          <div className="mt-8">
            <Button
              onClick={handleHost}
              className="w-full border-3 border-black bg-slate-950 py-3 text-sm font-black uppercase tracking-wider text-white shadow-[4px_4px_0px_0px_#000] hover:bg-slate-800"
            >
              Create Room
            </Button>
          </div>
        </div>

        {/* Join Room Card */}
        <div className="flex flex-col justify-between rounded-3xl border-4 border-black bg-sky-300 p-6 shadow-[6px_6px_0px_0px_#000]">
          <div>
            <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border-3 border-black bg-white text-2xl shadow-[3px_3px_0px_0px_#000]">
              🎮
            </div>
            <h2 className="text-2xl font-black uppercase tracking-tight text-slate-950">
              Join Friends
            </h2>
            <p className="mt-2 text-xs font-bold leading-relaxed text-slate-800">
              Have a room code? Enter the 5-character pin below to jump into
              your friend's lobby immediately.
            </p>
          </div>

          <form onSubmit={handleJoin} className="mt-6 space-y-3">
            <Input
              id="roomCode"
              placeholder="e.g. 7KX9W"
              value={joinCode}
              onChange={(e) => {
                setJoinCode(e.target.value.toUpperCase());
                if (error) setError("");
              }}
              maxLength={6}
              error={error}
              className="text-center font-black uppercase tracking-widest text-slate-950 placeholder:normal-case placeholder:font-bold placeholder:tracking-normal"
            />
            <Button
              type="submit"
              variant="emerald"
              className="w-full border-3 border-black py-3 text-sm font-black uppercase tracking-wider text-slate-950 shadow-[4px_4px_0px_0px_#000]"
            >
              Enter Lobby
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
