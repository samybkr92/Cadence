import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MODELS = [
  'todoTask', 'habit', 'gymExercise', 'mealItem', 'groceryItem', 'studySubject', 'skillRoadmap', 'bookItem',
  'movieItem', 'financeTransaction', 'wishlistItem', 'monthlyGoal', 'futurePlan', 'ideaNote', 'achievement',
  'pomodoroSession',
] as const;

/** Download everything that belongs to the signed-in user. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const rows = await Promise.all(MODELS.map((m) => (prisma as any)[m].findMany({ where: { userId: user.id } })));
  const workspace = await prisma.userData.findUnique({ where: { userId: user.id } });

  return NextResponse.json({
    version: 'cadence_v2',
    exportedAt: new Date().toISOString(),
    account: { email: user.email },
    workspace: workspace ? JSON.parse(workspace.snapshot) : {},
    records: Object.fromEntries(MODELS.map((m, i) => [m, rows[i]])),
  });
}
