"use client";

import { useEffect, useState, useCallback } from "react";
import { useSocketContext } from "@/features/socket/socket-provider";
import type { RoomState, RoomMember } from "@/features/room/types/room.types";

export function useRoomSync(
  roomCode: string,
  initialUser: { userName: string },
) {
  const { socket, isConnected, joinRoom } = useSocketContext();
  const [roomState, setRoomState] = useState<RoomState>({
    roomCode,
    stage: "lobby",
    members: [],
  });

  // Join room on mount
  useEffect(() => {
    if (!roomCode) return;
    joinRoom(roomCode, initialUser);
  }, [roomCode, joinRoom, initialUser.userName]);

  // Listen for server-authoritative state syncs
  useEffect(() => {
    if (!socket) return;

    const handleRoomSync = (nextState: RoomState) => {
      setRoomState(nextState);
    };

    const handlePlayerJoined = (newMember: RoomMember) => {
      setRoomState((prev) => ({
        ...prev,
        members: [
          ...prev.members.filter((m) => m.id !== newMember.id),
          newMember,
        ],
      }));
    };

    const handlePlayerLeft = (memberId: string) => {
      setRoomState((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== memberId),
      }));
    };

    socket.on("room:sync", handleRoomSync);
    socket.on("room:player-joined", handlePlayerJoined);
    socket.on("room:player-left", handlePlayerLeft);

    return () => {
      socket.off("room:sync", handleRoomSync);
      socket.off("room:player-joined", handlePlayerJoined);
      socket.off("room:player-left", handlePlayerLeft);
    };
  }, [socket]);

  // Client intents (emitted to server, not stored locally)
  const startGame = useCallback(() => {
    socket?.emit("room:start-game", { roomCode });
  }, [socket, roomCode]);

  return {
    isConnected,
    roomState,
    members: roomState.members,
    stage: roomState.stage,
    startGame,
  };
}
