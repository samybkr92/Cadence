import Link from 'next/link';
import { ArrowRight, CheckSquare, CalendarCheck, Dumbbell, Wallet, BookOpen, Target } from 'lucide-react';
import { CadenceLogo } from '@/components/shell/CadenceLogo';

const FEATURES = [
  { name: 'Tasks', desc: 'Plan the day and ship what matters.', icon: CheckSquare, color: '#60a5fa' },
  { name: 'Habits', desc: 'Daily check-ins with streaks you can see.', icon: CalendarCheck, color: '#4ade80' },
  { name: 'Workouts', desc: 'Log sessions and track progress.', icon: Dumbbell, color: '#fb7185' },
  { name: 'Budget', desc: 'Know where every dollar goes.', icon: Wallet, color: '#34d399' },
  { name: 'Reading', desc: 'Keep your shelf and notes in one place.', icon: BookOpen, color: '#f472b6' },
  { name: 'Goals', desc: 'Set monthly targets and hit them.', icon: Target, color: '#fbbf24' },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-black text-white">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[600px]"
        style={{
          background:
            'radial-gradient(60% 60% at 50% 0%, rgba(96,165,250,0.18), transparent 70%), radial-gradient(40% 40% at 80% 10%, rgba(244,114,182,0.12), transparent 70%)',
        }}
      />

      <nav className="relative z-10 max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-white/[0.08] flex items-center justify-center">
            <CadenceLogo className="w-5 h-5 text-white" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">Cadence</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/login" className="px-4 py-2 text-sm text-zinc-300 hover:text-white transition">
            Log in
          </Link>
          <Link href="/signup" className="px-4 py-2 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition">
            Sign up
          </Link>
        </div>
      </nav>

      <section className="relative z-10 max-w-3xl mx-auto px-6 pt-20 sm:pt-28 text-center">
        <h1 className="text-5xl sm:text-7xl font-semibold tracking-tight leading-[1.05]">
          Your whole life,
          <br />
          <span className="text-zinc-500">in one calm workspace.</span>
        </h1>
        <p className="mt-6 text-lg text-zinc-400 max-w-xl mx-auto">
          Tasks, habits, workouts, money and goals, all together and private by default.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3">
          <Link
            href="/signup"
            className="group px-6 py-3 rounded-full bg-white text-black font-semibold text-sm flex items-center gap-2 hover:bg-zinc-200 transition"
          >
            Get started
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </section>

      <section className="relative z-10 max-w-6xl mx-auto px-6 py-24 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FEATURES.map((f) => (
          <div
            key={f.name}
            className="rounded-[24px] p-6 border"
            style={{ background: `linear-gradient(160deg, ${f.color}1c, ${f.color}05 70%)`, borderColor: `${f.color}22` }}
          >
            <span
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `${f.color}22`, color: f.color }}
            >
              <f.icon className="w-5 h-5" />
            </span>
            <div className="mt-5 text-base font-semibold">{f.name}</div>
            <div className="mt-1 text-sm text-zinc-400">{f.desc}</div>
          </div>
        ))}
      </section>

      <footer className="relative z-10 max-w-6xl mx-auto px-6 py-10 border-t border-white/[0.06] text-sm text-zinc-600">
        © {new Date().getFullYear()} Cadence
      </footer>
    </main>
  );
}
