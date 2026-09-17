import { BadRequestException, Injectable } from '@nestjs/common';
import { MailService } from './mail.service';
import { UserDocument } from '../models/user.model';
import { RedisService } from './redis.service';
import { OTPEnum } from 'src/common/enums/otp.enums';
import { SecurityService } from 'src/modules/security/security.service';
import { getOtpEmailTemplate } from '../templates/email.template';

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

@Injectable()
export class OtpService {
  private readonly OTP_EXPIRE = 300; // 5 minutes
  private readonly MAX_ATTEMPTS = 5;
  private readonly BLOCK_TIME = 600; // 10 minutes

  constructor(
    private readonly redisMethods: RedisService,
    private readonly securityService: SecurityService,
    private readonly mailService: MailService,
  ) {}

  private async handleOtp({
    email,
    userName = 'Player',
    otpType,
    subject,
    enforceCooldown = true,
  }: {
    email: string;
    userName?: string;
    otpType: OTPEnum;
    subject: string;
    enforceCooldown?: boolean;
  }) {
    const otpKey = this.redisMethods.getOTPKey({ email, otpType });
    const blockKey = this.redisMethods.getOTPBlockedStatusKey({
      email,
      otpType,
    });
    const reqKey = this.redisMethods.getOTPReqNoKey({ email, otpType });

    if (enforceCooldown) {
      const ttl = await this.redisMethods.ttl(otpKey);
      if (ttl > 0) {
        throw new BadRequestException(
          `Wait ${ttl}s before requesting another code.`,
        );
      }
    }

    const blockedTTL = await this.redisMethods.ttl(blockKey);
    if (blockedTTL > 0) {
      throw new BadRequestException(
        `Too many attempts. Try again in ${blockedTTL}s.`,
      );
    }

    const otp = generateOTP();
    const hashedOTP = await this.securityService.generateHash({
      plainText: otp,
    });

    await this.redisMethods.set({
      key: otpKey,
      value: hashedOTP,
      exValue: this.OTP_EXPIRE,
    });

    const attempts = await this.redisMethods.incr(reqKey);
    if (attempts === 1) {
      await this.redisMethods.setExpire({
        key: reqKey,
        exValue: this.OTP_EXPIRE * 5,
      });
    }

    if (attempts >= this.MAX_ATTEMPTS) {
      await this.redisMethods.set({
        key: blockKey,
        value: 1,
        exValue: this.BLOCK_TIME,
      });
    }

    const isReset = otpType === OTPEnum.forgetPassword;
    const title = isReset ? 'Reset Your Password' : 'Confirm Your Email';
    const description = isReset
      ? 'Use the 6-digit code below to set a new password for your account.'
      : 'Use the 6-digit code below to verify your email address.';

    const html = getOtpEmailTemplate(userName, otp, title, description);


    await this.mailService.sendEmail({
      to: email,
      subject,
      html,
    });
  }

  async verifyOtp(email: string, otp: string, otpType: OTPEnum) {
    const otpKey = this.redisMethods.getOTPKey({ email, otpType });
    const otpDoc = await this.redisMethods.get(otpKey);

    if (!otpDoc) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    const isValid = await this.securityService.compareHash({
      plainText: otp,
      cipherText: String(otpDoc),
    });

    if (!isValid) {
      throw new BadRequestException('Invalid or expired OTP');
    }

    await this.redisMethods.del(otpKey);
  }

  async sendConfirmEmail(user: UserDocument): Promise<void> {
    await this.handleOtp({
      email: user.email,
      userName: user.userName,
      otpType: OTPEnum.confirmEmail,
      subject: 'GameHub - Verification Code',
      enforceCooldown: true,
    });
  }

  async sendForgetPassword(email: string): Promise<void> {
    await this.handleOtp({
      email,
      otpType: OTPEnum.forgetPassword,
      subject: 'GameHub - Reset Your Password',
      enforceCooldown: true,
    });
  }

  async checkLoginBlock(user: UserDocument): Promise<void> {
    const blockTTL = await this.redisMethods.ttl(
      this.redisMethods.getOTPBlockedStatusKey({
        email: user.email,
        otpType: OTPEnum.Login,
      }),
    );

    if (blockTTL > 0) {
      throw new BadRequestException(
        `Too many attempts. Try again in ${blockTTL}s.`,
      );
    }
  }
}
