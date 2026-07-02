function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c] as string,
  );
}

export interface EmailContent {
  subject: string;
  html: string;
}

export function verificationEmail(name: string, link: string): EmailContent {
  const safeName = escapeHtml(name);
  return {
    subject: "Verify your MedScript email",
    html: `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#1f2937;line-height:1.5">
      <h2 style="color:#0d9488">Welcome to MedScript, ${safeName}</h2>
      <p>Please confirm your email address to secure your account.</p>
      <p><a href="${link}" style="display:inline-block;background:#0d9488;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">Verify email</a></p>
      <p style="font-size:13px;color:#6b7280">Or paste this link into your browser:<br>${link}</p>
      <p style="font-size:13px;color:#6b7280">This link expires in 24 hours. If you didn't create a MedScript account, you can ignore this email.</p>
    </body></html>`,
  };
}

export function trialEndingEmail(name: string, daysLeft: number, activateUrl: string): EmailContent {
  const safeName = escapeHtml(name);
  const when = daysLeft <= 0 ? "today" : `in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`;
  return {
    subject: `Your MedScript trial ends ${when}`,
    html: `<!doctype html><html><body style="font-family:Arial,Helvetica,sans-serif;color:#1f2937;line-height:1.5">
      <h2 style="color:#0d9488">Hi ${safeName}</h2>
      <p>Your MedScript free trial ends <strong>${when}</strong>. Activate your account to keep issuing prescriptions without interruption.</p>
      <p><a href="${activateUrl}" style="display:inline-block;background:#0d9488;color:#ffffff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600">Activate account</a></p>
      <p style="font-size:13px;color:#6b7280">Your existing patient records remain accessible even after the trial ends.</p>
    </body></html>`,
  };
}
