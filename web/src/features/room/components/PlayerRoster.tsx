"use client";

import type { RoomMember } from "@/features/room/types/room.types";

export function PlayerRoster({ members }: { members: RoomMember[] }) {
  return (
    <section className="rounded-2xl border border-slate-200 p-4">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700">
          Players
        </h3>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
          {members.length}
        </span>
      </div>
      <ul className="space-y-2">
        {members.length === 0 && (
          <li className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
            Waiting for players...
          </li>
        )}
        {members.map((member) => (
          <li
            key={member.id}
            className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3"
          >
            <span className="font-medium text-slate-800">
              {member.userName}
            </span>
            {member.isHost && (
              <span className="text-xs font-bold uppercase text-emerald-700">
                Host
              </span>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
