import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { createSession, normalizeEmail, verifyPassword } from '@/lib/auth';
import { clearRateLimit, clientIp, rateLimit, tooMany } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  const ipLimit = await rateLimit(`login:ip:${clientIp(req)}`, 30, 900);
  if (!ipLimit.ok) return tooMany(ipLimit.retryAfter);
  const accountKey = `login:email:${email}`;
  const accountLimit = await rateLimit(accountKey, 8, 900);
  if (!accountLimit.ok) return tooMany(accountLimit.retryAfter);

  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: 'Incorrect email or password.' }, { status: 401 });
  }
  await clearRateLimit(accountKey);
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, email: user.email } });
}
