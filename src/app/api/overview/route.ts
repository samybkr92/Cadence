import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

/** Single batched endpoint for the Matrix overview (1 auth lookup instead of 15). */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

  const where = { userId: user.id };
  const [
    todosCount,
    habitsCount,
    gymCount,
    mealsCount,
    groceriesCount,
    studiesCount,
    skillsCount,
    booksCount,
    moviesCount,
    financeRows,
    wishlistCount,
    goalsCount,
    futureCount,
    ideasCount,
    achievementsRows,
  ] = await Promise.all([
    prisma.todoTask.count({ where }),
    prisma.habit.count({ where }),
    prisma.gymExercise.count({ where }),
    prisma.mealItem.count({ where }),
    prisma.groceryItem.count({ where }),
    prisma.studySubject.count({ where }),
    prisma.skillRoadmap.count({ where }),
    prisma.bookItem.count({ where }),
    prisma.movieItem.count({ where }),
    prisma.financeTransaction.findMany({ where, select: { type: true, amount: true } }),
    prisma.wishlistItem.count({ where }),
    prisma.monthlyGoal.count({ where }),
    prisma.futurePlan.count({ where }),
    prisma.ideaNote.count({ where }),
    prisma.achievement.findMany({ where, select: { xp: true } }),
  ]);

  let totalExpenses = 0;
  let totalIncome = 0;
  for (const t of financeRows) {
    const kind = String(t.type || '').toLowerCase();
    if (kind === 'expense') totalExpenses += Number(t.amount) || 0;
    else if (kind === 'income') totalIncome += Number(t.amount) || 0;
  }

  const totalXp = achievementsRows.reduce((sum, a) => sum + (Number(a.xp) || 500), 0);

  return NextResponse.json({
    todosCount,
    habitsCount,
    gymCount,
    mealsCount,
    groceriesCount,
    studiesCount,
    skillsCount,
    booksCount,
    moviesCount,
    financeCount: financeRows.length,
    wishlistCount,
    goalsCount,
    futureCount,
    ideasCount,
    achievementsCount: achievementsRows.length,
    totalExpenses,
    totalIncome,
    totalXp,
  });
}
