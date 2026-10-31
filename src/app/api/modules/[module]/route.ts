import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

const MODEL_MAP: Record<string, keyof typeof prisma> = {
  todos: 'todoTask',
  habits: 'habit',
  gym: 'gymExercise',
  meals: 'mealItem',
  groceries: 'groceryItem',
  studies: 'studySubject',
  skills: 'skillRoadmap',
  books: 'bookItem',
  movies: 'movieItem',
  finance: 'financeTransaction',
  wishlist: 'wishlistItem',
  goals: 'monthlyGoal',
  future: 'futurePlan',
  ideas: 'ideaNote',
  achievements: 'achievement',
  pomodoro: 'pomodoroSession',
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const delegate = (prisma as any)[modelKey];
    const items = await delegate.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(items);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to list items' },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const data = await req.json();
    const delegate = (prisma as any)[modelKey];
    const created = await delegate.create({ data });

    return NextResponse.json(created, { status: 201 });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to create item' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Item id is required' }, { status: 400 });
    }

    const delegate = (prisma as any)[modelKey];
    const updated = await delegate.update({
      where: { id },
      data,
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update item' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Item id is required' }, { status: 400 });
    }

    const delegate = (prisma as any)[modelKey];
    await delegate.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, id });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to delete item' },
      { status: 500 }
    );
  }
}

