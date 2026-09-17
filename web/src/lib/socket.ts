import { io, Socket } from "socket.io-client";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";

export const socket: Socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
  transports: ["websocket", "polling"],
});

export function createSocket(roomCode?: string): Socket {
  return io(SOCKET_URL, {
    transports: ["websocket", "polling"],
    autoConnect: false,
    query: roomCode ? { roomCode } : undefined,
  });
}

export type SocketInstance = Socket;
