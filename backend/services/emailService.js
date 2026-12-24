// Email service for PlacementHub (supports Resend API or SMTP webhook/dev fallback)

const buildPasswordResetEmailHtml = ({ name, resetUrl }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Reset Your PlacementHub Password</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f6fb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:14px;overflow:hidden;box-shadow:0 4px 20px rgba(15,23,42,0.08);">
          <tr>
            <td style="background:linear-gradient(135deg,#0f172a 0%,#1e3a8a 100%);padding:28px 32px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.3px;">
                🎓 PlacementHub
              </h1>
              <p style="margin:6px 0 0;color:#cbd5e1;font-size:13px;">
                Placement Preparation &amp; Career Platform
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h2 style="margin:0 0 12px;color:#0f172a;font-size:20px;font-weight:700;">
                Password Reset Request
              </h2>
              <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">
                Hi ${name || "there"},
              </p>
              <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.6;">
                We received a request to reset your PlacementHub account password. Click the button below to choose a new password. This link will expire in <strong>15 minutes</strong> and can only be used once.
              </p>
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="padding:8px 0 24px;">
                    <a href="${resetUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:13px 28px;border-radius:8px;">
                      Reset Password
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 12px;color:#64748b;font-size:13px;line-height:1.5;">
                If the button doesn't work, copy and paste this link into your browser:
              </p>
              <p style="margin:0 0 24px;word-break:break-all;color:#2563eb;font-size:12px;">
                ${resetUrl}
              </p>
              <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
              <p style="margin:0;color:#94a3b8;font-size:12px;line-height:1.5;">
                If you didn't request a password reset, you can safely ignore this email. Your password will remain unchanged.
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

const sendPasswordResetEmail = async ({ to, name, resetUrl }) => {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || "PlacementHub <onboarding@resend.dev>";
  const isProd = process.env.NODE_ENV === "production";
  const isTestingSender = /onboarding@resend\.dev/i.test(fromEmail);

  if (isProd && isTestingSender) {
    console.warn("[EmailService] Warning: Using Resend testing sender in production.");
  }

  if (resendApiKey) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [to],
        subject: "Reset your PlacementHub password (expires in 15 mins)",
        html: buildPasswordResetEmailHtml({ name, resetUrl }),
      }),
    });

    if (!response.ok) {
      throw new Error(`Resend API rejected request with status ${response.status}`);
    }

    const data = await response.json().catch(() => ({}));
    return {
      sent: true,
      provider: "resend",
      requestId: data?.id || null,
      testingSender: isTestingSender,
    };
  }

  // Local development only: never log reset links, tokens, or emails in production
  if (!isProd) {
    console.log(`[EmailService] Dev mode reset link generated for ${to}: ${resetUrl}`);
  }
  return { sent: false, provider: "console-dev", testingSender: isTestingSender };
};

module.exports = { sendPasswordResetEmail, buildPasswordResetEmailHtml };
