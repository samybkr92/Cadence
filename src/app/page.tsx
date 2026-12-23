'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PixelLandingCanvas } from '@/components/canvas/PixelLandingCanvas';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import {
  ArrowRight,
  ArrowDown,
  CheckSquare,
  CalendarCheck,
  GraduationCap,
  Dumbbell,
  Utensils,
  ShoppingCart,
  Wallet,
  Target,
  BookOpen,
  Lightbulb,
  Film,
  Sparkles,
  FileText,
  Lock,
  Download,
  RefreshCw,
  Moon,
  Droplet,
} from 'lucide-react';

const MODULES = [
  { name: 'Tasks', desc: 'List and board, due dates, overdue alerts.', icon: CheckSquare, color: '#60a5fa' },
  { name: 'Habits', desc: 'Colour cards, monthly grids, streaks.', icon: CalendarCheck, color: '#4ade80' },
  { name: 'Study', desc: 'Weekly timetable and subject boards.', icon: GraduationCap, color: '#a78bfa' },
  { name: 'Workouts', desc: 'Splits, sets and body-weight progress.', icon: Dumbbell, color: '#fb7185' },
  { name: 'Meals', desc: 'Weekly plan and macros.', icon: Utensils, color: '#fb923c' },
  { name: 'Groceries', desc: 'Aisle-sorted list, fed from your meals.', icon: ShoppingCart, color: '#facc15' },
  { name: 'Budget', desc: 'Income, spending, categories, charts.', icon: Wallet, color: '#34d399' },
  { name: 'Goals', desc: 'Monthly targets with progress rings.', icon: Target, color: '#fbbf24' },
  { name: 'Reading', desc: 'Your shelf and pages read.', icon: BookOpen, color: '#f472b6' },
  { name: 'Ideas', desc: 'Capture now, sort later.', icon: Lightbulb, color: '#fde047' },
  { name: 'Watchlist', desc: 'Films and shows to watch.', icon: Film, color: '#f87171' },
  { name: 'Wishlist', desc: 'Things you are saving for.', icon: Sparkles, color: '#c084fc' },
];

const TEMPLATES = ['Weekly review', 'Daily journal', 'Trip planner', 'Meeting notes', 'Project', 'Blank page'];

const DEMO_HABITS = [
  { name: 'Sleep', icon: Moon, color: '#8b8cf6' },
  { name: 'Water', icon: Droplet, color: '#60a5fa' },
  { name: 'Train', icon: Dumbbell, color: '#fb7185' },
];

const SWATCHES = ['#4ade80', '#60a5fa', '#a78bfa', '#fb7185', '#fb923c', '#facc15'];
const SHAPES = [
  { label: 'Sharp', r: 6 },
  { label: 'Soft', r: 16 },
  { label: 'Round', r: 28 },
];

function Label({ children }: { children: React.ReactNode }) {
  return <div className="font-mono text-[11px] tracking-[0.25em] uppercase text-zinc-500">{children}</div>;
}

/** A real, clickable mini habit tracker. Nothing is saved; it shows how the app works. */
function TryHabits() {
  const [grid, setGrid] = useState<boolean[][]>(() => DEMO_HABITS.map(() => Array(21).fill(false)));
  const toggle = (h: number, d: number) =>
    setGrid((g) => g.map((row, i) => (i === h ? row.map((v, j) => (j === d ? !v : v)) : row)));
  return (
    <div className="space-y-3">
      {DEMO_HABITS.map((h, hi) => {
        const count = grid[hi].filter(Boolean).length;
        return (
          <div
            key={h.name}
            className="rounded-[22px] p-4 border"
            style={{ background: `linear-gradient(160deg, ${h.color}2a, ${h.color}08 70%)`, borderColor: `${h.color}33` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="flex items-center gap-2 text-sm font-semibold text-white">
                <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${h.color}26`, color: h.color }}>
                  <h.icon className="w-3.5 h-3.5" />
                </span>
                {h.name}
              </span>
              <span className="font-mono text-[11px] text-zinc-400 tabular-nums">{count}/21</span>
            </div>
            <div className="grid grid-cols-[repeat(21,minmax(0,1fr))] gap-0.5 sm:gap-1">
              {grid[hi].map((on, d) => (
                <button
                  key={d}
                  aria-label={`${h.name} day ${d + 1}`}
                  onClick={() => toggle(hi, d)}
                  className="aspect-square rounded-[3px] sm:rounded-[4px] transition hover:scale-110"
                  style={{ background: on ? h.color : 'rgba(255,255,255,0.07)' }}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function TryAppearance() {
  const [color, setColor] = useState(SWATCHES[0]);
  const [shape, setShape] = useState(SHAPES[2]);
  return (
    <div className="grid sm:grid-cols-[1fr_auto] gap-6 items-center">
      <div
        className="p-6 border transition-all duration-300"
        style={{ borderRadius: shape.r, background: `linear-gradient(160deg, ${color}33, ${color}0a 70%)`, borderColor: `${color}44` }}
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-white">Read 30 minutes</span>
          <span className="font-mono text-[11px]" style={{ color }}>12d streak</span>
        </div>
        <div className="mt-4 grid grid-cols-7 gap-1.5">
          {Array.from({ length: 28 }, (_, i) => (
            <span
              key={i}
              className="aspect-square transition-all duration-300"
              style={{ borderRadius: Math.max(3, shape.r / 4), background: (i * 5) % 7 < 4 ? color : 'rgba(255,255,255,0.07)' }}
            />
          ))}
        </div>
        <div className="mt-4 py-2.5 text-center text-sm font-semibold transition-all duration-300" style={{ borderRadius: shape.r / 1.5, background: `${color}40`, color: '#fff' }}>
          Check-in
        </div>
      </div>
      <div className="space-y-5">
        <div>
          <Label>Colour</Label>
          <div className="mt-2 flex gap-2">
            {SWATCHES.map((c) => (
              <button key={c} aria-label={`Colour ${c}`} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full transition ${c === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#040406]' : 'hover:scale-110'}`} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div>
          <Label>Shape</Label>
          <div className="mt-2 flex gap-2">
            {SHAPES.map((s) => (
              <button key={s.label} onClick={() => setShape(s)} className={`px-3 py-2 border text-xs font-mono transition ${s.label === shape.label ? 'border-white/50 text-white bg-white/[0.08]' : 'border-white/10 text-zinc-400 hover:text-white'}`} style={{ borderRadius: s.r / 2 }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="relative w-full bg-[#040406] text-white overflow-x-hidden">
      {/* ------------------------------------------------ Hero (original) */}
      <section className="relative w-full min-h-[100dvh] sm:h-screen overflow-hidden flex items-center justify-center">
        <PixelLandingCanvas isLightMode={false} />

        <nav className="absolute top-0 inset-x-0 z-20 px-4 sm:px-10 h-16 sm:h-20 flex items-center justify-between pointer-events-none">
          <span />
          <div className="flex items-center gap-2 pointer-events-auto">
            <Link href="/pricing" className="px-3 sm:px-4 py-2 font-mono text-xs tracking-widest uppercase text-zinc-300 hover:text-white transition">
              Pricing
            </Link>
            <Link href="/login" className="px-3.5 sm:px-4 py-2 font-mono text-xs tracking-widest uppercase text-zinc-300 hover:text-white transition">
              Log in
            </Link>
            <Link href="/signup" className="px-3.5 sm:px-4 py-2 rounded-xl border border-white/20 bg-black/60 backdrop-blur-md font-mono text-xs tracking-widest uppercase text-white hover:bg-white hover:text-black transition">
              Sign up
            </Link>
          </div>
        </nav>

        <div className="relative z-10 flex flex-col items-center justify-center text-center px-4 sm:px-6 pointer-events-none">
          <div className="pointer-events-auto flex flex-col items-center w-full max-w-5xl">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center mb-6 sm:mb-8 border backdrop-blur-md transition-all shadow-2xl bg-black/70 border-white/20 text-white">
              <CadenceLogo className="w-10 h-10 sm:w-12 sm:h-12" inverted={false} />
            </div>

            <h1 className="text-[10vw] sm:text-7xl lg:text-8xl font-display-modern font-extrabold tracking-tight mb-4 text-white max-w-full text-center leading-none">
              CADENCE
            </h1>

            <p className="text-xs sm:text-sm font-mono tracking-wider sm:tracking-widest uppercase mb-8 sm:mb-10 max-w-sm sm:max-w-xl text-zinc-400 text-balance leading-relaxed">
              Minimalist Personal Operating System &amp; Life Planner
            </p>

            <Link
              href="/app"
              className="group px-7 py-3.5 rounded-2xl bg-white text-black font-semibold text-sm tracking-wide flex items-center gap-3 transition-all hover:bg-zinc-200 hover:scale-[1.02] active:scale-[0.98] shadow-2xl shadow-white/20"
            >
              <span>Enter Workspace</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" strokeWidth={2} />
            </Link>
          </div>
        </div>

        <a href="#inside" className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 sm:gap-2 font-mono text-[10px] tracking-[0.3em] uppercase text-zinc-500 hover:text-white transition">
          Scroll
          <ArrowDown className="w-4 h-4 animate-bounce" />
        </a>
      </section>

      {/* ------------------------------------------------ Try it */}
      <section id="inside" className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        <div>
          <Label>01 / Try it here</Label>
          <h2 className="mt-5 font-display-modern font-extrabold text-4xl sm:text-6xl leading-[0.95] tracking-tight">
            One square
            <br />a day.
          </h2>
          <p className="mt-6 text-zinc-400 max-w-md leading-relaxed text-sm sm:text-base">
            Every habit gets its own colour and a grid for the month. Tap a square when you do it. Streaks and totals count
            themselves. Go on, tap a few.
          </p>
        </div>
        <TryHabits />
      </section>

      {/* ------------------------------------------------ Modules */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <Label>02 / Ready to use</Label>
        <div className="mt-5 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2 className="font-display-modern font-extrabold text-4xl sm:text-6xl leading-[0.95] tracking-tight">
            Twelve spaces.
            <br />
            <span className="text-zinc-600">Zero setup.</span>
          </h2>
          <p className="text-zinc-400 max-w-sm leading-relaxed text-sm sm:text-base">
            Each space is built for one part of life and works the moment you sign up. Hide the ones you don&apos;t need.
          </p>
        </div>
        <div className="mt-10 sm:mt-14 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3">
          {MODULES.map((m, i) => (
            <div
              key={m.name}
              className="group relative rounded-[22px] p-4 sm:p-5 border overflow-hidden transition hover:-translate-y-1"
              style={{ background: `linear-gradient(160deg, ${m.color}22, ${m.color}05 70%)`, borderColor: `${m.color}26` }}
            >
              <div className="flex items-start justify-between">
                <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center" style={{ background: `${m.color}22`, color: m.color }}>
                  <m.icon className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
                <span className="font-mono text-[10px] text-zinc-600">{String(i + 1).padStart(2, '0')}</span>
              </div>
              <div className="mt-4 sm:mt-6 font-semibold text-white text-sm sm:text-base">{m.name}</div>
              <div className="mt-1 text-xs sm:text-sm text-zinc-500 leading-snug">{m.desc}</div>
              <div className="absolute -right-3 -bottom-3 grid grid-cols-4 gap-1 opacity-30 group-hover:opacity-60 transition" aria-hidden>
                {Array.from({ length: 16 }, (_, k) => (
                  <span key={k} className="w-2 h-2 rounded-[2px]" style={{ background: (k + i) % 3 ? m.color : 'transparent' }} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ Make it yours */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
        <div className="order-2 lg:order-1">
          <TryAppearance />
        </div>
        <div className="order-1 lg:order-2">
          <Label>03 / Make it yours</Label>
          <h2 className="mt-5 font-display-modern font-extrabold text-4xl sm:text-6xl leading-[0.95] tracking-tight">
            Your colours.
            <br />
            Your shapes.
          </h2>
          <p className="mt-6 text-zinc-400 max-w-md leading-relaxed text-sm sm:text-base">
            Pick an accent, card shape, card style, background and text size. Rearrange, resize and recolour every dashboard
            widget. Rename any page.
          </p>
          <div className="mt-8">
            <Label>Start a page from a template</Label>
            <div className="mt-3 flex flex-wrap gap-2">
              {TEMPLATES.map((t) => (
                <span key={t} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 bg-white/[0.03] text-xs sm:text-sm text-zinc-300">
                  <FileText className="w-3.5 h-3.5 text-zinc-500" /> {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Private */}
      <section className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28">
        <Label>04 / Yours, privately</Label>
        <div className="mt-8 sm:mt-10 grid sm:grid-cols-2 md:grid-cols-3 gap-3">
          {[
            { icon: RefreshCw, title: 'Saved to your account', body: 'Every change is saved as you go and comes back on any device you log in from.' },
            { icon: Lock, title: 'Locked down', body: 'Passwords are hashed, sessions are secure cookies, and your data is only readable through your account.' },
            { icon: Download, title: 'Always exportable', body: 'Download everything you have put in, as one file, whenever you want.' },
          ].map((f) => (
            <div key={f.title} className="rounded-[22px] p-5 sm:p-6 border border-white/[0.08] bg-white/[0.02]">
              <f.icon className="w-5 h-5 text-zinc-300" />
              <div className="mt-4 sm:mt-5 font-semibold text-white text-sm sm:text-base">{f.title}</div>
              <div className="mt-1.5 text-xs sm:text-sm text-zinc-500 leading-relaxed">{f.body}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ Pricing */}
      <section id="pricing" className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <Label>05 / Plans · 15-day free trial</Label>
        <div className="mt-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-display-modern font-extrabold text-3xl sm:text-5xl leading-[0.95] tracking-tight">
            15 days free.<br />
            <span className="text-zinc-600">Then from $1/mo.</span>
          </h2>
          <Link href="/pricing" className="text-xs font-mono uppercase tracking-widest text-zinc-300 hover:text-white flex items-center gap-1.5">
            See plans &amp; payment methods <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
        <div className="mt-8 grid sm:grid-cols-3 gap-4">
          {[
            { name: 'Basic', price: '$1/mo · 150 DZD', desc: '15-day free trial. All core modules, profile, heatmap, 5 subject boards & cloud sync.' },
            { name: 'Student', price: '$4/mo · 600 DZD', desc: '15-day free trial. Unlimited study boards, auto exam scheduler, friends & challenges.' },
            { name: 'Pro', price: '$8/mo · 1,200 DZD', desc: '15-day free trial. Unlimited everything, full theme studio, CSV/PDF reports & custom CSS.', highlight: true },
          ].map((tier) => (
            <Link
              key={tier.name}
              href="/pricing"
              className={`rounded-[22px] p-6 border transition hover:-translate-y-0.5 ${
                tier.highlight
                  ? 'bg-white/[0.06] border-white/25'
                  : 'bg-white/[0.02] border-white/[0.08] hover:border-white/20'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base font-semibold text-white">{tier.name}</span>
                <span className="font-mono text-xs text-white font-bold">{tier.price}</span>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-zinc-400 leading-relaxed">{tier.desc}</p>
            </Link>
          ))}
        </div>
        <p className="mt-4 text-xs text-zinc-500 font-mono">
          Pay globally (Card · Apple/Google Pay · PayPal · USDT) or locally in Algeria (Edahabia · CIB · BaridiMob · CCP · Bank Transfer).
        </p>
      </section>

      {/* ------------------------------------------------ Final CTA */}
      <section className="relative px-4 sm:px-6 py-20 sm:py-32 text-center overflow-hidden">
        <div className="relative z-10 flex flex-col items-center max-w-5xl mx-auto w-full">
          <h2
            className="font-display-modern font-extrabold tracking-tight sm:tracking-tighter text-[8.5vw] sm:text-6xl md:text-7xl lg:text-8xl leading-none text-transparent select-none max-w-full text-center"
            style={{ WebkitTextStroke: '1px rgba(255,255,255,0.25)' }}
          >
            CADENCE
          </h2>
          <p className="mt-4 font-mono text-xs sm:text-sm tracking-widest uppercase text-zinc-500">Set up in under a minute.</p>
          <Link
            href="/signup"
            className="group mt-8 px-7 py-3.5 rounded-2xl bg-white text-black font-semibold text-sm tracking-wide flex items-center gap-3 transition-all hover:bg-zinc-200 hover:scale-[1.02] shadow-2xl shadow-white/20"
          >
            Create your workspace
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <footer className="max-w-6xl mx-auto px-6 py-10 border-t border-white/[0.06] flex items-center justify-between font-mono text-[11px] tracking-widest uppercase text-zinc-600">
        <span className="flex items-center gap-2">
          <CadenceLogo className="w-4 h-4" inverted={false} /> Cadence
        </span>
        <span>© {new Date().getFullYear()}</span>
      </footer>
    </main>
  );
}
