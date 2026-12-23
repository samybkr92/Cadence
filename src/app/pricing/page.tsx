'use client';

import React from 'react';
import Link from 'next/link';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import { BillingPanel } from '@/components/billing/BillingPanel';
import { TRIAL_DAYS } from '@/lib/billing';
import { ArrowLeft, Sparkles } from 'lucide-react';

const FAQS = [
  {
    q: 'How does the 15-day free trial work?',
    a: 'Every plan starts with a full 15-day free trial. Explore all features, invite friends, join challenges, and cancel anytime before day 15 if it is not for you.',
  },
  {
    q: 'Can I pay in Algerian Dinars (DZD)?',
    a: 'Yes! Switch the toggle to DZD to pay locally via Edahabia (Algérie Poste), CIB Card (Chargily Pay / SATIM), BaridiMob / Baridi Pay, CCP transfer, or bank transfer.',
  },
  {
    q: 'Which international payment methods are supported?',
    a: 'Global users can pay with Visa, Mastercard, Apple Pay, Google Pay (via Stripe), PayPal, or Binance Pay / USDT (TRC20).',
  },
  {
    q: 'What happens to my data if I stop paying?',
    a: 'Nothing is deleted. Your notes, boards, habits, and budgets remain safe and exportable as JSON or CSV at any time.',
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[var(--ws-bg)] text-white">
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

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/10 text-[11px] font-mono text-zinc-300 uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" /> {TRIAL_DAYS}-Day Free Trial
          </span>
          <h1 className="text-4xl sm:text-6xl font-display-modern font-extrabold tracking-tight leading-none">
            Simple, honest pricing.
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Try everything free for {TRIAL_DAYS} days. Continue on Basic for just <strong className="text-white">$1/mo</strong> (150 DZD), or upgrade for unlimited study boards, friends &amp; challenges, reports, and all Studio themes.
          </p>
        </div>

        <BillingPanel />

        <div className="max-w-3xl mx-auto pt-4 space-y-4">
          <h2 className="text-2xl font-display-modern font-bold text-center">Frequently asked questions</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {FAQS.map((item) => (
              <div key={item.q} className="cad-card p-5 space-y-1.5">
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
