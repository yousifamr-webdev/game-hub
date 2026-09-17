import { z } from "zod";

export const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long.")
    .regex(
      /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/,
      "Must include uppercase, lowercase, and a number or symbol.",
    ),
});

export const SignupSchema = LoginSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords must match.",
  path: ["confirmPassword"],
});

export const VerifyEmailSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  otp: z
    .string()
    .min(6, "Code must be 6 digits.")
    .max(6, "Code must be 6 digits."),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export const ResetPasswordSchema = z
  .object({
    email: z.string().email("Please enter a valid email address."),
    otp: z
      .string()
      .min(6, "Code must be 6 digits.")
      .max(6, "Code must be 6 digits."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long.")
      .regex(
        /((?=.*\d)|(?=.*\W+))(?![.\n])(?=.*[A-Z])(?=.*[a-z]).*$/,
        "Must include uppercase, lowercase, and a number or symbol.",
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords must match.",
    path: ["confirmPassword"],
  });

export type LoginSchemaInput = z.infer<typeof LoginSchema>;
export type SignupSchemaInput = z.infer<typeof SignupSchema>;
export type VerifyEmailSchemaInput = z.infer<typeof VerifyEmailSchema>;
export type ForgotPasswordSchemaInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordSchemaInput = z.infer<typeof ResetPasswordSchema>;
