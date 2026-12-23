import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

const DZD_AMOUNTS: Record<string, number> = {
  'basic:monthly': 150,
  'basic:annual': 1500,
  'student:monthly': 600,
  'student:annual': 5400,
  'pro:monthly': 1200,
  'pro:annual': 10200,
};

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Please sign in to pay with Edahabia or CIB.' }, { status: 401 });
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
  const method = body?.method === 'cib' ? 'cib' : 'edahabia';

  if (!plan) {
    return NextResponse.json({ error: 'Invalid plan selected.' }, { status: 400 });
  }

  const secretKey = process.env.CHARGILY_SECRET_KEY;
  if (!secretKey) {
    return NextResponse.json({
      configured: false,
      message:
        'Chargily Pay is not configured yet — your 15-day free trial is active locally. Add CHARGILY_SECRET_KEY to accept live Edahabia & CIB payments in DZD.',
    });
  }

  const baseUrl = secretKey.startsWith('test_sk_')
    ? 'https://pay.chargily.net/test/api/v2/checkouts'
    : 'https://pay.chargily.net/api/v2/checkouts';
  const origin = req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const amount = DZD_AMOUNTS[`${plan}:${interval}`];

  const chargilyRes = await fetch(baseUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount,
      currency: 'dzd',
      payment_method: method,
      success_url: `${origin}/app/settings?tab=billing&checkout=success&plan=${plan}`,
      failure_url: `${origin}/app/settings?tab=billing&checkout=cancelled`,
      description: `Cadence ${plan.toUpperCase()} (${interval}) — includes 15-day trial`,
      metadata: {
        userId: user.id,
        email: user.email,
        plan,
        interval,
      },
    }),
  });

  const data = await chargilyRes.json().catch(() => ({}));
  if (!chargilyRes.ok || !data?.checkout_url) {
    return NextResponse.json(
      { error: data?.message || 'Chargily Pay checkout failed.' },
      { status: 500 }
    );
  }

  return NextResponse.json({ configured: true, url: data.checkout_url });
}
