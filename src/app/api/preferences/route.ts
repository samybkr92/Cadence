import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    let pref = await prisma.userPreference.findUnique({
      where: { id: 'default_user' },
    });

    if (!pref) {
      pref = await prisma.userPreference.create({
        data: {
          id: 'default_user',
          wallpaperId: 1,
          landingPolarity: 'dark',
          activeSplitName: 'Push',
          layoutConfigJson: '[]',
          gym30DaysJson: JSON.stringify(
            Array.from({ length: 30 }, (_, i) => (i === 29 ? 'today' : 'rest'))
          ),
        },
      });
    }

    return NextResponse.json(pref);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch preferences' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const updated = await prisma.userPreference.upsert({
      where: { id: 'default_user' },
      update: {
        ...(body.wallpaperId !== undefined && { wallpaperId: body.wallpaperId }),
        ...(body.landingPolarity !== undefined && { landingPolarity: body.landingPolarity }),
        ...(body.activeSplitName !== undefined && { activeSplitName: body.activeSplitName }),
        ...(body.layoutConfigJson !== undefined && { layoutConfigJson: body.layoutConfigJson }),
        ...(body.gym30DaysJson !== undefined && { gym30DaysJson: body.gym30DaysJson }),
      },
      create: {
        id: 'default_user',
        wallpaperId: body.wallpaperId ?? 1,
        landingPolarity: body.landingPolarity ?? 'dark',
        activeSplitName: body.activeSplitName ?? 'Push',
        layoutConfigJson: body.layoutConfigJson ?? '[]',
        gym30DaysJson:
          body.gym30DaysJson ??
          JSON.stringify(
            Array.from({ length: 30 }, (_, i) => (i === 29 ? 'today' : 'rest'))
          ),
      },
    });

    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to update preferences' },
      { status: 500 }
    );
  }
}

