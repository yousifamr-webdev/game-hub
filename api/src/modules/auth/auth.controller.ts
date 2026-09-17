import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  Res,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import {
  ForgotPasswordDto,
  GoogleAuthDto,
  LoginDto,
  ResendEmailOtpDto,
  ResendPasswordOtpDto,
  ResetPasswordDto,
  SignupDto,
  VerifyEmailDto,
  VerifyPasswordOtpDto,
} from './dto/auth.dto';
import { Language } from 'src/common/decorators/language.decorator';
import type { SupportedLocale } from 'src/common/constants/username-words';
  import { Headers } from '@nestjs/common';
  import { LogoutDto } from './dto/auth.dto';
import { ConfigService } from '@nestjs/config';
import type { Response } from 'express';

@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('auth')
export class AuthController {
  constructor(
    private readonly _AuthService: AuthService,
    private readonly _ConfigService: ConfigService,
  ) {}

  @Post('signup')
  async signup(
    @Body() bodyData: SignupDto,
    @Language() locale: SupportedLocale,
  ) {
    return await this._AuthService.signup(bodyData, locale);
  }

  @Post('login')
  async login(@Body() bodyData: LoginDto) {
    return await this._AuthService.login(bodyData);
  }

  @Post('refresh-token')
  async refreshToken(@Body('refreshToken') refreshToken: string) {
    return await this._AuthService.refreshToken(refreshToken);
  }

  @Post('google')
  async googleAuth(@Body() bodyData: GoogleAuthDto) {
    return await this._AuthService.googleAuth(bodyData.idToken);
  }

  @Get('confirm-email')
  public async confirmEmail(
    @Query('token') token: string,
    @Res() res: Response,
  ) {
    const frontendUrl = (
      this._ConfigService.get('FRONTEND_URL') || 'http://localhost:3001'
    ).replace(/\/+$/, '');

    try {
      await this._AuthService.confirmEmailByToken(token);
      return res.redirect(`${frontendUrl}/?verified=true`);
    } catch {
      // If the link is expired, tampered with, or invalid
      return res.redirect(`${frontendUrl}/verify-email?error=expired`);
    }
  }

  @Post('verify-email')
  async verifyEmail(@Body() bodyData: VerifyEmailDto) {
    return await this._AuthService.verifyEmail(bodyData);
  }

  @Post('resend-email-otp')
  async resendEmailOtp(@Body() bodyData: ResendEmailOtpDto) {
    return await this._AuthService.resendEmailOtp(bodyData);
  }

  @Post('forgot-password')
  async forgotPassword(@Body() bodyData: ForgotPasswordDto) {
    return await this._AuthService.forgotPassword(bodyData);
  }

  @Post('verify-password-otp')
  async verifyPasswordOtp(@Body() bodyData: VerifyPasswordOtpDto) {
    return await this._AuthService.verifyPasswordOtp(bodyData);
  }

  @Post('reset-password')
  async resetPassword(@Body() bodyData: ResetPasswordDto) {
    return await this._AuthService.resetPassword(bodyData);
  }

  @Post('resend-password-otp')
  async resendPasswordOtp(@Body() bodyData: ResendPasswordOtpDto) {
    return await this._AuthService.resendPasswordOtp(bodyData);
  }

  @Post('logout')
  async logout(
    @Headers('authorization') authHeader: string,
    @Body() bodyData: LogoutDto,
  ) {
    return await this._AuthService.logout(authHeader, bodyData?.refreshToken);
  }

  @Get('me')
  async getProfile(@Headers('authorization') authHeader: string) {
    return await this._AuthService.getProfile(authHeader);
  }
}
