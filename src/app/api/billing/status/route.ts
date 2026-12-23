import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const stripeConfigured = Boolean(
    process.env.STRIPE_SECRET_KEY &&
      (process.env.STRIPE_PRICE_PRO_MONTHLY || process.env.STRIPE_PRICE_STUDENT_MONTHLY)
  );

  return NextResponse.json({
    stripeConfigured,
    plan: 'free',
    email: user.email,
  });
}
