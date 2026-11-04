import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 5 * 1024 * 1024;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  const row = await prisma.userData.findUnique({ where: { userId: user.id } });
  return NextResponse.json({
    user,
    snapshot: row ? JSON.parse(row.snapshot) : null,
    updatedAt: row ? row.updatedAt.toISOString() : null,
  });
}

export async function PUT(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const text = await req.text();
  if (text.length > MAX_BYTES) return NextResponse.json({ error: 'Workspace too large' }, { status: 413 });

  let body: any;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const snapshot = body?.snapshot;
  if (!snapshot || typeof snapshot !== 'object' || Array.isArray(snapshot)) {
    return NextResponse.json({ error: 'Invalid snapshot' }, { status: 400 });
  }
  // Only workspace keys are stored
  const clean: Record<string, string> = {};
  for (const [k, v] of Object.entries(snapshot)) {
    if (k.startsWith('cadence_') && typeof v === 'string') clean[k] = v;
  }

  const row = await prisma.userData.upsert({
    where: { userId: user.id },
    create: { userId: user.id, snapshot: JSON.stringify(clean) },
    update: { snapshot: JSON.stringify(clean) },
  });
  return NextResponse.json({ updatedAt: row.updatedAt.toISOString() });
}
