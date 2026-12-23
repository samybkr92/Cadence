'use client';

import { useEffect, useState } from 'react';

export type PlanId = 'basic' | 'student' | 'pro';
export type BillingInterval = 'monthly' | 'annual';
export type BillingCurrency = 'USD' | 'DZD';
export type PaymentMethodId =
  | 'stripe_card'
  | 'paypal'
  | 'usdt_binance'
  | 'edahabia'
  | 'cib'
  | 'baridimob'
  | 'ccp'
  | 'bank_transfer';

export const TRIAL_DAYS = 15;

export interface PaymentMethodInfo {
  id: PaymentMethodId;
  region: 'global' | 'algeria';
  label: string;
  subtitle: string;
  badge: string;
  currency: 'USD' | 'DZD' | 'USD/EUR';
  gateway: 'stripe' | 'chargily' | 'manual';
  instructions?: string;
}

export const PAYMENT_METHODS: PaymentMethodInfo[] = [
  // Global
  {
    id: 'stripe_card',
    region: 'global',
    label: 'Card / Apple Pay / Google Pay',
    subtitle: 'Visa, Mastercard, Amex via Stripe',
    badge: 'Instant',
    currency: 'USD/EUR',
    gateway: 'stripe',
  },
  {
    id: 'paypal',
    region: 'global',
    label: 'PayPal',
    subtitle: 'International PayPal balance or linked card',
    badge: 'Global',
    currency: 'USD',
    gateway: 'manual',
    instructions: 'Send payment to the PayPal address provided by the workspace owner and enter your PayPal transaction ID below.',
  },
  {
    id: 'usdt_binance',
    region: 'global',
    label: 'Binance Pay / USDT (TRC20)',
    subtitle: 'Popular low-fee crypto option worldwide',
    badge: 'Crypto',
    currency: 'USD',
    gateway: 'manual',
    instructions: 'Transfer the exact USD equivalent via Binance Pay or USDT (TRC20), then paste your TxID or Order ID below.',
  },
  // Algeria
  {
    id: 'edahabia',
    region: 'algeria',
    label: 'Edahabia (Algérie Poste)',
    subtitle: 'Online DZD payment via Chargily Pay / SATIM',
    badge: 'Instant DZD',
    currency: 'DZD',
    gateway: 'chargily',
  },
  {
    id: 'cib',
    region: 'algeria',
    label: 'CIB Card (Interbank)',
    subtitle: 'All Algerian bank cards via Chargily Pay / SATIM',
    badge: 'Instant DZD',
    currency: 'DZD',
    gateway: 'chargily',
  },
  {
    id: 'baridimob',
    region: 'algeria',
    label: 'BaridiMob / Baridi Pay',
    subtitle: 'Instant RIP transfer or QR payment via Algérie Poste',
    badge: 'DZ Mobile',
    currency: 'DZD',
    gateway: 'manual',
    instructions: 'Send the DZD amount to the owner RIP (007 99999 0000000000 XX — configure in env) via BaridiMob, then submit your transfer reference.',
  },
  {
    id: 'ccp',
    region: 'algeria',
    label: 'CCP Postal Transfer',
    subtitle: 'Virement / versement CCP at any post office',
    badge: 'Algérie Poste',
    currency: 'DZD',
    gateway: 'manual',
    instructions: 'Complete your CCP transfer and paste your receipt number / operation reference below for manual verification.',
  },
  {
    id: 'bank_transfer',
    region: 'algeria',
    label: 'Bank Transfer (Virement)',
    subtitle: 'BNA, BEA, CPA, BADR, AGB, Société Générale DZ',
    badge: 'Bank',
    currency: 'DZD',
    gateway: 'manual',
    instructions: 'Transfer the plan amount to the configured Algerian bank account and submit your transfer reference number.',
  },
];

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPriceUsd: number;
  annualPriceUsd: number;
  monthlyPriceDzd: number;
  annualPriceDzd: number;
  highlight?: boolean;
  badge?: string;
  features: string[];
  limits: {
    maxSubjects: number;
    maxCustomPages: number;
    allThemes: boolean;
    csvExport: boolean;
    pdfReport: boolean;
    studyPlanGenerator: boolean;
    socialChallenges: boolean;
    cloudSync: boolean;
  };
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  basic: {
    id: 'basic',
    name: 'Basic',
    tagline: 'Simple personal planning after your 15-day trial.',
    monthlyPriceUsd: 1,
    annualPriceUsd: 10,
    monthlyPriceDzd: 150,
    annualPriceDzd: 1500,
    badge: '15d Trial',
    features: [
      '15-day free trial — cancel anytime',
      'All core modules (Tasks, Habits, Goals, Budget, Study, Gym, Meals)',
      'Up to 5 Study subject boards & 5 custom pages',
      'Profile page, avatar, banner & activity heatmap',
      'Cloud sync across devices & JSON backups',
    ],
    limits: {
      maxSubjects: 5,
      maxCustomPages: 5,
      allThemes: false,
      csvExport: false,
      pdfReport: false,
      studyPlanGenerator: false,
      socialChallenges: true,
      cloudSync: true,
    },
  },
  student: {
    id: 'student',
    name: 'Student',
    tagline: 'Built for university semesters & exam season.',
    monthlyPriceUsd: 4,
    annualPriceUsd: 36,
    monthlyPriceDzd: 600,
    annualPriceDzd: 5400,
    badge: 'Best Value',
    features: [
      '15-day free trial — cancel anytime',
      'Everything in Basic',
      'Unlimited Study subject boards & chapters',
      'Auto-plan spaced repetition exam schedule',
      'Friends circle, group challenges & leaderboard',
      'All 16 Studio themes & Weekly Review PDF',
    ],
    limits: {
      maxSubjects: Infinity,
      maxCustomPages: 15,
      allThemes: true,
      csvExport: true,
      pdfReport: true,
      studyPlanGenerator: true,
      socialChallenges: true,
      cloudSync: true,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    tagline: 'The complete personal operating system.',
    monthlyPriceUsd: 8,
    annualPriceUsd: 69,
    monthlyPriceDzd: 1200,
    annualPriceDzd: 10200,
    highlight: true,
    badge: 'Most Popular',
    features: [
      '15-day free trial — cancel anytime',
      'Everything in Student',
      'Unlimited custom pages, Notion blocks & saved themes',
      'Full CSV exports (Tasks, Habits, Goals, Budget, Study) & PDF reports',
      'Custom wallpaper, custom CSS & full appearance studio',
      'Priority sync & early access to AI syllabus import',
    ],
    limits: {
      maxSubjects: Infinity,
      maxCustomPages: Infinity,
      allThemes: true,
      csvExport: true,
      pdfReport: true,
      studyPlanGenerator: true,
      socialChallenges: true,
      cloudSync: true,
    },
  },
};

const PLAN_STORAGE_KEY = 'cadence_plan_state_v2';
export const PLAN_EVENT = 'cadence:plan-change';

export interface ManualPaymentRecord {
  id: string;
  plan: PlanId;
  interval: BillingInterval;
  currency: BillingCurrency;
  method: PaymentMethodId;
  reference: string;
  note?: string;
  submittedAt: string;
  status: 'pending_verification' | 'verified';
}

export interface BillingState {
  plan: PlanId;
  interval: BillingInterval;
  currency: BillingCurrency;
  trialStartedAt: string;
  trialEndsAt: string;
  status: 'trialing' | 'active' | 'pending_payment' | 'expired';
  stripeConfigured: boolean;
  chargilyConfigured: boolean;
  pendingPayments: ManualPaymentRecord[];
}

function makeDefaultTrial(): BillingState {
  const now = new Date();
  const end = new Date(now.getTime() + TRIAL_DAYS * 24 * 60 * 60 * 1000);
  return {
    plan: 'basic',
    interval: 'monthly',
    currency: 'USD',
    trialStartedAt: now.toISOString(),
    trialEndsAt: end.toISOString(),
    status: 'trialing',
    stripeConfigured: false,
    chargilyConfigured: false,
    pendingPayments: [],
  };
}

export function getTrialDaysLeft(state: Pick<BillingState, 'trialEndsAt' | 'status'>): number {
  if (state.status !== 'trialing') return 0;
  const end = new Date(state.trialEndsAt).getTime();
  if (Number.isNaN(end)) return TRIAL_DAYS;
  return Math.max(0, Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000)));
}

export function formatPlanPrice(plan: PlanDefinition, interval: BillingInterval, currency: BillingCurrency): string {
  if (currency === 'DZD') {
    const val = interval === 'annual' ? plan.annualPriceDzd : plan.monthlyPriceDzd;
    return `${val.toLocaleString()} DZD`;
  }
  const val = interval === 'annual' ? plan.annualPriceUsd : plan.monthlyPriceUsd;
  return `$${val}`;
}

export function readStoredPlan(): BillingState {
  try {
    const raw = localStorage.getItem(PLAN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const validPlan: PlanId =
        parsed?.plan === 'pro' ? 'pro' : parsed?.plan === 'student' ? 'student' : 'basic';
      const fallback = makeDefaultTrial();
      return {
        plan: validPlan,
        interval: parsed?.interval === 'annual' ? 'annual' : 'monthly',
        currency: parsed?.currency === 'DZD' ? 'DZD' : 'USD',
        trialStartedAt: parsed?.trialStartedAt || fallback.trialStartedAt,
        trialEndsAt: parsed?.trialEndsAt || fallback.trialEndsAt,
        status: parsed?.status || 'trialing',
        stripeConfigured: Boolean(parsed?.stripeConfigured),
        chargilyConfigured: Boolean(parsed?.chargilyConfigured),
        pendingPayments: Array.isArray(parsed?.pendingPayments) ? parsed.pendingPayments : [],
      };
    }
  } catch {}
  return makeDefaultTrial();
}

export function writeStoredPlan(next: BillingState) {
  try {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(next));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: next }));
  }
}

export function activateTrialPlan(plan: PlanId, interval: BillingInterval, currency: BillingCurrency) {
  const prev = readStoredPlan();
  const next: BillingState = {
    ...prev,
    plan,
    interval,
    currency,
    status: 'trialing',
    trialStartedAt: prev.trialStartedAt || new Date().toISOString(),
    trialEndsAt:
      prev.trialEndsAt && new Date(prev.trialEndsAt).getTime() > Date.now()
        ? prev.trialEndsAt
        : new Date(Date.now() + TRIAL_DAYS * 24 * 60 * 60 * 1000).toISOString(),
  };
  writeStoredPlan(next);
  return next;
}

export function recordManualPayment(input: {
  plan: PlanId;
  interval: BillingInterval;
  currency: BillingCurrency;
  method: PaymentMethodId;
  reference: string;
  note?: string;
}): BillingState {
  const prev = readStoredPlan();
  const record: ManualPaymentRecord = {
    id: `pay_${Date.now().toString(36)}`,
    plan: input.plan,
    interval: input.interval,
    currency: input.currency,
    method: input.method,
    reference: input.reference.trim(),
    note: input.note?.trim(),
    submittedAt: new Date().toISOString(),
    status: 'pending_verification',
  };
  const next: BillingState = {
    ...prev,
    plan: input.plan,
    interval: input.interval,
    currency: input.currency,
    status: 'pending_payment',
    pendingPayments: [record, ...prev.pendingPayments].slice(0, 10),
  };
  writeStoredPlan(next);
  return next;
}

export function usePlan() {
  const [state, setState] = useState<BillingState>(makeDefaultTrial);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const local = readStoredPlan();
    // Ensure trial is persisted on first visit
    try {
      if (!localStorage.getItem(PLAN_STORAGE_KEY)) {
        localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(local));
      }
    } catch {}
    setState(local);

    const onChange = () => setState(readStoredPlan());
    window.addEventListener(PLAN_EVENT, onChange);

    fetch('/api/billing/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setState((prev) => ({
          ...prev,
          stripeConfigured: Boolean(data.stripeConfigured),
          chargilyConfigured: Boolean(data.chargilyConfigured),
        }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => window.removeEventListener(PLAN_EVENT, onChange);
  }, []);

  const planDef = PLANS[state.plan];
  const trialDaysLeft = getTrialDaysLeft(state);

  const startCheckout = async (
    targetPlan: PlanId,
    interval: BillingInterval,
    currency: BillingCurrency,
    method: PaymentMethodId = 'stripe_card'
  ) => {
    const methodInfo = PAYMENT_METHODS.find((m) => m.id === method);

    // Algerian online cards (Edahabia / CIB) -> Chargily Pay v2
    if (methodInfo?.gateway === 'chargily') {
      const res = await fetch('/api/billing/chargily', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: targetPlan, interval, method }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        window.location.href = data.url;
        return { ok: true, mode: 'chargily' as const };
      }
      if (data?.configured === false) {
        activateTrialPlan(targetPlan, interval, 'DZD');
        return { ok: true, mode: 'trial_preview' as const, message: data.message };
      }
      return { ok: false, mode: 'error' as const, message: data?.error || 'Chargily checkout unavailable' };
    }

    // Global cards -> Stripe Checkout with 15-day free trial
    if (methodInfo?.gateway === 'stripe') {
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: targetPlan, interval }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.url) {
        window.location.href = data.url;
        return { ok: true, mode: 'stripe' as const };
      }
      if (data?.configured === false) {
        activateTrialPlan(targetPlan, interval, currency);
        return { ok: true, mode: 'trial_preview' as const, message: data.message };
      }
      return { ok: false, mode: 'error' as const, message: data?.error || 'Could not start Stripe checkout' };
    }

    // Manual method (BaridiMob, CCP, PayPal, USDT, Bank Transfer) -> handled by reference submission form
    return { ok: true, mode: 'manual' as const };
  };

  return {
    ...state,
    planDef,
    trialDaysLeft,
    loading,
    startCheckout,
    activateTrialPlan,
    recordManualPayment,
    setCurrency: (currency: BillingCurrency) => writeStoredPlan({ ...readStoredPlan(), currency }),
  };
}
