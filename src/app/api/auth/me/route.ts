import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { cleanName, getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user });
}

/** Update the signed-in user's display name. */
export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const updated = await prisma.user.update({ where: { id: user.id }, data: { name: cleanName(body.name) } });
  return NextResponse.json({ user: { id: updated.id, email: updated.email, name: updated.name } });
}
