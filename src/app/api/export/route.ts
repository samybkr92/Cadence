import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [
      preferences,
      todos,
      habits,
      gym,
      meals,
      groceries,
      studies,
      skills,
      books,
      movies,
      finance,
      wishlist,
      goals,
      future,
      ideas,
      achievements,
      pomodoros,
    ] = await Promise.all([
      prisma.userPreference.findMany(),
      prisma.todoTask.findMany(),
      prisma.habit.findMany(),
      prisma.gymExercise.findMany(),
      prisma.mealItem.findMany(),
      prisma.groceryItem.findMany(),
      prisma.studySubject.findMany(),
      prisma.skillRoadmap.findMany(),
      prisma.bookItem.findMany(),
      prisma.movieItem.findMany(),
      prisma.financeTransaction.findMany(),
      prisma.wishlistItem.findMany(),
      prisma.monthlyGoal.findMany(),
      prisma.futurePlan.findMany(),
      prisma.ideaNote.findMany(),
      prisma.achievement.findMany(),
      prisma.pomodoroSession.findMany(),
    ]);

    const backup = {
      version: 'cadence_v1',
      exportedAt: new Date().toISOString(),
      data: {
        preferences,
        todos,
        habits,
        gym,
        meals,
        groceries,
        studies,
        skills,
        books,
        movies,
        finance,
        wishlist,
        goals,
        future,
        ideas,
        achievements,
        pomodoros,
      },
    };

    return NextResponse.json(backup);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Export failed' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const backup = await req.json();
    if (!backup || !backup.data) {
      return NextResponse.json({ error: 'Invalid backup format' }, { status: 400 });
    }

    const { data } = backup;

    // Restore tables in transaction
    await prisma.$transaction(async (tx) => {
      if (Array.isArray(data.todos)) {
        await tx.todoTask.deleteMany({});
        for (const it of data.todos) await tx.todoTask.create({ data: it });
      }
      if (Array.isArray(data.habits)) {
        await tx.habit.deleteMany({});
        for (const it of data.habits) await tx.habit.create({ data: it });
      }
      if (Array.isArray(data.gym)) {
        await tx.gymExercise.deleteMany({});
        for (const it of data.gym) await tx.gymExercise.create({ data: it });
      }
      if (Array.isArray(data.meals)) {
        await tx.mealItem.deleteMany({});
        for (const it of data.meals) await tx.mealItem.create({ data: it });
      }
      if (Array.isArray(data.groceries)) {
        await tx.groceryItem.deleteMany({});
        for (const it of data.groceries) await tx.groceryItem.create({ data: it });
      }
      if (Array.isArray(data.studies)) {
        await tx.studySubject.deleteMany({});
        for (const it of data.studies) await tx.studySubject.create({ data: it });
      }
      if (Array.isArray(data.skills)) {
        await tx.skillRoadmap.deleteMany({});
        for (const it of data.skills) await tx.skillRoadmap.create({ data: it });
      }
      if (Array.isArray(data.books)) {
        await tx.bookItem.deleteMany({});
        for (const it of data.books) await tx.bookItem.create({ data: it });
      }
      if (Array.isArray(data.movies)) {
        await tx.movieItem.deleteMany({});
        for (const it of data.movies) await tx.movieItem.create({ data: it });
      }
      if (Array.isArray(data.finance)) {
        await tx.financeTransaction.deleteMany({});
        for (const it of data.finance) await tx.financeTransaction.create({ data: it });
      }
      if (Array.isArray(data.wishlist)) {
        await tx.wishlistItem.deleteMany({});
        for (const it of data.wishlist) await tx.wishlistItem.create({ data: it });
      }
      if (Array.isArray(data.goals)) {
        await tx.monthlyGoal.deleteMany({});
        for (const it of data.goals) await tx.monthlyGoal.create({ data: it });
      }
      if (Array.isArray(data.future)) {
        await tx.futurePlan.deleteMany({});
        for (const it of data.future) await tx.futurePlan.create({ data: it });
      }
      if (Array.isArray(data.ideas)) {
        await tx.ideaNote.deleteMany({});
        for (const it of data.ideas) await tx.ideaNote.create({ data: it });
      }
      if (Array.isArray(data.achievements)) {
        await tx.achievement.deleteMany({});
        for (const it of data.achievements) await tx.achievement.create({ data: it });
      }
    });

    return NextResponse.json({ success: true, message: 'Backup restored successfully' });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Restore failed' },
      { status: 500 }
    );
  }
}

