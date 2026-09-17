"use client";

import { SocketProvider } from "@/features/socket/socket-provider";

export default function RoomLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SocketProvider>{children}</SocketProvider>;
}
