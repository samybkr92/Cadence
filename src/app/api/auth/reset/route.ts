import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createSession, hashPassword, hashToken } from '@/lib/auth';
import { clientIp, rateLimit, tooMany } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const limit = await rateLimit(`reset:ip:${clientIp(req)}`, 10, 900);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === 'string' ? body.token : '';
  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });

  const row = token ? await prisma.passwordResetToken.findUnique({ where: { id: hashToken(token) } }) : null;
  if (!row || row.usedAt || row.expiresAt < new Date()) {
    return NextResponse.json({ error: 'This reset link is invalid or has expired. Request a new one.' }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: row.userId }, data: { passwordHash: await hashPassword(password) } }),
    prisma.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    // Sign out everywhere else
    prisma.session.deleteMany({ where: { userId: row.userId } }),
  ]);
  await createSession(row.userId);
  return NextResponse.json({ ok: true });
}
