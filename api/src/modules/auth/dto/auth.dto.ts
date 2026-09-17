import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Matches,
  MinLength,
} from 'class-validator';
import { GenderEnum } from 'src/common/enums/user.enums';

export class LoginDto {
  @IsEmail({}, { message: 'Please provide a valid email address.' })
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'Password must contain uppercase, lowercase, and a number or symbol.',
  })
  password!: string;
}

export class SignupDto extends LoginDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'Password must contain uppercase, lowercase, and a number or symbol.',
  })
  confirmPassword!: string;
}

export class VerifyEmailDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @Length(4, 8, { message: 'OTP must be valid code length.' })
  otp!: string;
}

export class ResendEmailOtpDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;
}

export class ForgotPasswordDto extends ResendEmailOtpDto {}

export class ResendPasswordOtpDto extends ResendEmailOtpDto {}

export class VerifyPasswordOtpDto extends VerifyEmailDto {}

export class ResetPasswordDto extends VerifyEmailDto {
  @IsString()
  @IsNotEmpty()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @Matches(/((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/, {
    message:
      'Password must contain uppercase, lowercase, and a number or symbol.',
  })
  password!: string;
}

export class GoogleAuthDto {
  @IsString()
  @IsNotEmpty({ message: 'Google ID token is required.' })
  idToken!: string;
}

export class LogoutDto {
  @IsString()
  @IsOptional()
  refreshToken?: string;
}