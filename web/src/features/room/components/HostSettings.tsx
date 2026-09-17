"use client";

export function HostSettings({ roomCode }: { roomCode: string }) {
  return (
    <section className="rounded-2xl border border-slate-200 p-4">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
            Room
          </div>
          <div className="text-2xl font-black tracking-widest text-slate-950">
            {roomCode}
          </div>
        </div>
        <button className="min-h-12 rounded-xl bg-emerald-600 px-5 font-semibold text-white shadow-sm transition hover:bg-emerald-500">
          Start Game
        </button>
      </div>
    </section>
  );
}
