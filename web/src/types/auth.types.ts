export interface IUser {
  _id: string;
  userName: string;
  email: string;
  confirmedEmail: boolean;
  role: "user" | "admin" | "host" | "player";
  profilePic?: string;
  banner?: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: IUser;
  accessToken?: string;
  refreshToken?: string;
}

export interface ApiEnvelope<T> {
  data?: T;
  success: boolean;
  message?: string;
  error?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignUpPayload extends LoginCredentials {
  confirmPassword: string;
}


export interface VerifyEmailPayload {
  email: string;
  otp: string;
}

export interface VerifyPasswordOtpPayload extends VerifyEmailPayload {
}


export interface ResetPasswordPayload {
  email: string;
  otp: string;
  password: string;
}