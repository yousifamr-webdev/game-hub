"use client";

import { useState } from "react";

export function RoomCodeInput({
  onJoin,
}: {
  onJoin: (roomCode: string) => void;
}) {
  const [roomCode, setRoomCode] = useState("");

  return (
    <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
      <input
        className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-center font-semibold uppercase outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
        maxLength={6}
        value={roomCode}
        placeholder="Room Code"
        aria-label="Room code"
        onChange={(event) => setRoomCode(event.target.value.toUpperCase())}
      />
      <button
        className="min-h-12 rounded-xl bg-slate-950 px-5 font-semibold text-white shadow-sm transition hover:bg-slate-800 active:scale-[0.98]"
        onClick={() => onJoin(roomCode)}
      >
        Join Room
      </button>
    </div>
  );
}
