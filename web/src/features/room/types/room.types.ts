export interface RoomPlayer {
  id: string;
  userName: string;
  isHost: boolean;
  avatar?: string;
}

export interface RoomState {
  roomCode: string;
  hostId: string;
  players: RoomPlayer[];
  selectedGameId?: string;
  status: "lobby" | "in-game";
}
