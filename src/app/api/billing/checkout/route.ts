import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

const PRICE_ENV: Record<string, string | undefined> = {
  'basic:monthly': process.env.STRIPE_PRICE_BASIC_MONTHLY,
  'basic:annual': process.env.STRIPE_PRICE_BASIC_ANNUAL,
  'student:monthly': process.env.STRIPE_PRICE_STUDENT_MONTHLY,
  'student:annual': process.env.STRIPE_PRICE_STUDENT_ANNUAL,
  'pro:monthly': process.env.STRIPE_PRICE_PRO_MONTHLY,
  'pro:annual': process.env.STRIPE_PRICE_PRO_ANNUAL,
};

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to subscribe.' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const plan =
    body?.plan === 'basic'
      ? 'basic'
      : body?.plan === 'student'
      ? 'student'
      : body?.plan === 'pro'
      ? 'pro'
      : null;
  const interval = body?.interval === 'annual' ? 'annual' : 'monthly';

  if (!plan) {
    return NextResponse.json({ error: 'Invalid plan selected.' }, { status: 400 });
  }

  const secretKey = process.env.STRIPE_SECRET_KEY;
  const priceId = PRICE_ENV[`${plan}:${interval}`];

  if (!secretKey || !priceId) {
    return NextResponse.json({
      configured: false,
      message:
        'Stripe keys are not configured yet — your 15-day free trial is active locally. Add STRIPE_SECRET_KEY and STRIPE_PRICE_* env vars for live card billing.',
    });
  }

  const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const params = new URLSearchParams({
    mode: 'subscription',
    customer_email: user.email,
    'line_items[0][price]': priceId,
    'line_items[0][quantity]': '1',
    'subscription_data[trial_period_days]': '15',
    success_url: `${origin}/app/settings?tab=billing&checkout=success&plan=${plan}`,
    cancel_url: `${origin}/app/settings?tab=billing&checkout=cancelled`,
    'metadata[userId]': user.id,
    'metadata[plan]': plan,
    'metadata[interval]': interval,
  });

  const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  const data = await stripeRes.json().catch(() => ({}));
  if (!stripeRes.ok || !data?.url) {
    return NextResponse.json(
      { error: data?.error?.message || 'Stripe checkout failed.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ configured: true, url: data.url });
}
