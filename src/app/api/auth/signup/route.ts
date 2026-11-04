import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cleanName, createSession, hashPassword, isValidEmail, normalizeEmail } from '@/lib/auth';
import { clientIp, rateLimit, tooMany } from '@/lib/rateLimit';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const email = normalizeEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  const limit = await rateLimit(`signup:ip:${clientIp(req)}`, 10, 3600);
  if (!limit.ok) return tooMany(limit.retryAfter);

  if (!cleanName(body.name)) return NextResponse.json({ error: 'Enter your first name.' }, { status: 400 });
  if (!isValidEmail(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 });
  if (password.length < 8) return NextResponse.json({ error: 'Password must be at least 8 characters.' }, { status: 400 });

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });

  const user = await prisma.user.create({ data: { email, name: cleanName(body.name), passwordHash: await hashPassword(password) } });
  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, email: user.email, name: user.name } }, { status: 201 });
}
