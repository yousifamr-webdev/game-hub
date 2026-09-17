import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OAuth2Client } from 'google-auth-library';
import { OtpService } from 'src/common/services/otp.service';
import { SecurityService } from '../security/security.service';
import { OTPEnum } from 'src/common/enums/otp.enums';
import { User, UserDocument } from '../../common/models/user.model';
import { ProviderEnum } from 'src/common/enums/user.enums';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { TokenService } from 'src/common/services/token.service';
import { TokenEnum } from 'src/common/enums/token.enums';
import { UsernameService } from 'src/common/services/username.service';
import {
  ForgotPasswordDto,
  LoginDto,
  ResendEmailOtpDto,
  ResendPasswordOtpDto,
  ResetPasswordDto,
  SignupDto,
  VerifyEmailDto,
  VerifyPasswordOtpDto,
} from './dto/auth.dto';
import { MailService } from 'src/common/services/mail.service';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private readonly _userModel: Model<User>,
    private readonly _tokenService: TokenService,
    private readonly _otpService: OtpService,
    private readonly _mailService: MailService,
    private readonly _securityService: SecurityService,
    private readonly _configService: ConfigService,
    private readonly _usernameService: UsernameService,
  ) {}

  private async _verifyGoogleToken(idToken: string) {
    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
      idToken,
      audience: this._configService.getOrThrow<string>('GOOGLE_CLIENT_ID')!,
    });
    return ticket.getPayload();
  }

  public async signup(bodyData: SignupDto, locale: 'en' | 'ar' = 'en') {
    const { confirmPassword: _, ...userData } = bodyData;
    const MAX_RETRIES = 5;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      try {
        const generatedUsername = this._usernameService.generate(locale);

        const user = await this._userModel.create({
          ...userData,
          userName: generatedUsername,
        });

        // 1. Generate 1-click verification link (valid for 24 hours)
        const verifyToken = this._tokenService.generateEmailVerificationToken({
          sub: String(user._id),
          role: user.role,
        });

        const backendBase = (
          this._configService.getOrThrow<string>('serverConfig.baseUrl') ||
          'http://localhost:3000'
        ).replace(/\/+$/, '');
        const verifyUrl = `${backendBase}/auth/confirm-email?token=${verifyToken}`;

        // 2. Dispatch Welcome email with the 1-click verification button
        this._mailService
          .sendWelcomeVerification(user.email, user.userName, verifyUrl)
          .catch((err) =>
            console.error('Failed to send welcome verification email:', err),
          );

        // 3. Mint tokens directly for an immediate authenticated session
        const tokens = this._tokenService.generateAccessAndRefreshTokens({
          role: user.role,
          sub: String(user._id),
        });

        return {
          ...tokens,
          user: {
            _id: user._id,
            userName: user.userName,
            email: user.email,
            role: user.role,
            profilePic: user.profilePic,
            confirmedEmail: user.confirmedEmail,
          },
        };
      } catch (error: any) {
        if (error.code === 11000) {
          if (error.keyPattern?.email || error.message?.includes('email')) {
            throw new ConflictException('Email already exists.');
          }
          if (
            error.keyPattern?.userName ||
            error.message?.includes('userName')
          ) {
            continue;
          }
        }
        throw error;
      }
    }

    throw new InternalServerErrorException(
      'Unable to assign a unique username. Please try again.',
    );
  }
  public async login(bodyData: LoginDto) {
    const { email, password } = bodyData;

    const user = await this._userModel.findOne({ email });
    if (!user) throw new NotFoundException('User not found.');

    await this._otpService.checkLoginBlock(user);

    const isPasswordValid = await this._securityService.compareHash({
      plainText: password,
      cipherText: user.password,
    });

    if (!isPasswordValid) throw new BadRequestException('Invalid password.');

    return this._tokenService.generateAccessAndRefreshTokens({
      role: user.role,
      sub: String(user._id),
    });
  }

  public async refreshToken(refreshToken: string) {
    if (!refreshToken) {
      throw new BadRequestException('Refresh token is required.');
    }

    const { user, verifiedToken } = await this._tokenService.checkToken(
      refreshToken,
      TokenEnum.Refresh,
    );

    // Blacklist the old refresh token for 7 days (its exact lifespan) to enforce single-use rotation
    await this._tokenService.blacklistToken(
      String(user._id),
      verifiedToken.jti as string,
      TokenService.REFRESH_TOKEN_EXPIRY,
    );

    return this._tokenService.generateAccessAndRefreshTokens({
      role: user.role,
      sub: String(user._id),
    });
  }

  public async googleAuth(idToken: string) {
    const payload = await this._verifyGoogleToken(idToken);

    if (!payload || !payload.email_verified) {
      throw new BadRequestException('Invalid or unverified Google token.');
    }

    const user = await this._userModel.findOneAndUpdate(
      { email: payload.email as string },
      {
        $setOnInsert: {
          email: payload.email,
          userName: payload.name,
          profilePic: payload.picture,
          confirmedEmail: true,
          provider: ProviderEnum.Google,
        },
      },
      { upsert: true, new: true },
    );

    if (user.provider === ProviderEnum.System) {
      throw new BadRequestException(
        'Account already exists. Please login with your email and password.',
      );
    }

    return this._tokenService.generateAccessAndRefreshTokens({
      role: user.role,
      sub: String(user._id),
    });
  }

  public async verifyEmail(bodyData: VerifyEmailDto) {
    const { email, otp } = bodyData;

    await this._otpService.verifyOtp(email, otp, OTPEnum.confirmEmail);

    const updatedUser = await this._userModel.findOneAndUpdate(
      { email, confirmedEmail: false },
      { confirmedEmail: true },
      { new: true },
    );

    if (!updatedUser) {
      throw new BadRequestException(
        'Email is already verified or does not exist.',
      );
    }

    return { msg: 'Email verified Successfully' };
  }

  public async resendEmailOtp(bodyData: ResendEmailOtpDto) {
    const { email } = bodyData;

    const user = await this._userModel.findOne({ email });

    if (!user) {
      throw new NotFoundException('No account found with this email address.');
    }

    if (user.confirmedEmail) {
      throw new BadRequestException('This email is already verified.');
    }

    await this._otpService.sendConfirmEmail(user);

    return { msg: 'Verification code was sent to your email.' };
  }

  public async forgotPassword(bodyData: ForgotPasswordDto) {
    const { email } = bodyData;

    const user = await this._userModel.findOne({ email });
    if (!user) throw new BadRequestException("User doesn't exist.");
    if (!user.confirmedEmail) {
      throw new BadRequestException('Please confirm your email first.');
    }

    await this._otpService.sendForgetPassword(email);
    return { msg: 'Check your Email.' };
  }

  public async resendPasswordOtp(bodyData: ResendPasswordOtpDto) {
    await this._otpService.sendForgetPassword(bodyData.email);
    return { msg: 'Verification code was sent to your email.' };
  }

  public async verifyPasswordOtp(bodyData: VerifyPasswordOtpDto) {
    await this._otpService.verifyOtp(
      bodyData.email,
      bodyData.otp,
      OTPEnum.forgetPassword,
    );
    return { msg: 'Verified Successfully.' };
  }

  public async resetPassword(bodyData: ResetPasswordDto) {
    const { email, password, otp } = bodyData;

    await this.verifyPasswordOtp({ email, otp });

    const hashedPassword = await this._securityService.generateHash({
      plainText: password,
    });

    await this._userModel.updateOne({ email }, { password: hashedPassword });
    return { msg: 'Your password was reset successfully.' };
  }

  public async logout(accessToken?: string, refreshToken?: string) {
    if (!accessToken && !refreshToken) {
      throw new BadRequestException(
        'Access token or refresh token is required.',
      );
    }

    // Blacklist Access Token for its remaining TTL
    if (accessToken) {
      const cleanToken = accessToken.replace(/^Bearer\s+/i, '');
      try {
        const { user, verifiedToken } = await this._tokenService.checkToken(
          cleanToken,
          TokenEnum.Access,
        );

        const now = Math.floor(Date.now() / 1000);
        const remainingTtl = (verifiedToken.exp || now + 900) - now;

        if (remainingTtl > 0) {
          await this._tokenService.blacklistToken(
            String(user._id),
            verifiedToken.jti as string,
            remainingTtl,
          );
        }
      } catch {
        // Expired or invalid tokens can be safely ignored
      }
    }

    // Blacklist Refresh Token for 7 days
    if (refreshToken) {
      try {
        const { user, verifiedToken } = await this._tokenService.checkToken(
          refreshToken,
          TokenEnum.Refresh,
        );

        await this._tokenService.blacklistToken(
          String(user._id),
          verifiedToken.jti as string,
          TokenService.REFRESH_TOKEN_EXPIRY,
        );
      } catch {
        // Expired or invalid tokens can be safely ignored
      }
    }

    return { msg: 'Logged out successfully' };
  }

  public async getProfile(authHeader?: string) {
    if (!authHeader) {
      throw new UnauthorizedException('Authorization header is missing.');
    }

    const token = authHeader.replace(/^Bearer\s+/i, '');
    const { user } = await this._tokenService.checkToken(
      token,
      TokenEnum.Access,
    );

    return user;
  }
  public async confirmEmailByToken(token: string): Promise<void> {
    const payload = this._tokenService.verifyEmailVerificationToken(token);

    const user = await this._userModel.findByIdAndUpdate(
      payload.sub,
      { confirmedEmail: true },
      { new: true },
    );

    if (!user) {
      throw new NotFoundException('User not found.');
    }
  }
}
