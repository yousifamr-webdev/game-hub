import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { RedisService } from './redis.service';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { JwtPayload } from 'jsonwebtoken';
import { InjectModel } from '@nestjs/mongoose';
import { User } from 'src/common/models/user.model';
import { Model } from 'mongoose';
import { RoleEnum } from '../enums/user.enums';
import { TokenEnum } from '../enums/token.enums';

@Injectable()
export class TokenService {
  public static readonly ACCESS_TOKEN_EXPIRY = 15 * 60; // 15 mins
  public static readonly REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7 days
  public static readonly EMAIL_VERIFICATION_EXPIRY = 24 * 60 * 60;
  private USER_ACCESS_SECRET: string;
  private USER_REFRESH_SECRET: string;
  private ADMIN_ACCESS_SECRET: string;
  private ADMIN_REFRESH_SECRET: string;

  constructor(
    @InjectModel(User.name) private readonly _userModel: Model<User>,
    private _redisService: RedisService,
    private _configService: ConfigService,
    private _jwtService: JwtService,
  ) {
    this.USER_ACCESS_SECRET = _configService.getOrThrow<string>(
      'authConfig.jwt.user.accessSecret',
    );
    this.USER_REFRESH_SECRET = _configService.getOrThrow<string>(
      'authConfig.jwt.user.refreshSecret',
    );
    this.ADMIN_ACCESS_SECRET = _configService.getOrThrow<string>(
      'authConfig.jwt.admin.accessSecret',
    );
    this.ADMIN_REFRESH_SECRET = _configService.getOrThrow<string>(
      'authConfig.jwt.admin.refreshSecret',
    );
  }

  getSignature = (role = RoleEnum.User) => {
    switch (role) {
      case RoleEnum.Admin:
        return {
          accessSignature: this.ADMIN_ACCESS_SECRET,
          refreshSignature: this.ADMIN_REFRESH_SECRET,
        };
      case RoleEnum.User:
      default:
        return {
          accessSignature: this.USER_ACCESS_SECRET,
          refreshSignature: this.USER_REFRESH_SECRET,
        };
    }
  };

  generateToken = ({
    payload = {},
    signature,
    options = {},
  }: {
    payload?: object;
    signature: string;
    options?: JwtSignOptions;
  }) => {
    return this._jwtService.sign(payload, { secret: signature, ...options });
  };

  verifyToken = ({
    token,
    signature,
  }: {
    token: string;
    signature: string;
  }) => {
    return this._jwtService.verify(token, { secret: signature });
  };

  decodeToken = (token: string) => {
    return this._jwtService.decode(token);
  };

  generateAccessAndRefreshTokens = ({
    role,
    sub,
  }: {
    role: RoleEnum;
    sub: string;
  }) => {
    const { accessSignature, refreshSignature } = this.getSignature(role);
    const tokenId = randomUUID();

    const access_token = this.generateToken({
      signature: accessSignature,
      options: {
        subject: sub.toString(),
        audience: [role.toString(), TokenEnum.Access.toString()],
        expiresIn: TokenService.ACCESS_TOKEN_EXPIRY,
        jwtid: tokenId,
      },
    });

    const refresh_token = this.generateToken({
      signature: refreshSignature,
      options: {
        subject: sub.toString(),
        audience: [role.toString(), TokenEnum.Refresh.toString()],
        expiresIn: TokenService.REFRESH_TOKEN_EXPIRY, // 7 days
        jwtid: tokenId,
      },
    });

    return { access_token, refresh_token };
  };

  generateEmailVerificationToken = ({
    sub,
    role = RoleEnum.User,
  }: {
    sub: string;
    role?: RoleEnum;
  }) => {
    const { accessSignature } = this.getSignature(role);

    return this.generateToken({
      signature: accessSignature,
      options: {
        subject: sub.toString(),
        audience: [role.toString(), TokenEnum.EmailVerification.toString()],
        expiresIn: TokenService.EMAIL_VERIFICATION_EXPIRY,
      },
    });
  };

  verifyEmailVerificationToken = (token: string) => {
    const decodedToken = this.decodeToken(token) as JwtPayload;
    if (!decodedToken || !decodedToken.aud) {
      throw new UnauthorizedException('Invalid verification token.');
    }

    const [userRole, tokenType] = decodedToken.aud as string[];
    if (Number(tokenType) !== TokenEnum.EmailVerification) {
      throw new BadRequestException('Invalid token type.');
    }

    const { accessSignature } = this.getSignature(Number(userRole) as RoleEnum);

    try {
      return this.verifyToken({
        token,
        signature: accessSignature,
      }) as JwtPayload;
    } catch {
      throw new UnauthorizedException(
        'Verification link has expired or is invalid.',
      );
    }
  };

  async checkToken(token: string, expectedTokenType = TokenEnum.Access) {
    const decodedToken = this.decodeToken(token) as JwtPayload;
    if (!decodedToken || !decodedToken.aud) {
      throw new UnauthorizedException('Invalid Token.');
    }

    const [userRole, tokenType] = decodedToken.aud;
    if ((Number(tokenType) as TokenEnum) !== expectedTokenType) {
      throw new BadRequestException('Invalid token type.');
    }

    const { accessSignature, refreshSignature } = this.getSignature(
      Number(userRole) as RoleEnum,
    );

    const verifiedToken = this.verifyToken({
      token,
      signature:
        expectedTokenType === TokenEnum.Access
          ? accessSignature
          : refreshSignature,
    }) as JwtPayload;

    if (
      await this._redisService.get(
        this._redisService.blackListTokenKey({
          userId: verifiedToken.sub as string,
          tokenId: verifiedToken.jti as string,
        }),
      )
    ) {
      throw new UnauthorizedException('Token is revoked. Please login again.');
    }

    const user = await this._userModel.findById(verifiedToken.sub);
    if (!user) {
      throw new UnauthorizedException('User not found.');
    }

    if (
      user.changeCreditTime &&
      new Date(verifiedToken.iat! * 1000) < user.changeCreditTime
    ) {
      throw new UnauthorizedException(
        'Security settings changed. Please login again.',
      );
    }

    return { user, verifiedToken };
  }

  async blacklistToken(userId: string, tokenId: string, ttlInSeconds: number) {
    if (ttlInSeconds <= 0) return;
    await this._redisService.set({
      key: this._redisService.blackListTokenKey({ userId, tokenId }),
      value: 1,
      exValue: ttlInSeconds,
    });
  }
}
