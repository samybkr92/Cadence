'use client';

import { useEffect, useState } from 'react';

export type PlanId = 'free' | 'student' | 'pro';
export type BillingInterval = 'monthly' | 'annual';

export interface PlanDefinition {
  id: PlanId;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number; // total per year
  highlight?: boolean;
  badge?: string;
  features: string[];
  limits: {
    maxSubjects: number; // Infinity for unlimited
    maxCustomPages: number;
    allThemes: boolean;
    csvExport: boolean;
    pdfReport: boolean;
    studyPlanGenerator: boolean;
    cloudSync: boolean;
  };
}

export const PLANS: Record<PlanId, PlanDefinition> = {
  free: {
    id: 'free',
    name: 'Free',
    tagline: 'Everything you need to start organizing.',
    monthlyPrice: 0,
    annualPrice: 0,
    features: [
      'Core workspace (Tasks, Habits, Goals, Budget, Study)',
      'Up to 3 active Study subject boards',
      'Up to 3 custom pages',
      'Default themes & core customization',
      'Manual JSON backup & restore',
    ],
    limits: {
      maxSubjects: 3,
      maxCustomPages: 3,
      allThemes: false,
      csvExport: false,
      pdfReport: false,
      studyPlanGenerator: false,
      cloudSync: true,
    },
  },
  student: {
    id: 'student',
    name: 'Student',
    tagline: 'Built for university semesters & exams.',
    monthlyPrice: 4,
    annualPrice: 36,
    badge: 'Student',
    features: [
      'Everything in Free',
      'Unlimited Study subject boards & chapters',
      'Auto-plan spaced repetition exam schedule',
      'Weekly Review & Printable PDF reports',
      'All 12 Studio themes & custom CSS controls',
    ],
    limits: {
      maxSubjects: Infinity,
      maxCustomPages: 12,
      allThemes: true,
      csvExport: true,
      pdfReport: true,
      studyPlanGenerator: true,
      cloudSync: true,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    tagline: 'The complete personal operating system.',
    monthlyPrice: 8,
    annualPrice: 69,
    highlight: true,
    badge: 'Most Popular',
    features: [
      'Everything in Student',
      'Unlimited custom pages & Notion blocks',
      'CSV exports (Tasks, Budget, Study) & PDF reports',
      'All 12 Studio themes + shareable JSON presets',
      'Priority sync & early access to AI syllabus import',
    ],
    limits: {
      maxSubjects: Infinity,
      maxCustomPages: Infinity,
      allThemes: true,
      csvExport: true,
      pdfReport: true,
      studyPlanGenerator: true,
      cloudSync: true,
    },
  },
};

const PLAN_STORAGE_KEY = 'cadence_plan_state';
export const PLAN_EVENT = 'cadence:plan-change';

export interface BillingState {
  plan: PlanId;
  interval: BillingInterval;
  stripeConfigured: boolean;
  previewMode: boolean;
}

export function readStoredPlan(): BillingState {
  try {
    const raw = localStorage.getItem(PLAN_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.plan === 'free' || parsed.plan === 'student' || parsed.plan === 'pro')) {
        return {
          plan: parsed.plan,
          interval: parsed.interval === 'annual' ? 'annual' : 'monthly',
          stripeConfigured: Boolean(parsed.stripeConfigured),
          previewMode: Boolean(parsed.previewMode),
        };
      }
    }
  } catch {}
  return { plan: 'free', interval: 'monthly', stripeConfigured: false, previewMode: false };
}

export function setPreviewPlan(plan: PlanId, interval: BillingInterval = 'monthly') {
  const next: BillingState = {
    plan,
    interval,
    stripeConfigured: false,
    previewMode: plan !== 'free',
  };
  try {
    localStorage.setItem(PLAN_STORAGE_KEY, JSON.stringify(next));
  } catch {}
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(PLAN_EVENT, { detail: next }));
  }
}

export function usePlan() {
  const [state, setState] = useState<BillingState>({
    plan: 'free',
    interval: 'monthly',
    stripeConfigured: false,
    previewMode: false,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const local = readStoredPlan();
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
          plan: data.stripeConfigured && data.plan ? data.plan : prev.plan,
        }));
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => window.removeEventListener(PLAN_EVENT, onChange);
  }, []);

  const planDef = PLANS[state.plan];

  const startCheckout = async (targetPlan: PlanId, interval: BillingInterval) => {
    if (targetPlan === 'free') {
      setPreviewPlan('free', interval);
      return { ok: true, mode: 'local' as const };
    }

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
      // Allow testing Pro UI immediately when Stripe keys are not yet connected
      setPreviewPlan(targetPlan, interval);
      return { ok: true, mode: 'preview' as const, message: data.message };
    }

    return { ok: false, mode: 'error' as const, message: data?.error || 'Could not start checkout' };
  };

  return {
    ...state,
    planDef,
    loading,
    startCheckout,
    setPreviewPlan,
  };
}
