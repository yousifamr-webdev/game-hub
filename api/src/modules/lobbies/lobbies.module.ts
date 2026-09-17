import { Module } from '@nestjs/common';
import { LobbiesGateway } from './lobbies.gateway';

@Module({
  providers: [LobbiesGateway],
  exports: [LobbiesGateway],
})
export class LobbiesModule {}
