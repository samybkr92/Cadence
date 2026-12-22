import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MODEL_MAP: Record<string, keyof typeof prisma> = {
  todos: 'todoTask',
  todo: 'todoTask',
  habits: 'habit',
  habit: 'habit',
  gym: 'gymExercise',
  meals: 'mealItem',
  meal: 'mealItem',
  groceries: 'groceryItem',
  grocery: 'groceryItem',
  studies: 'studySubject',
  study: 'studySubject',
  skills: 'skillRoadmap',
  skill: 'skillRoadmap',
  books: 'bookItem',
  book: 'bookItem',
  movies: 'movieItem',
  movie: 'movieItem',
  finance: 'financeTransaction',
  money: 'financeTransaction',
  budget: 'financeTransaction',
  wishlist: 'wishlistItem',
  goals: 'monthlyGoal',
  goal: 'monthlyGoal',
  future: 'futurePlan',
  futureplans: 'futurePlan',
  plans: 'futurePlan',
  ideas: 'ideaNote',
  idea: 'ideaNote',
  achievements: 'achievement',
  achievement: 'achievement',
  pomodoro: 'pomodoroSession',
};

const ALLOWED_FIELDS: Record<string, string[]> = {
  todoTask: ['title', 'dueDate', 'dayOfWeek', 'bucket', 'calendarDay', 'category', 'priority', 'completed', 'pomodorosLogged', 'notes'],
  habit: ['name', 'daysJson', 'streak'],
  gymExercise: ['splitName', 'name', 'sets', 'reps', 'weightLbs', 'completedSets'],
  mealItem: ['dayOfWeek', 'slot', 'name', 'calories', 'proteinG', 'carbsG', 'fatG', 'ingredientsJson'],
  groceryItem: ['name', 'category', 'quantity', 'price', 'checked'],
  studySubject: ['subject', 'examDate', 'hoursLogged', 'targetHours', 'topicsJson'],
  skillRoadmap: ['name', 'type', 'targetDate', 'progressPct', 'milestonesJson'],
  bookItem: ['title', 'author', 'status', 'currentPage', 'totalPages', 'notes'],
  movieItem: ['title', 'genre', 'status', 'rating'],
  financeTransaction: ['title', 'amount', 'type', 'category', 'date'],
  wishlistItem: ['name', 'category', 'priority', 'price', 'savedAmount', 'purchased'],
  monthlyGoal: ['title', 'category', 'currentValue', 'targetValue', 'unit'],
  futurePlan: ['title', 'horizon', 'progressPct', 'milestonesJson'],
  ideaNote: ['title', 'category', 'status', 'details'],
  achievement: ['title', 'category', 'xp', 'unlockedAt'],
  pomodoroSession: ['durationMins', 'mode', 'linkedModule', 'linkedItemId'],
};

// Intelligently normalize payload so frontend keys seamlessly map to database schema
function normalizePayload(modelKey: string, raw: any) {
  const data: any = { ...raw };

  if (modelKey === 'mealItem') {
    if (data.protein !== undefined && data.proteinG === undefined) data.proteinG = Math.round(Number(data.protein) || 0);
    if (data.carbs !== undefined && data.carbsG === undefined) data.carbsG = Math.round(Number(data.carbs) || 0);
    if (data.fats !== undefined && data.fatG === undefined) data.fatG = Math.round(Number(data.fats) || 0);
    if (data.calories !== undefined) data.calories = Math.round(Number(data.calories) || 0);
    if (data.ingredients !== undefined && data.ingredientsJson === undefined) {
      data.ingredientsJson = typeof data.ingredients === 'string' ? data.ingredients : JSON.stringify(data.ingredients);
    }
  }

  if (modelKey === 'groceryItem') {
    if (data.estimatedPrice !== undefined && data.price === undefined) data.price = Number(data.estimatedPrice) || 0;
    if (data.completed !== undefined && data.checked === undefined) data.checked = Boolean(data.completed);
    if (data.price !== undefined) data.price = Number(data.price) || 0;
  }

  if (modelKey === 'studySubject') {
    if (data.name && !data.subject) data.subject = data.name;
    if (data.targetDate && !data.examDate) data.examDate = data.targetDate;
    if (data.pomodorosLogged !== undefined && data.hoursLogged === undefined) data.hoursLogged = Number(data.pomodorosLogged) || 0;
  }

  if (modelKey === 'skillRoadmap') {
    if (data.progress !== undefined && data.progressPct === undefined) data.progressPct = Math.round(Number(data.progress) || 0);
    if (data.level && !data.type) data.type = data.level;
    if (data.targetMilestone && !data.targetDate) data.targetDate = data.targetMilestone;
  }

  if (modelKey === 'bookItem') {
    if (data.progressPages !== undefined && data.currentPage === undefined) data.currentPage = Math.round(Number(data.progressPages) || 0);
    if (data.totalPages !== undefined) data.totalPages = Math.round(Number(data.totalPages) || 300);
  }

  if (modelKey === 'movieItem') {
    if (data.type && !data.genre) data.genre = data.type;
    if (data.genre === undefined && Array.isArray(data.genres) && data.genres.length > 0) {
      data.genre = data.genres.join(', ');
    }
    if (data.rating !== undefined) data.rating = Math.round(Number(data.rating) || 5);
  }

  if (modelKey === 'financeTransaction') {
    if (data.description && !data.title) data.title = data.description;
    if (data.amount !== undefined) data.amount = Number(data.amount) || 0;
  }

  if (modelKey === 'wishlistItem') {
    if (data.estimatedPrice !== undefined && data.price === undefined) data.price = Number(data.estimatedPrice) || 0;
    if (data.availableAmount !== undefined && data.savedAmount === undefined) data.savedAmount = Number(data.availableAmount) || 0;
    if (data.urgency !== undefined && data.priority === undefined) data.priority = String(data.urgency);
    if (data.price !== undefined) data.price = Number(data.price) || 0;
    if (data.savedAmount !== undefined) data.savedAmount = Number(data.savedAmount) || 0;
  }

  if (modelKey === 'monthlyGoal') {
    if (data.progress !== undefined && data.currentValue === undefined) data.currentValue = Number(data.progress) || 0;
    if (data.target && data.targetValue === undefined) data.targetValue = Number(data.target) || 100;
  }

  if (modelKey === 'futurePlan') {
    if (data.vision && !data.title) data.title = data.vision;
    if (data.timeframe && !data.horizon) data.horizon = data.timeframe;
    if (data.milestones && !data.milestonesJson) {
      data.milestonesJson = typeof data.milestones === 'string' ? data.milestones : JSON.stringify(data.milestones);
    }
  }

  if (modelKey === 'ideaNote') {
    if (data.content && !data.details) data.details = data.content;
    if (data.tags && !data.category) data.category = data.tags;
  }

  if (modelKey === 'habit') {
    if (data.mon !== undefined || data.tue !== undefined) {
      const daysArr = [
        Boolean(data.mon),
        Boolean(data.tue),
        Boolean(data.wed),
        Boolean(data.thu),
        Boolean(data.fri),
        Boolean(data.sat),
        Boolean(data.sun),
      ];
      data.daysJson = JSON.stringify(daysArr);
    }
  }

  // Filter to only allowed fields for this model so Prisma never errors
  const allowed = ALLOWED_FIELDS[modelKey] || [];
  const clean: any = {};
  for (const key of allowed) {
    if (data[key] !== undefined) {
      clean[key] = data[key];
    }
  }

  return clean;
}

function formatItemOutput(modelKey: string, item: any) {
  if (!item || typeof item !== 'object') return item;
  const out = { ...item };
  if (modelKey === 'mealItem') {
    out.protein = item.proteinG ?? 0;
    out.carbs = item.carbsG ?? 0;
    out.fats = item.fatG ?? 0;
    out.ingredients = item.ingredientsJson || '';
  } else if (modelKey === 'bookItem') {
    out.progressPages = item.currentPage ?? 0;
  } else if (modelKey === 'movieItem') {
    out.type = item.genre || 'Movie';
  } else if (modelKey === 'groceryItem') {
    out.completed = Boolean(item.checked);
    out.estimatedPrice = item.price ?? 0;
  } else if (modelKey === 'studySubject') {
    out.hours = item.hoursLogged ?? 0;
    out.target = item.targetHours ?? 30;
    out.name = item.subject;
  } else if (modelKey === 'skillRoadmap') {
    out.progress = item.progressPct ?? 0;
  } else if (modelKey === 'futurePlan') {
    out.milestones = item.milestonesJson || '[]';
  } else if (modelKey === 'financeTransaction') {
    out.description = item.title;
  } else if (modelKey === 'wishlistItem') {
    out.availableAmount = item.savedAmount ?? 0;
    out.urgency = item.priority || 'Medium';
  }
  return out;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ module: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName.toLowerCase()];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const delegate = (prisma as any)[modelKey];
    const items = await delegate.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    const formatted = items.map((i: any) => formatItemOutput(modelKey as string, i));
    return NextResponse.json(formatted);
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
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName.toLowerCase()];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const rawData = await req.json();
    const cleanData = normalizePayload(modelKey as string, rawData);
    const delegate = (prisma as any)[modelKey];
    const created = await delegate.create({ data: { ...cleanData, userId: user.id } });

    return NextResponse.json(formatItemOutput(modelKey as string, created), { status: 201 });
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
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName.toLowerCase()];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const body = await req.json();
    const { id, ...rawUpdates } = body;

    if (!id) {
      return NextResponse.json(
        { error: 'Missing item id for update' },
        { status: 400 }
      );
    }

    const cleanUpdates = normalizePayload(modelKey as string, rawUpdates);
    const delegate = (prisma as any)[modelKey];
    const result = await delegate.updateMany({
      where: { id, userId: user.id },
      data: cleanUpdates,
    });
    if (!result.count) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const updated = await delegate.findFirst({ where: { id, userId: user.id } });

    return NextResponse.json(formatItemOutput(modelKey as string, updated));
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
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 });

    const { module: modName } = await params;
    const modelKey = MODEL_MAP[modName.toLowerCase()];

    if (!modelKey || !(modelKey in prisma)) {
      return NextResponse.json(
        { error: `Invalid module name: ${modName}` },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { error: 'Missing item id query parameter' },
        { status: 400 }
      );
    }

    const delegate = (prisma as any)[modelKey];
    await delegate.deleteMany({
      where: { id, userId: user.id },
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to delete item' },
      { status: 500 }
    );
  }
}
