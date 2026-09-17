
const baseEmailWrapper = (content: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>GameHub</title>
</head>
<body style="margin: 0; padding: 0; background-color: #fef3c7; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #fef3c7; padding: 40px 10px;">
    <tr>
      <td align="center">
        <!-- Main Card -->
        <table role="presentation" width="100%" style="max-width: 480px; background-color: #ffffff; border: 4px solid #000000; border-radius: 24px; box-shadow: 6px 6px 0px #000000; overflow: hidden;" cellspacing="0" cellpadding="0" border="0">
          
          <!-- Header -->
          <tr>
            <td style="padding: 32px 28px 12px 28px; text-align: center;">
              <div style="display: inline-block; background-color: #fde047; border: 2px solid #000000; border-radius: 10px; padding: 4px 14px; font-size: 11px; font-weight: 900; letter-spacing: 1px; text-transform: uppercase; color: #000000; box-shadow: 2px 2px 0px #000000; margin-bottom: 12px;">
                Ready Player One
              </div>
              <h1 style="margin: 0; font-size: 30px; font-weight: 900; text-transform: uppercase; letter-spacing: -0.5px; color: #0f172a;">
                GameHub
              </h1>
            </td>
          </tr>

          <!-- Dynamic Content -->
          <tr>
            <td style="padding: 12px 32px 32px 32px; text-align: center;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; border-top: 2px dashed #cbd5e1; padding: 18px 28px; text-align: center;">
              <p style="margin: 0; font-size: 11px; font-weight: 700; color: #64748b;">
                If you didn't create a GameHub account, you can safely ignore this email.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

export function getWelcomeEmailTemplate(
  userName: string,
  verifyUrl: string,
): string {
  const content = `
    <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">
      Welcome, ${userName}! 🎮
    </h2>
    <p style="font-size: 14px; font-weight: 600; color: #475569; line-height: 1.5; margin: 0 0 26px 0;">
      Your player profile is active and ready for game night. Verify your account now to secure your profile and save your match history.
    </p>

    <!-- 1-Click Neo-Brutalist Button -->
    <div style="margin: 28px 0;">
      <a href="${verifyUrl}" target="_blank" style="display: inline-block; background-color: #38bdf8; color: #020617; border: 3px solid #000000; border-radius: 16px; padding: 14px 32px; font-size: 15px; font-weight: 900; text-decoration: none; text-transform: uppercase; letter-spacing: 0.5px; box-shadow: 4px 4px 0px #000000;">
        Verify Account Instantly
      </a>
    </div>

    <p style="font-size: 12px; font-weight: 600; color: #94a3b8; margin: 18px 0 0 0;">
      Button link expires in 24 hours.
    </p>
  `;

  return baseEmailWrapper(content);
}


export function getOtpEmailTemplate(
  userName: string,
  otp: string,
  title: string,
  description: string,
): string {
  const content = `
    <h2 style="font-size: 20px; font-weight: 900; color: #0f172a; margin: 0 0 10px 0;">
      ${title}
    </h2>
    <p style="font-size: 14px; font-weight: 600; color: #475569; line-height: 1.5; margin: 0 0 20px 0;">
      ${description}
    </p>

    <!-- Neo-Brutalist OTP Box -->
    <div style="background-color: #f1f5f9; border: 3px solid #000000; border-radius: 16px; padding: 18px 10px; margin: 20px 0; box-shadow: 4px 4px 0px #000000;">
      <span style="font-family: 'Courier New', Courier, monospace; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #0f172a; margin-left: 8px;">
        ${otp}
      </span>
    </div>

    <p style="font-size: 12px; font-weight: 800; color: #e11d48; margin: 16px 0 0 0;">
      Code expires in 5 minutes. Do not share this code.
    </p>
  `;

  return baseEmailWrapper(content);
}
