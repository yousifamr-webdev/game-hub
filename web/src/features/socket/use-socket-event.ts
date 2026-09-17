"use client";

import { useEffect } from "react";
import { useSocketContext } from "./socket-provider";

export function useSocketEvent<T>(
  event: string,
  handler: (payload: T) => void,
) {
  const { socket } = useSocketContext();

  useEffect(() => {
    if (!socket) return;

    const listener = (payload: T) => handler(payload);
    socket.on(event, listener);

    return () => {
      socket.off(event, listener);
    };
  }, [socket, event, handler]);
}
