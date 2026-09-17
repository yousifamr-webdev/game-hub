"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { socket } from "@/lib/socket";
import type { SocketInstance } from "@/lib/socket";

type SocketContextValue = {
  socket: SocketInstance;
  isConnected: boolean;
  roomCode: string | null;
  joinRoom: (
    roomCode: string,
    user?: { userName?: string; isHost?: boolean },
  ) => void;
  leaveRoom: (roomCode: string) => void;
};

const SocketContext = createContext<SocketContextValue | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(socket.connected);
  const [roomCode, setRoomCode] = useState<string | null>(null);

  useEffect(() => {
    function onConnect() {
      setIsConnected(true);
    }
    function onDisconnect() {
      setIsConnected(false);
    }

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);

    if (!socket.connected) {
      socket.connect();
    }

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
    };
  }, []);

  const joinRoom = useCallback(
    (nextRoomCode: string, user?: { userName?: string; isHost?: boolean }) => {
      setRoomCode(nextRoomCode);
      socket.emit("room:join", {
        roomCode: nextRoomCode,
        userName: user?.userName,
        isHost: user?.isHost,
      });
    },
    [],
  );

  const leaveRoom = useCallback(
    (nextRoomCode: string) => {
      socket.emit("room:leave", { roomCode: nextRoomCode });
      if (roomCode === nextRoomCode) {
        setRoomCode(null);
      }
    },
    [roomCode],
  );

  const value = useMemo<SocketContextValue>(
    () => ({ socket, isConnected, roomCode, joinRoom, leaveRoom }),
    [isConnected, roomCode, joinRoom, leaveRoom],
  );

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
}

export function useSocketContext() {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error("useSocketContext must be used within SocketProvider");
  }
  return context;
}
