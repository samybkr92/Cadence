import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const stripeConfigured = Boolean(
    process.env.STRIPE_SECRET_KEY &&
      (process.env.STRIPE_PRICE_BASIC_MONTHLY ||
        process.env.STRIPE_PRICE_PRO_MONTHLY ||
        process.env.STRIPE_PRICE_STUDENT_MONTHLY)
  );
  const chargilyConfigured = Boolean(process.env.CHARGILY_SECRET_KEY);

  return NextResponse.json({
    stripeConfigured,
    chargilyConfigured,
    email: user.email,
  });
}
