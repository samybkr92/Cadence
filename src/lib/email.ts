/**
 * Sends transactional email through Resend (https://resend.com) using its REST API.
 * Set RESEND_API_KEY and EMAIL_FROM (e.g. "Cadence <hello@yourdomain.com>").
 * Without a key in development, the email is printed to the server console instead.
 */
export async function sendEmail({ to, subject, html, text }: { to: string; subject: string; html: string; text: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || 'Cadence <onboarding@resend.dev>';

  if (!key) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`\n[cadence-email] To: ${to}\nSubject: ${subject}\n${text}\n`);
      return true;
    }
    console.error('[cadence-email] RESEND_API_KEY is not set; email not sent.');
    return false;
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to, subject, html, text }),
  });
  if (!res.ok) console.error('[cadence-email] Send failed:', res.status, await res.text().catch(() => ''));
  return res.ok;
}

export function appUrl(fallbackOrigin: string) {
  return (process.env.APP_URL || fallbackOrigin).replace(/\/$/, '');
}
