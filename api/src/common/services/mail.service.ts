import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { createTransport, Transporter } from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import {
  getWelcomeEmailTemplate,
  getOtpEmailTemplate,
} from '../templates/email.template';

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
}

@Injectable()
export class MailService {
  private transporter: Transporter;
  private emailUser: string;

  constructor(private configService: ConfigService) {
    this.emailUser = this.configService.getOrThrow<string>('emailConfig.user');
    const emailPass = this.configService.getOrThrow<string>('emailConfig.pass');

    this.transporter = createTransport({
      service: 'gmail',
      auth: {
        user: this.emailUser,
        pass: emailPass,
      },
    });
  }

  async sendEmail({ to, subject, html }: SendEmailOptions) {
    try {
      return await this.transporter.sendMail({
        from: `"Game Hub" <${this.emailUser}>`,
        to,
        subject,
        html,
      });
    } catch (error) {
      console.error('Nodemailer delivery error:', error);
      throw new InternalServerErrorException('Failed to deliver email.');
    }
  }

  public async sendWelcomeVerification(
    email: string,
    userName: string,
    verifyUrl: string,
  ) {
    const html = getWelcomeEmailTemplate(userName, verifyUrl);

    return await this.sendEmail({
      to: email,
      subject: 'Welcome to GameHub - Verify Your Account',
      html,
    });
  }

  public async sendOtp(
    email: string,
    userName: string,
    otp: string,
    purpose: 'verification' | 'password_reset',
  ) {
    const isReset = purpose === 'password_reset';
    const title = isReset ? 'Reset Your Password' : 'Confirm Your Email';
    const description = isReset
      ? 'Use the 6-digit code below to set a new password for your account.'
      : 'Use the 6-digit code below to complete your email verification.';

    const html = getOtpEmailTemplate(userName, otp, title, description);

    return await this.sendEmail({
      to: email,
      subject: isReset
        ? 'GameHub - Password Reset Code'
        : 'GameHub - Verification Code',
      html,
    });
  }
}
