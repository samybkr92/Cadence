'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import { PLANS, usePlan, type BillingInterval, type PlanId } from '@/lib/billing';
import { ArrowLeft, Check, Sparkles } from 'lucide-react';

const FAQS = [
  {
    q: 'Can I use Cadence for free forever?',
    a: 'Yes. The Free plan includes all core modules (Tasks, Habits, Goals, Budget, Study, Workouts, Meals, Reading, Ideas, Watchlist) with up to 3 subject boards and 3 custom pages.',
  },
  {
    q: 'What unlocks when I upgrade to Student or Pro?',
    a: 'Unlimited Study subject boards, the Auto-plan spaced repetition exam scheduler, Weekly Review & printable PDF reports, CSV exports, all 12 Studio themes, and priority sync.',
  },
  {
    q: 'How does billing work?',
    a: 'Cancel anytime from Settings → Plan & Billing. Annual plans save up to 28% compared to paying monthly. When Stripe keys are configured, checkout is handled securely by Stripe.',
  },
  {
    q: 'What happens to my data if I downgrade?',
    a: 'Nothing is ever deleted. Your notes, boards, habits, and budgets stay safely stored and exportable as JSON whenever you want.',
  },
];

export default function PricingPage() {
  const { plan: currentPlan, stripeConfigured, startCheckout } = usePlan();
  const [interval, setInterval] = useState<BillingInterval>('annual');
  const [busy, setBusy] = useState<PlanId | null>(null);
  const [notice, setNotice] = useState('');

  const handleSelect = async (pid: PlanId) => {
    setBusy(pid);
    setNotice('');
    try {
      const res = await startCheckout(pid, interval);
      if (res.mode === 'preview') {
        setNotice(`Preview mode activated for ${PLANS[pid].name}. Open your workspace to explore Pro features!`);
      } else if (res.mode === 'local') {
        setNotice('Switched back to the Free plan.');
      } else if (!res.ok) {
        setNotice(res.message || 'Sign in first to upgrade your account.');
      }
    } catch {
      setNotice('Please sign in first to start a subscription.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <main className="min-h-screen bg-[#040406] text-white">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-sm font-semibold text-white">
          <CadenceLogo className="w-6 h-6" inverted={false} />
          <span>Cadence</span>
        </Link>
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs font-mono text-zinc-400 hover:text-white flex items-center gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Home
          </Link>
          <Link href="/app" className="px-4 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition">
            Open Workspace
          </Link>
        </div>
      </nav>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-20 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-mono text-zinc-300 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Simple Pricing
          </span>
          <h1 className="text-4xl sm:text-6xl font-display-modern font-extrabold tracking-tight leading-none">
            Built for daily focus.
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Start free with every life tracker. Upgrade to Student or Pro for unlimited study boards, automated exam review plans, Weekly Review PDF/CSV reports, and the full Studio theme engine.
          </p>

          <div className="inline-flex items-center p-1 rounded-2xl bg-white/[0.04] border border-white/10 text-xs mt-2">
            <button
              type="button"
              onClick={() => setInterval('monthly')}
              className={`px-4 py-2 rounded-xl transition ${interval === 'monthly' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval('annual')}
              className={`px-4 py-2 rounded-xl transition flex items-center gap-1.5 ${interval === 'annual' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
            >
              Annual
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                Save 28%
              </span>
            </button>
          </div>

          {notice && (
            <div className="max-w-lg mx-auto px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-xs text-emerald-300">
              {notice}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {(['free', 'student', 'pro'] as PlanId[]).map((pid) => {
            const p = PLANS[pid];
            const isCurrent = currentPlan === pid;
            const price = interval === 'annual' ? p.annualPrice : p.monthlyPrice;
            return (
              <div
                key={pid}
                className={`rounded-[26px] p-6 sm:p-7 border flex flex-col justify-between gap-6 ${
                  p.highlight
                    ? 'bg-gradient-to-b from-white/[0.08] to-white/[0.02] border-white/30 shadow-2xl shadow-white/5'
                    : 'bg-white/[0.02] border-white/[0.08]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-white">{p.name}</h2>
                    {p.badge && (
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 font-semibold uppercase tracking-wide">
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-bold text-white tabular-nums">${price}</span>
                    <span className="text-xs text-zinc-500 font-mono">
                      {price === 0 ? 'forever' : interval === 'annual' ? '/year' : '/month'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed">{p.tagline}</p>

                  <ul className="space-y-2.5 pt-3 border-t border-white/[0.06]">
                    {p.features.map((f) => (
                      <li key={f} className="text-xs text-zinc-300 flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={busy !== null || isCurrent}
                  onClick={() => handleSelect(pid)}
                  className={`w-full py-3 rounded-2xl text-sm font-semibold transition ${
                    isCurrent
                      ? 'bg-white/[0.08] text-zinc-400 cursor-default'
                      : p.highlight
                      ? 'bg-white text-black hover:bg-zinc-200'
                      : 'bg-white/[0.1] text-white hover:bg-white/[0.18]'
                  }`}
                >
                  {isCurrent
                    ? 'Current plan'
                    : busy === pid
                    ? 'Starting…'
                    : pid === 'free'
                    ? 'Get started free'
                    : stripeConfigured
                    ? `Subscribe to ${p.name}`
                    : `Try ${p.name} preview`}
                </button>
              </div>
            );
          })}
        </div>

        <div className="max-w-3xl mx-auto pt-6 space-y-4">
          <h2 className="text-2xl font-display-modern font-bold text-center">Frequently asked questions</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-2xl p-5 bg-white/[0.02] border border-white/[0.08] space-y-1.5">
                <div className="text-sm font-semibold text-white">{item.q}</div>
                <p className="text-xs text-zinc-400 leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
