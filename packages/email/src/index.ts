export interface EmailOptions {
  apiKey: string;
  from?: string;
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(options: EmailOptions): Promise<{ id: string }> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: options.from ?? 'noreply@yourdomain.com',
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Resend ${res.status}: ${err}`);
  }

  return res.json() as Promise<{ id: string }>;
}

export const templates = {
  welcome: (name: string) => ({
    subject: `Welcome, ${name}!`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;">
        <h1 style="color:#111;">Welcome, ${name}!</h1>
        <p style="color:#444;">Thanks for signing up. Your account is ready.</p>
        <a href="https://yourapp.com/dashboard"
           style="display:inline-block;margin-top:16px;padding:12px 24px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">
          Get Started →
        </a>
      </div>`,
  }),

  notification: (message: string) => ({
    subject: 'New notification',
    html: `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:24px;"><p>${message}</p></div>`,
  }),
};
