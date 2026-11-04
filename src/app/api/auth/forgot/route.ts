import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'crypto';
import { prisma } from '@/lib/db';
import { hashToken, isValidEmail, normalizeEmail } from '@/lib/auth';
import { appUrl, sendEmail } from '@/lib/email';
import { clientIp, rateLimit, tooMany } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

const RESET_MINUTES = 60;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = normalizeEmail(body.email);
  if (!isValidEmail(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });

  const ipLimit = await rateLimit(`forgot:ip:${clientIp(req)}`, 10, 3600);
  if (!ipLimit.ok) return tooMany(ipLimit.retryAfter);
  const emailLimit = await rateLimit(`forgot:email:${email}`, 3, 3600);
  if (!emailLimit.ok) return tooMany(emailLimit.retryAfter);

  const user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    const token = randomBytes(32).toString('base64url');
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    await prisma.passwordResetToken.create({
      data: { id: hashToken(token), userId: user.id, expiresAt: new Date(Date.now() + RESET_MINUTES * 60000) },
    });
    const link = `${appUrl(req.nextUrl.origin)}/reset-password?token=${token}`;
    await sendEmail({
      to: email,
      subject: 'Reset your Cadence password',
      text: `Someone asked to reset the password for your Cadence account.\n\nReset it here (valid for ${RESET_MINUTES} minutes):\n${link}\n\nIf this wasn't you, you can ignore this email.`,
      html: `<div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#111">
        <h2 style="margin:0 0 12px">Reset your password</h2>
        <p>Someone asked to reset the password for your Cadence account.</p>
        <p><a href="${link}" style="display:inline-block;padding:12px 20px;background:#111;color:#fff;border-radius:999px;text-decoration:none">Choose a new password</a></p>
        <p style="color:#666;font-size:13px">This link is valid for ${RESET_MINUTES} minutes. If this wasn't you, ignore this email.</p>
      </div>`,
    });
  }
  // Same answer whether or not the account exists, so emails can't be probed.
  return NextResponse.json({ ok: true });
}
