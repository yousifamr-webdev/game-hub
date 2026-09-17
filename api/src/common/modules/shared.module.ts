import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from 'redis';
import { RedisService } from 'src/common/services/redis.service';
import { MailService } from 'src/common/services/mail.service';
import { OtpService } from 'src/common/services/otp.service';
import { JwtService } from '@nestjs/jwt';
import { TokenService } from 'src/common/services/token.service';
import { SecurityModule } from 'src/modules/security/security.module';
import { SecurityService } from 'src/modules/security/security.service';
import userModel from '../models/user.model';
import { UsernameService } from '../services/username.service';

@Global()
@Module({
  imports: [userModel, SecurityModule],
  providers: [
    RedisService,
    ConfigService,
    JwtService,
    TokenService,
    SecurityService,
    UsernameService,
    MailService,
    OtpService,
    {
      provide: 'Redis_Client',
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => {
        const client = createClient({ url: configService.get('REDIS_URL') });
        client.on('error', (err) => console.error('REDIS ERROR:', err));
        await client.connect();
        return client;
      },
    },
  ],
  exports: [
    RedisService,
    TokenService,
    JwtService,
    UsernameService,
    MailService,
    OtpService,
    SecurityService, 
  ],
})
export class SharedModule {}
