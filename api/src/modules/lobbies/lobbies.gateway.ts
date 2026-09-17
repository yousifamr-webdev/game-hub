import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

interface PlayerSession {
  socketId: string;
  userName: string;
  roomCode: string;
  isHost: boolean;
}

interface RoomRecord {
  code: string;
  hostSocketId: string;
  players: Map<string, PlayerSession>;
  status: 'lobby' | 'in-game';
}

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3001', 'http://127.0.0.1:3001'],
    credentials: true,
  },
})
export class LobbiesGateway implements OnGatewayDisconnect {
  // Fix 1: Definite assignment assertion (!) informs TS that NestJS injects this property at runtime
  @WebSocketServer()
  server!: Server;

  private rooms = new Map<string, RoomRecord>();

  @SubscribeMessage('room:join')
  handleJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: { roomCode: string; userName: string; isHost?: boolean },
  ) {
    const code = data.roomCode.toUpperCase();
    client.join(code);

    let room = this.rooms.get(code);
    if (!room) {
      room = {
        code,
        hostSocketId: client.id,
        players: new Map(),
        status: 'lobby',
      };
      this.rooms.set(code, room);
    }

    const isHost = room.players.size === 0 || room.hostSocketId === client.id;
    if (isHost) room.hostSocketId = client.id;

    room.players.set(client.id, {
      socketId: client.id,
      userName: data.userName || `Player ${room.players.size + 1}`,
      roomCode: code,
      isHost,
    });

    this.broadcastRoomUpdate(code);
  }

  @SubscribeMessage('game:start')
  handleGameStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomCode: string; gameId: string },
  ) {
    const code = data.roomCode.toUpperCase();
    const room = this.rooms.get(code);

    if (!room || room.hostSocketId !== client.id) {
      return client.emit('error', {
        message: 'Only the host can launch games.',
      });
    }

    room.status = 'in-game';
    this.server.to(code).emit('game:launched', {
      gameId: data.gameId,
      roomCode: code,
    });
  }

  handleDisconnect(client: Socket) {
    for (const [code, room] of this.rooms.entries()) {
      if (room.players.has(client.id)) {
        room.players.delete(client.id);

        // Fix 2: Explicitly guard nextHost so TypeScript knows it is defined
        if (room.hostSocketId === client.id && room.players.size > 0) {
          const nextHost = room.players.values().next().value;
          if (nextHost) {
            nextHost.isHost = true;
            room.hostSocketId = nextHost.socketId;
          }
        }

        if (room.players.size === 0) {
          this.rooms.delete(code);
        } else {
          this.broadcastRoomUpdate(code);
        }
        break;
      }
    }
  }

  private broadcastRoomUpdate(roomCode: string) {
    const room = this.rooms.get(roomCode);
    if (!room) return;

    const playerList = Array.from(room.players.values()).map((p) => ({
      id: p.socketId,
      userName: p.userName,
      isHost: p.isHost,
    }));

    this.server.to(roomCode).emit('room:state', {
      roomCode,
      hostId: room.hostSocketId,
      players: playerList,
      status: room.status,
    });
  }
}
