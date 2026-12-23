'use client';

import React, { useState } from 'react';
import {
  Check,
  CreditCard,
  Globe2,
  Landmark,
  Smartphone,
  Sparkles,
  Clock,
  X,
  Copy,
  CheckCircle2,
  Wallet,
} from 'lucide-react';
import {
  PLANS,
  PAYMENT_METHODS,
  TRIAL_DAYS,
  formatPlanPrice,
  usePlan,
  type BillingCurrency,
  type BillingInterval,
  type PaymentMethodId,
  type PlanId,
} from '@/lib/billing';

export function BillingPanel({ compact = false }: { compact?: boolean }) {
  const {
    plan: currentPlan,
    interval: savedInterval,
    currency: savedCurrency,
    status,
    trialDaysLeft,
    stripeConfigured,
    chargilyConfigured,
    pendingPayments,
    startCheckout,
    activateTrialPlan,
    recordManualPayment,
    setCurrency,
  } = usePlan();

  const [interval, setInterval] = useState<BillingInterval>(savedInterval || 'monthly');
  const [currency, setLocalCurrency] = useState<BillingCurrency>(savedCurrency || 'USD');
  const [checkoutPlan, setCheckoutPlan] = useState<PlanId | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodId>('edahabia');
  const [regionFilter, setRegionFilter] = useState<'all' | 'algeria' | 'global'>('all');
  const [reference, setReference] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  const handleCurrency = (c: BillingCurrency) => {
    setLocalCurrency(c);
    setCurrency(c);
    if (c === 'DZD') setSelectedMethod('edahabia');
    else setSelectedMethod('stripe_card');
  };

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 4000);
  };

  const visibleMethods =
    regionFilter === 'all' ? PAYMENT_METHODS : PAYMENT_METHODS.filter((m) => m.region === regionFilter);

  const activeMethodObj = PAYMENT_METHODS.find((m) => m.id === selectedMethod) || PAYMENT_METHODS[0];

  const handleConfirmPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutPlan) return;

    setBusy(true);
    try {
      if (activeMethodObj.gateway === 'manual') {
        if (!reference.trim()) {
          flash('Please enter your transfer reference / transaction ID.');
          setBusy(false);
          return;
        }
        recordManualPayment({
          plan: checkoutPlan,
          interval,
          currency,
          method: selectedMethod,
          reference: reference.trim(),
          note: note.trim(),
        });
        setReference('');
        setNote('');
        setCheckoutPlan(null);
        flash(`Payment submitted for verification (${activeMethodObj.label}). Thank you!`);
        return;
      }

      const res = await startCheckout(checkoutPlan, interval, currency, selectedMethod);
      if (res.mode === 'trial_preview') {
        setCheckoutPlan(null);
        flash(res.message || `15-day free trial activated for ${PLANS[checkoutPlan].name}!`);
      } else if (!res.ok) {
        flash(res.message || 'Please sign in first to complete checkout.');
      }
    } catch {
      flash('Checkout request failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 15-Day Free Trial Banner */}
      <div className="cad-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 border border-amber-400/25 bg-gradient-to-r from-amber-500/10 via-transparent to-violet-500/10">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">
              {status === 'trialing'
                ? `${trialDaysLeft} day${trialDaysLeft === 1 ? '' : 's'} left in your ${TRIAL_DAYS}-day free trial`
                : status === 'pending_payment'
                ? `Payment pending verification · ${PLANS[currentPlan].name} plan`
                : `Active plan: ${PLANS[currentPlan].name}`}
            </div>
            <div className="text-xs text-zinc-400">
              No free tier — start with a full {TRIAL_DAYS}-day free trial, then Basic from just $1/mo (150 DZD/mo).
            </div>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-white/[0.08] border border-white/10 text-[11px] font-mono text-zinc-200">
          {TRIAL_DAYS} days free · Cancel anytime
        </span>
      </div>

      {/* Controls: Interval + USD / DZD */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-xl bg-black/40 border border-white/[0.08] text-xs">
          <button
            type="button"
            onClick={() => setInterval('monthly')}
            className={`px-3.5 py-1.5 rounded-lg transition ${interval === 'monthly' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setInterval('annual')}
            className={`px-3.5 py-1.5 rounded-lg transition flex items-center gap-1.5 ${interval === 'annual' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
          >
            Annual
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">-28%</span>
          </button>
        </div>

        <div className="inline-flex items-center p-1 rounded-xl bg-black/40 border border-white/[0.08] text-xs">
          <button
            type="button"
            onClick={() => handleCurrency('USD')}
            className={`px-3 py-1.5 rounded-lg transition ${currency === 'USD' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
          >
            USD ($)
          </button>
          <button
            type="button"
            onClick={() => handleCurrency('DZD')}
            className={`px-3 py-1.5 rounded-lg transition ${currency === 'DZD' ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
          >
            DZD (DA · Algeria)
          </button>
        </div>
      </div>

      {notice && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-xs text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* 3 Plan Cards: Basic ($1), Student ($4), Pro ($8) */}
      <div className={`grid grid-cols-1 ${compact ? 'md:grid-cols-3' : 'md:grid-cols-3'} gap-4`}>
        {(['basic', 'student', 'pro'] as PlanId[]).map((pid) => {
          const p = PLANS[pid];
          const isCurrent = currentPlan === pid;
          return (
            <div
              key={pid}
              className={`cad-card p-5 sm:p-6 border flex flex-col justify-between gap-5 ${
                p.highlight ? 'border-white/35 bg-white/[0.06]' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white">{p.name}</h3>
                  {p.badge && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30 font-semibold uppercase">
                      {p.badge}
                    </span>
                  )}
                </div>

                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-bold text-white tabular-nums">
                      {formatPlanPrice(p, interval, currency)}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono">
                      {interval === 'annual' ? '/year' : '/month'}
                    </span>
                  </div>
                  <div className="text-[11px] text-emerald-400 mt-0.5 font-medium">
                    Starts with {TRIAL_DAYS} days free
                  </div>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed">{p.tagline}</p>

                <ul className="space-y-2 pt-2 border-t border-white/[0.06]">
                  {p.features.map((f) => (
                    <li key={f} className="text-xs text-zinc-300 flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutPlan(pid);
                    setSelectedMethod(currency === 'DZD' ? 'edahabia' : 'stripe_card');
                  }}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold transition ${
                    p.highlight
                      ? 'bg-white text-black hover:bg-zinc-200'
                      : 'bg-white/[0.1] text-white hover:bg-white/[0.18]'
                  }`}
                >
                  {isCurrent && status === 'trialing'
                    ? `Pay / Keep ${p.name}`
                    : `Start ${TRIAL_DAYS}d trial · ${p.name}`}
                </button>
                {!isCurrent && (
                  <button
                    type="button"
                    onClick={() => {
                      activateTrialPlan(pid, interval, currency);
                      flash(`Switched 15-day trial preview to ${p.name}.`);
                    }}
                    className="w-full py-1.5 text-[11px] text-zinc-500 hover:text-zinc-200 transition"
                  >
                    Switch trial preview to {p.name}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Supported Payment Methods Showcase (Global + Algeria) */}
      <div className="cad-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Accepted Payment Methods — Algeria &amp; Worldwide
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Pay locally in DZD with Edahabia, CIB, BaridiMob &amp; CCP, or globally with Visa/Mastercard, PayPal &amp; USDT.
            </p>
          </div>
          <div className="flex gap-1 bg-black/30 p-1 rounded-xl border border-white/[0.06] text-[11px]">
            {([['all', 'All'], ['algeria', 'Algeria (DZD)'], ['global', 'Global (USD)']] as const).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setRegionFilter(id)}
                className={`px-2.5 py-1 rounded-lg transition ${regionFilter === id ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {visibleMethods.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSelectedMethod(m.id);
                setCheckoutPlan(currentPlan);
              }}
              className="p-3 rounded-2xl bg-black/25 border border-white/[0.07] hover:border-white/25 transition text-left space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-300">
                  {m.id === 'baridimob' ? (
                    <Smartphone className="w-4 h-4 text-amber-400" />
                  ) : m.id === 'ccp' || m.id === 'bank_transfer' ? (
                    <Landmark className="w-4 h-4 text-emerald-400" />
                  ) : m.id === 'usdt_binance' ? (
                    <Wallet className="w-4 h-4 text-yellow-400" />
                  ) : m.region === 'global' ? (
                    <Globe2 className="w-4 h-4 text-sky-400" />
                  ) : (
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                  )}
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.07] text-zinc-300">
                  {m.badge}
                </span>
              </div>
              <div className="text-xs font-semibold text-white">{m.label}</div>
              <div className="text-[11px] text-zinc-500 leading-snug">{m.subtitle}</div>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 pt-2 border-t border-white/[0.06] text-[11px] text-zinc-500">
          <span>Stripe (Global): <strong className={stripeConfigured ? 'text-emerald-400' : 'text-amber-400'}>{stripeConfigured ? 'Live' : 'Preview mode'}</strong></span>
          <span>Chargily Pay (Edahabia / CIB): <strong className={chargilyConfigured ? 'text-emerald-400' : 'text-amber-400'}>{chargilyConfigured ? 'Live' : 'Preview mode'}</strong></span>
          <span>Manual transfers (BaridiMob / CCP / PayPal / USDT): <strong className="text-emerald-400">Ready</strong></span>
        </div>
      </div>

      {/* Pending Manual Transfers */}
      {pendingPayments.length > 0 && (
        <div className="cad-card p-4 space-y-2">
          <h4 className="text-xs font-semibold text-white">Submitted payments</h4>
          <div className="space-y-1.5">
            {pendingPayments.map((rec) => (
              <div key={rec.id} className="flex flex-wrap items-center justify-between gap-2 text-xs p-2.5 rounded-xl bg-black/25 border border-white/[0.06]">
                <span className="text-zinc-200 font-medium">
                  {PLANS[rec.plan].name} ({rec.interval}) · {PAYMENT_METHODS.find((m) => m.id === rec.method)?.label || rec.method}
                </span>
                <span className="text-zinc-500 font-mono text-[11px]">Ref: {rec.reference}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 text-[10px] border border-amber-500/25">
                  Pending verification
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutPlan && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCheckoutPlan(null)}
        >
          <form
            onSubmit={handleConfirmPayment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[24px] bg-[#0f0f15] border border-white/15 p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/[0.08]">
              <div>
                <h3 className="text-base font-semibold text-white">
                  {PLANS[checkoutPlan].name} Plan — {formatPlanPrice(PLANS[checkoutPlan], interval, currency)}/{interval === 'annual' ? 'yr' : 'mo'}
                </h3>
                <p className="text-xs text-emerald-400 mt-0.5">Includes {TRIAL_DAYS}-day free trial</p>
              </div>
              <button type="button" onClick={() => setCheckoutPlan(null)} className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-zinc-400 font-medium">Choose payment method</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PAYMENT_METHODS.map((m) => (
                  <button
                    type="button"
                    key={m.id}
                    onClick={() => {
                      setSelectedMethod(m.id);
                      if (m.region === 'algeria') handleCurrency('DZD');
                      else handleCurrency('USD');
                    }}
                    className={`p-2.5 rounded-xl border text-left transition ${
                      selectedMethod === m.id
                        ? 'border-white/50 bg-white/[0.1] text-white'
                        : 'border-white/[0.07] bg-black/25 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 text-xs font-semibold text-white">
                      <span className="truncate">{m.label}</span>
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-300 shrink-0">{m.currency}</span>
                    </div>
                    <div className="text-[10px] text-zinc-500 mt-0.5 truncate">{m.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>

            {activeMethodObj.gateway === 'manual' && (
              <div className="space-y-3 p-3.5 rounded-xl bg-amber-500/[0.06] border border-amber-500/20 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-amber-200 leading-relaxed">{activeMethodObj.instructions}</p>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(activeMethodObj.instructions || '').catch(() => {});
                      flash('Instructions copied');
                    }}
                    className="p-1.5 rounded-lg bg-white/10 text-white shrink-0"
                    title="Copy instructions"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <label className="block space-y-1">
                  <span className="text-zinc-300">Transaction / Receipt / TxID Reference *</span>
                  <input
                    required
                    value={reference}
                    onChange={(e) => setReference(e.target.value)}
                    placeholder="e.g. BRM-982341 / PayPal ID / TxID..."
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-zinc-400">Note (optional)</span>
                  <input
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Phone or email used for payment..."
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-white focus:outline-none"
                  />
                </label>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-white/[0.08]">
              <button type="button" onClick={() => setCheckoutPlan(null)} className="px-4 py-2 rounded-xl text-xs text-zinc-400 hover:text-white">
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 rounded-xl bg-white text-black text-xs font-semibold hover:bg-zinc-200 transition disabled:opacity-50"
              >
                {busy
                  ? 'Processing…'
                  : activeMethodObj.gateway === 'manual'
                  ? 'Submit payment reference'
                  : `Continue with ${activeMethodObj.label}`}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
