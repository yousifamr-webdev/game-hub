"use client";

import { use, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { GAME_CATALOG, type GameDefinition } from "@/features/games/registry";
import { Button } from "@/components/ui/Button";
import { socket } from "@/lib/socket";
import type { RoomPlayer, RoomState } from "@/features/room/types/room.types";

export default function RoomLobbyPage({
  params,
}: {
  params: Promise<{ roomCode: string }>;
}) {
  const resolvedParams = use(params);
  const roomCode = resolvedParams.roomCode.toUpperCase();
  const searchParams = useSearchParams();
  const router = useRouter();

  const isHostQuery = searchParams.get("host") === "true";
  const [copied, setCopied] = useState(false);
  const [expandedGame, setExpandedGame] = useState<string | null>(null);
  const [players, setPlayers] = useState<RoomPlayer[]>([]);
  const [isHost, setIsHost] = useState(isHostQuery);

  useEffect(() => {
    if (!socket.connected) socket.connect();

    // Register into room
    socket.emit("room:join", {
      roomCode,
      userName: `Player_${Math.floor(1000 + Math.random() * 9000)}`,
      isHost: isHostQuery,
    });

    socket.on("room:state", (state: RoomState) => {
      setPlayers(state.players);
      const myPlayer = state.players.find((p) => p.id === socket.id);
      if (myPlayer) setIsHost(myPlayer.isHost);
    });

    socket.on("game:launched", (data: { gameId: string; roomCode: string }) => {
      const selected = GAME_CATALOG.find((g) => g.id === data.gameId);
      if (selected) {
        router.push(selected.route.replace("[roomCode]", data.roomCode));
      }
    });

    return () => {
      socket.off("room:state");
      socket.off("game:launched");
    };
  }, [roomCode, isHostQuery, router]);

  const toggleExpand = (id: string) => {
    setExpandedGame((prev) => (prev === id ? null : id));
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleStartGame = (game: GameDefinition) => {
    if (!isHost) return;
    socket.emit("game:start", { roomCode, gameId: game.id });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Top Banner: Room Code & Quick Invite */}
      <div className="mb-8 flex flex-col items-center justify-between gap-4 rounded-3xl border-4 border-black bg-white p-6 shadow-[6px_6px_0px_0px_#000] sm:flex-row">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-500">
            Room Code
          </span>
          <div className="flex items-center gap-3">
            <span className="text-4xl font-black tracking-widest text-slate-950">
              {roomCode}
            </span>
            <button
              onClick={handleCopyCode}
              className="rounded-xl border-2 border-black bg-amber-300 px-3 py-1.5 text-xs font-black uppercase tracking-wider shadow-[2px_2px_0px_0px_#000] transition active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              {copied ? "Copied! ✓" : "Copy Code"}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-xl border-2 border-black bg-emerald-400 px-3 py-1 text-xs font-black uppercase text-slate-950 shadow-[2px_2px_0px_0px_#000]">
            {players.length} Player{players.length === 1 ? "" : "s"} Connected
          </div>
          {isHost && (
            <div className="rounded-xl border-2 border-black bg-rose-400 px-3 py-1 text-xs font-black uppercase text-white shadow-[2px_2px_0px_0px_#000]">
              You are Host
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Player Roster */}
        <div className="rounded-3xl border-4 border-black bg-amber-100 p-6 shadow-[6px_6px_0px_0px_#000]">
          <h3 className="mb-4 text-sm font-black uppercase tracking-wider text-slate-900">
            Party Roster ({players.length})
          </h3>
          <div className="space-y-2.5">
            {players.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border-2 border-black bg-white px-3 py-2 text-xs font-black text-slate-950 shadow-[2px_2px_0px_0px_#000]"
              >
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-950 text-[10px] text-white">
                    {p.userName.charAt(0).toUpperCase()}
                  </span>
                  <span>{p.userName}</span>
                </div>
                {p.isHost && (
                  <span className="rounded-md border border-black bg-yellow-300 px-1.5 py-0.5 text-[9px] font-black uppercase">
                    Host
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Game Catalog Accordion */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black uppercase tracking-wider text-slate-900">
              Select Game Mode
            </h3>
            {!isHost && (
              <span className="text-xs font-black text-slate-500">
                Waiting for host to launch...
              </span>
            )}
          </div>

          <div className="space-y-3">
            {GAME_CATALOG.map((game) => {
              const isExpanded = expandedGame === game.id;

              return (
                <div
                  key={game.id}
                  className="rounded-2xl border-3 border-black bg-white transition shadow-[4px_4px_0px_0px_#000]"
                >
                  {/* Accordion Header Row */}
                  <div
                    onClick={() => toggleExpand(game.id)}
                    className="flex cursor-pointer items-center justify-between p-4"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-black bg-slate-100 text-2xl shadow-[2px_2px_0px_0px_#000]">
                        {game.icon}
                      </span>
                      <div>
                        <h4 className="text-base font-black text-slate-950">
                          {game.title}
                        </h4>
                        <p className="text-xs font-bold text-slate-600">
                          {game.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="hidden rounded-lg border-2 border-black bg-slate-100 px-2 py-0.5 text-[10px] font-black sm:inline-block">
                        {game.minPlayers}-{game.maxPlayers} Players
                      </span>
                      <button
                        type="button"
                        aria-label="Toggle game info"
                        className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-black bg-amber-300 font-black transition-transform duration-150 shadow-[2px_2px_0px_0px_#000]"
                      >
                        <span
                          className={`inline-block transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                        >
                          ▼
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Expandable Panel */}
                  {isExpanded && (
                    <div className="border-t-2 border-dashed border-slate-300 bg-slate-50 p-4">
                      <p className="text-xs font-bold leading-relaxed text-slate-700">
                        {game.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between pt-2">
                        <span className="text-[11px] font-bold text-slate-500">
                          Rec. players: {game.minPlayers}+
                        </span>

                        {isHost ? (
                          <Button
                            onClick={() => handleStartGame(game)}
                            variant="emerald"
                            className="border-2 border-black px-5 py-2 text-xs font-black uppercase tracking-wider text-slate-950 shadow-[3px_3px_0px_0px_#000]"
                          >
                            Launch {game.title}
                          </Button>
                        ) : (
                          <button
                            disabled
                            className="cursor-not-allowed rounded-xl border-2 border-black bg-slate-200 px-4 py-2 text-xs font-black uppercase text-slate-500 shadow-[2px_2px_0px_0px_#000] opacity-80"
                          >
                            Host Must Launch
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
