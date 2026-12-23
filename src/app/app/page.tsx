'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  CheckSquare,
  CalendarCheck,
  Wallet,
  Target,
  BookOpen,
  GraduationCap,
  Timer,
  StickyNote,
  BarChart3,
  Sun,
  Moon,
  Sunrise,
  Play,
  Pause,
  RotateCcw,
  Check,
  Plus,
  ArrowRight,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Maximize2,
  Palette,
  type LucideIcon,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { useHabits, iconFor } from '@/lib/habits';
import { useTimetable, todayName } from '@/lib/timetable';
import { useCurrency } from '@/context/CurrencyContext';
import { PageCover } from '@/components/notion/PageCover';
import { useUser, displayName } from '@/context/UserContext';
import { localDateKey, localYearMonth, parseLocalDate } from '@/lib/dates';
import { useAppearance } from '@/lib/appearance';

/* ------------------------------------------------------------------ data */

type Status = 'To do' | 'In progress' | 'Done';
interface Todo { id: string; title: string; tag: Status; dueDate: string }
interface Tx { id: string; description: string; amount: number; type: 'Expense' | 'Income'; category: string; date: string }
interface Goal { id: string; title: string; currentValue: number; targetValue: number; unit: string }
interface Book { id: string; title: string; author: string; status: string; progressPages: number; totalPages: number }

const normTodo = (r: any): Todo => ({
  id: r.id,
  title: r.title || 'Untitled task',
  tag: r.tag === 'Done' || r.completed === true ? 'Done' : r.tag === 'In progress' ? 'In progress' : 'To do',
  dueDate: r.dueDate || '',
});
const normTx = (r: any): Tx => ({
  id: r.id,
  description: r.description || r.title || '',
  amount: Math.max(0, Number(r.amount) || 0),
  type: r.type === 'Income' ? 'Income' : 'Expense',
  category: r.category || 'General',
  date: r.date || '',
});
const normGoal = (r: any): Goal => ({
  id: r.id,
  title: r.title || 'Goal',
  currentValue: Number(r.currentValue ?? r.progress) || 0,
  targetValue: Math.max(1, Number(r.targetValue ?? r.target) || 10),
  unit: r.unit || '',
});
const normBook = (r: any): Book => ({
  id: r.id,
  title: r.title || 'Untitled',
  author: r.author || '',
  status: r.status || 'Reading',
  progressPages: Number(r.progressPages) || 0,
  totalPages: Number(r.totalPages) || 300,
});

const isOverdue = (t: Todo) => {
  if (!t.dueDate || t.tag === 'Done') return false;
  const d = parseLocalDate(t.dueDate);
  if (!d) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return d < today;
};

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function useLocal<T>(key: string, fallback: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(fallback);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) setV(JSON.parse(raw));
    } catch {}
  }, [key]);
  const set = (next: T) => {
    setV(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  };
  return [v, set];
}

/* ---------------------------------------------------------------- layout */

type Size = 'sm' | 'md' | 'lg' | 'xl';
const SIZE_CLASS: Record<Size, string> = {
  sm: 'lg:col-span-4',
  md: 'lg:col-span-6',
  lg: 'lg:col-span-8',
  xl: 'lg:col-span-12',
};
const NEXT_SIZE: Record<Size, Size> = { sm: 'md', md: 'lg', lg: 'xl', xl: 'sm' };
const SWATCHES = ['#60a5fa', '#4ade80', '#a78bfa', '#fb7185', '#fb923c', '#facc15', '#2dd4bf', '#f472b6', '#a1a1aa'];

interface WidgetConfig { id: WidgetId; visible: boolean; size: Size; color: string }
type WidgetId = 'today' | 'habits' | 'tasks' | 'focus' | 'schedule' | 'budget' | 'goals' | 'reading' | 'habitChart' | 'notes';

const WIDGETS: Record<WidgetId, { title: string; icon: LucideIcon; href?: string }> = {
  today: { title: 'Today', icon: Sun },
  habits: { title: 'Habits', icon: CalendarCheck, href: '/app/habits' },
  tasks: { title: 'Tasks', icon: CheckSquare, href: '/app/todos' },
  focus: { title: 'Focus timer', icon: Timer },
  schedule: { title: 'Classes today', icon: GraduationCap, href: '/app/study' },
  budget: { title: 'This month', icon: Wallet, href: '/app/budget' },
  goals: { title: 'Goals', icon: Target, href: '/app/goals' },
  reading: { title: 'Reading', icon: BookOpen, href: '/app/books' },
  habitChart: { title: 'Consistency, last 30 days', icon: BarChart3, href: '/app/habits' },
  notes: { title: 'Quick notes', icon: StickyNote },
};

const DEFAULT_LAYOUT: WidgetConfig[] = [
  { id: 'today', visible: true, size: 'xl', color: '#e4e4e7' },
  { id: 'habits', visible: true, size: 'lg', color: '#4ade80' },
  { id: 'focus', visible: true, size: 'sm', color: '#fb7185' },
  { id: 'tasks', visible: true, size: 'md', color: '#60a5fa' },
  { id: 'budget', visible: true, size: 'md', color: '#34d399' },
  { id: 'habitChart', visible: true, size: 'lg', color: '#a78bfa' },
  { id: 'schedule', visible: true, size: 'sm', color: '#a78bfa' },
  { id: 'goals', visible: true, size: 'md', color: '#fbbf24' },
  { id: 'reading', visible: true, size: 'md', color: '#f472b6' },
  { id: 'notes', visible: false, size: 'sm', color: '#facc15' },
];

function mergeLayout(saved: WidgetConfig[] | null): WidgetConfig[] {
  if (!Array.isArray(saved)) return DEFAULT_LAYOUT;
  const known = saved.filter((w) => w && WIDGETS[w.id]);
  const missing = DEFAULT_LAYOUT.filter((d) => !known.some((k) => k.id === d.id)).map((d) => ({ ...d, visible: false }));
  return [...known, ...missing];
}

/* ---------------------------------------------------------------- shell */

function Card({
  cfg,
  customizing,
  onMove,
  onResize,
  onHide,
  onColor,
  children,
  action,
}: {
  cfg: WidgetConfig;
  customizing: boolean;
  onMove: (dir: -1 | 1) => void;
  onResize: () => void;
  onHide: () => void;
  onColor: (c: string) => void;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  const meta = WIDGETS[cfg.id];
  const Icon = meta.icon;
  const [palette, setPalette] = useState(false);
  const c = cfg.color;
  return (
    <section
      className={`cad-card relative col-span-1 ${SIZE_CLASS[cfg.size]} p-5 flex flex-col gap-4 min-h-[190px] ${customizing ? 'ring-1 ring-white/15' : ''}`}
      style={{ background: `linear-gradient(160deg, ${c}24, ${c}08 55%, rgba(255,255,255,0.015))`, borderColor: `${c}2e` }}
    >
      <header className={`flex items-center justify-between gap-2 ${cfg.id === 'today' && !customizing ? 'hidden' : ''}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ background: `${c}26`, color: c }}>
            <Icon className="w-4 h-4" />
          </span>
          <h2 className="text-[15px] font-semibold text-white truncate">{meta.title}</h2>
        </div>
        {customizing ? (
          <div className="flex items-center gap-0.5 p-1 rounded-full bg-black/50 border border-white/10">
            <button onClick={() => onMove(-1)} title="Move earlier" className="p-1.5 rounded-full text-zinc-300 hover:bg-white/10"><ChevronLeft className="w-3.5 h-3.5" /></button>
            <button onClick={() => onMove(1)} title="Move later" className="p-1.5 rounded-full text-zinc-300 hover:bg-white/10"><ChevronRight className="w-3.5 h-3.5" /></button>
            <button onClick={onResize} title={`Size: ${cfg.size.toUpperCase()}`} className="p-1.5 rounded-full text-zinc-300 hover:bg-white/10 flex items-center gap-1">
              <Maximize2 className="w-3.5 h-3.5" /><span className="text-[10px] font-semibold">{cfg.size.toUpperCase()}</span>
            </button>
            <button onClick={() => setPalette((v) => !v)} title="Colour" className="p-1.5 rounded-full text-zinc-300 hover:bg-white/10"><Palette className="w-3.5 h-3.5" /></button>
            <button onClick={onHide} title="Hide widget" className="p-1.5 rounded-full text-zinc-300 hover:bg-white/10"><EyeOff className="w-3.5 h-3.5" /></button>
          </div>
        ) : (
          action ??
          (meta.href && (
            <Link href={meta.href} className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 transition">
              Open <ArrowRight className="w-3 h-3" />
            </Link>
          ))
        )}
      </header>
      {customizing && palette && (
        <div className="absolute right-4 top-14 z-20 p-2 rounded-2xl bg-[#111114] border border-white/10 flex gap-1.5 shadow-2xl">
          {SWATCHES.map((s) => (
            <button key={s} onClick={() => { onColor(s); setPalette(false); }} className="w-6 h-6 rounded-full" style={{ background: s, outline: s === c ? '2px solid white' : 'none', outlineOffset: 2 }} />
          ))}
        </div>
      )}
      <div className="flex-1 min-h-0">{children}</div>
    </section>
  );
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className="h-full min-h-[110px] flex flex-col items-start justify-center gap-3">
      <p className="text-sm text-zinc-400">{text}</p>
      <Link href={href} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white/[0.08] text-white hover:bg-white/[0.14] transition">{cta}</Link>
    </div>
  );
}

function Ring({ pct, color, size = 64 }: { pct: number; color: string; size?: number }) {
  const r = size / 2 - 6;
  const circ = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="7" fill="none" />
      <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="7" fill="none" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={circ * (1 - Math.min(1, pct / 100))} style={{ transition: 'stroke-dashoffset .6s ease' }} />
    </svg>
  );
}

/* --------------------------------------------------------------- widgets */

function AnalogClock({ now, size = 168, showSeconds = true }: { now: Date | null; size?: number; showSeconds?: boolean }) {
  const h = now ? now.getHours() % 12 : 10;
  const m = now ? now.getMinutes() : 10;
  const sec = now ? now.getSeconds() : 0;
  const hourA = (h + m / 60) * 30;
  const minA = (m + (showSeconds ? sec / 60 : 0)) * 6;
  const secA = sec * 6;
  const c = 100;
  const hand = (angle: number, len: number) => {
    const r = (angle * Math.PI) / 180;
    return { x2: c + Math.sin(r) * len, y2: c - Math.cos(r) * len };
  };
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className="shrink-0" aria-label={now ? now.toLocaleTimeString() : 'Clock'}>
      <defs>
        <radialGradient id="face" cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="rgba(255,255,255,0.10)" />
          <stop offset="1" stopColor="rgba(255,255,255,0.02)" />
        </radialGradient>
      </defs>
      <circle cx={c} cy={c} r="96" fill="url(#face)" stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
      {Array.from({ length: 60 }, (_, i) => {
        const major = i % 5 === 0;
        const r = (i * 6 * Math.PI) / 180;
        const r1 = major ? 78 : 84;
        return (
          <line key={i} x1={c + Math.sin(r) * r1} y1={c - Math.cos(r) * r1} x2={c + Math.sin(r) * 89} y2={c - Math.cos(r) * 89}
            stroke="#fff" strokeOpacity={major ? 0.85 : 0.18} strokeWidth={major ? 3 : 1.2} strokeLinecap="round" />
        );
      })}
      <line x1={c} y1={c} {...hand(hourA, 44)} stroke="#fff" strokeWidth="7" strokeLinecap="round" />
      <line x1={c} y1={c} {...hand(minA, 66)} stroke="#fff" strokeOpacity="0.9" strokeWidth="4.5" strokeLinecap="round" />
      {showSeconds && (
        <>
          <line x1={c} y1={c} {...hand(secA, 74)} stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
          <line x1={c} y1={c} {...hand(secA + 180, 14)} stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      <circle cx={c} cy={c} r="6" fill="var(--accent)" />
      <circle cx={c} cy={c} r="2.5" fill="#000" />
    </svg>
  );
}

const TodayWidget = React.memo(function TodayWidget({ todos, habitsDone, habitsTotal, classes }: { todos: Todo[]; habitsDone: number; habitsTotal: number; classes: number }) {
  const { user, setName } = useUser();
  const { appearance } = useAppearance();
  const showSeconds = appearance.showClockSeconds;
  const hour12 = appearance.timeFormat === '12h';
  const [nameDraft, setNameDraft] = useState('');
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), showSeconds ? 1000 : 15000);
    return () => clearInterval(t);
  }, [showSeconds]);
  const h = now?.getHours() ?? 12;
  const greet = h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const GreetIcon = h < 5 || h >= 20 ? Moon : h < 12 ? Sunrise : Sun;
  const name = displayName(user);
  const open = todos.filter((t) => t.tag !== 'Done').length;
  const overdue = todos.filter(isOverdue).length;
  const dayPct = now ? Math.round(((now.getHours() * 60 + now.getMinutes()) / 1440) * 100) : 0;
  const stats = [
    { label: 'Open tasks', value: open, color: '#60a5fa' },
    { label: 'Overdue', value: overdue, color: '#fb7185' },
    { label: 'Habits today', value: `${habitsDone}/${habitsTotal}`, color: '#4ade80' },
    { label: 'Classes', value: classes, color: '#a78bfa' },
  ];
  return (
    <div className="flex flex-col xl:flex-row xl:items-center gap-6">
      <div className="flex items-center gap-5 sm:gap-7 flex-1 min-w-0">
        <div className="hidden sm:block"><AnalogClock now={now} showSeconds={showSeconds} /></div>
        <div className="sm:hidden"><AnalogClock now={now} size={104} showSeconds={showSeconds} /></div>
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <GreetIcon className="w-4 h-4 accent-text" /> {now ? now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }) : ''}
          </div>
          <h2 className="mt-1.5 text-2xl sm:text-4xl font-semibold tracking-tight text-white leading-tight">
            {greet}{name ? ',' : ''} <span className="accent-text">{name}</span>
          </h2>
          {!name && (
            <form
              onSubmit={(e) => { e.preventDefault(); if (nameDraft.trim()) setName(nameDraft); }}
              className="mt-2 flex items-center gap-2 max-w-xs"
            >
              <input value={nameDraft} onChange={(e) => setNameDraft(e.target.value)} placeholder="What's your first name?" maxLength={40}
                className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-black/30 border border-white/10 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30" />
              <button type="submit" className="px-3 py-1.5 rounded-xl bg-white text-black text-xs font-semibold">Save</button>
            </form>
          )}
          <div className="mt-2 flex items-baseline gap-2 tabular-nums">
            <span className="text-xl sm:text-2xl font-semibold text-white">
              {now ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12 }) : '--:--'}
            </span>
            {showSeconds && (
              <span className="text-sm text-zinc-500">{now ? String(now.getSeconds()).padStart(2, '0') : '--'}s</span>
            )}
          </div>
          <div className="mt-3 max-w-xs">
            <div className="flex justify-between text-[11px] text-zinc-500"><span>Day</span><span className="tabular-nums">{dayPct}%</span></div>
            <div className="mt-1 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
              <div className="h-full rounded-full accent-bg transition-all" style={{ width: `${dayPct}%` }} />
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 xl:w-[520px]">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl p-3.5 bg-black/25 border border-white/[0.05]">
            <div className="text-[11px] text-zinc-500">{s.label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
});

const HabitsWidget = React.memo(function HabitsWidget() {
  const { habits, matrix, today, toggle, streak, year, month } = useHabits();
  const days = new Date(year, month + 1, 0).getDate();
  if (!habits.length) return <Empty text="No habits yet." href="/app/habits" cta="Add a habit" />;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
      {habits.map((h) => {
        const Icon = iconFor(h);
        const done = Boolean(matrix[today]?.[h.id]);
        const count = Array.from({ length: days }, (_, i) => i + 1).filter((d) => matrix[d]?.[h.id]).length;
        return (
          <button
            key={h.id}
            onClick={() => toggle(today, h.id)}
            className="text-left rounded-2xl p-3 border transition hover:-translate-y-0.5"
            style={{ background: done ? `${h.color}33` : 'rgba(0,0,0,0.25)', borderColor: done ? `${h.color}66` : 'rgba(255,255,255,0.05)' }}
          >
            <div className="flex items-center justify-between">
              <span className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${h.color}26`, color: h.color }}>
                <Icon className="w-3.5 h-3.5" />
              </span>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${done ? 'border-transparent' : 'border-white/20'}`} style={done ? { background: h.color } : undefined}>
                {done && <Check className="w-3 h-3 text-black" strokeWidth={3} />}
              </span>
            </div>
            <div className="mt-2.5 text-sm font-medium text-white truncate">{h.short}</div>
            <div className="mt-2 flex gap-[3px]">
              {Array.from({ length: 7 }, (_, i) => today - 6 + i).map((d) => (
                <span key={d} className="h-1.5 flex-1 rounded-full" style={{ background: d >= 1 && matrix[d]?.[h.id] ? h.color : 'rgba(255,255,255,0.08)' }} />
              ))}
            </div>
            <div className="mt-1.5 text-[11px] text-zinc-500">{streak(h.id)}d streak · {count} this month</div>
          </button>
        );
      })}
    </div>
  );
});

const HabitChartWidget = React.memo(function HabitChartWidget({ color }: { color: string }) {
  const { habits, matrix } = useHabits();
  const data = useMemo(() => {
    const out: { label: string; pct: number }[] = [];
    if (typeof window === 'undefined' || !habits.length) return out;
    const cache: Record<string, any> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `cadence_habits_matrix_${d.getFullYear()}_${d.getMonth()}`;
      if (!(key in cache)) {
        try { cache[key] = JSON.parse(localStorage.getItem(key) || '{}'); } catch { cache[key] = {}; }
      }
      const rec = cache[key][d.getDate()] || {};
      const done = habits.filter((h) => rec[h.id]).length;
      out.push({ label: `${d.getDate()}/${d.getMonth() + 1}`, pct: Math.round((done / habits.length) * 100) });
    }
    return out;
  }, [habits, matrix]);
  const avg = data.length ? Math.round(data.reduce((a, b) => a + b.pct, 0) / data.length) : 0;
  return (
    <div className="h-full flex flex-col gap-3">
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-semibold tabular-nums" style={{ color }}>{avg}%</span>
        <span className="text-xs text-zinc-500">average completion</span>
      </div>
      <div className="h-36">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} interval={6} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={{ background: '#111114', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }} formatter={(v: any) => [`${v}%`, 'Done']} />
            <Bar dataKey="pct" radius={[6, 6, 6, 6]}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.pct === 0 ? 'rgba(255,255,255,0.08)' : color} fillOpacity={0.35 + (d.pct / 100) * 0.65} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});

const TasksWidget = React.memo(function TasksWidget({ todos, add, update }: { todos: Todo[]; add: (t: Partial<Todo>) => void; update: (id: string, p: Partial<Todo>) => void }) {
  const [title, setTitle] = useState('');
  const open = todos.filter((t) => t.tag !== 'Done').sort((a, b) => (a.dueDate || '9').localeCompare(b.dueDate || '9')).slice(0, 5);
  const done = todos.filter((t) => t.tag === 'Done').length;
  const pct = todos.length ? Math.round((done / todos.length) * 100) : 0;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 rounded-full bg-white/[0.06] overflow-hidden">
          <div className="h-full rounded-full bg-[#60a5fa] transition-all" style={{ width: `${pct}%` }} />
        </div>
        <span className="text-xs text-zinc-400 tabular-nums">{done}/{todos.length} done</span>
      </div>
      <ul className="space-y-1">
        {open.map((t) => (
          <li key={t.id} className="flex items-center gap-2.5 py-1.5">
            <button onClick={() => update(t.id, { tag: 'Done' })} aria-label="Complete" className="w-[18px] h-[18px] rounded-full border border-zinc-600 hover:border-[#60a5fa] shrink-0" />
            <span className="flex-1 min-w-0 truncate text-sm text-zinc-200">{t.title}</span>
            {isOverdue(t) && <span className="text-[11px] text-rose-400">Overdue</span>}
          </li>
        ))}
        {!open.length && <li className="text-sm text-zinc-500 py-2">{todos.length ? 'All done. Nice.' : 'Nothing on your list yet.'}</li>}
      </ul>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          add({ title: title.trim(), tag: 'To do', dueDate: '' });
          setTitle('');
        }}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black/25 border border-white/[0.05]"
      >
        <Plus className="w-3.5 h-3.5 text-zinc-500" />
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task" className="flex-1 bg-transparent text-sm text-white placeholder:text-zinc-600 focus:outline-none" />
      </form>
    </div>
  );
});

function playFocusChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 528;
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
    osc.onended = () => ctx.close().catch(() => {});
  } catch {}
}

const FocusWidget = React.memo(function FocusWidget({ color }: { color: string }) {
  const { appearance } = useAppearance();
  const defaultMinutes = Math.max(5, Math.min(120, Number(appearance.focusMinutes) || 25));
  const todayKey = localDateKey();
  const [log, setLog] = useLocal<Record<string, number>>('cadence_focus_log', {});
  const [length, setLength] = useState<number>(defaultMinutes);
  const [customSet, setCustomSet] = useState(false);
  const [left, setLeft] = useState(defaultMinutes * 60);
  const [running, setRunning] = useState(false);
  const ref = useRef<ReturnType<typeof setInterval> | null>(null);
  const endRef = useRef<number | null>(null);
  const logRef = useRef(log);
  logRef.current = log;
  const soundRef = useRef(appearance.focusSound);
  soundRef.current = appearance.focusSound;

  useEffect(() => {
    try {
      const savedLen = Number(localStorage.getItem('cadence_focus_length') || 0);
      if (savedLen > 0) {
        setLength(savedLen);
        setLeft(savedLen * 60);
        setCustomSet(true);
      }
      const savedEnd = Number(localStorage.getItem('cadence_focus_end') || 0);
      if (savedEnd > Date.now()) {
        endRef.current = savedEnd;
        setLeft(Math.max(1, Math.ceil((savedEnd - Date.now()) / 1000)));
        setRunning(true);
      } else if (savedEnd > 0) {
        localStorage.removeItem('cadence_focus_end');
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!customSet && !running && !endRef.current) {
      setLength(defaultMinutes);
      setLeft(defaultMinutes * 60);
    }
  }, [defaultMinutes, customSet, running]);

  useEffect(() => {
    if (!running && !endRef.current) setLeft(length * 60);
  }, [length]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!running) return;
    if (!endRef.current) {
      endRef.current = Date.now() + left * 1000;
      try { localStorage.setItem('cadence_focus_end', String(endRef.current)); } catch {}
    }
    const tick = () => {
      if (!endRef.current) return;
      const remaining = Math.max(0, Math.ceil((endRef.current - Date.now()) / 1000));
      setLeft(remaining);
    };
    tick();
    ref.current = setInterval(tick, 500);
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (left > 0 || !running) return;
    endRef.current = null;
    try { localStorage.removeItem('cadence_focus_end'); } catch {}
    setRunning(false);
    if (soundRef.current !== false) playFocusChime();
    const latest = logRef.current;
    setLog({ ...latest, [todayKey]: (latest[todayKey] || 0) + 1 });
    setLeft(length * 60);
  }, [left, running]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleRunning = () => {
    if (running) {
      endRef.current = null;
      try { localStorage.removeItem('cadence_focus_end'); } catch {}
      setRunning(false);
    } else {
      endRef.current = Date.now() + Math.max(1, left) * 1000;
      try { localStorage.setItem('cadence_focus_end', String(endRef.current)); } catch {}
      setRunning(true);
    }
  };

  const resetTimer = () => {
    endRef.current = null;
    try { localStorage.removeItem('cadence_focus_end'); } catch {}
    setRunning(false);
    setLeft(length * 60);
  };

  const defaultBreak = Math.max(2, Math.min(30, Number(appearance.breakMinutes) || 5));
  const presets = useMemo(
    () => Array.from(new Set([defaultBreak, 15, 25, defaultMinutes, 50])).sort((a, b) => a - b),
    [defaultBreak, defaultMinutes]
  );

  const pct = 100 - (left / Math.max(1, length * 60)) * 100;
  const mm = String(Math.floor(left / 60)).padStart(2, '0');
  const ss = String(left % 60).padStart(2, '0');
  const sessions = log[todayKey] || 0;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <Ring pct={pct} color={color} size={132} />
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-semibold text-white tabular-nums">{mm}:{ss}</span>
          <span className="text-[11px] text-zinc-500">{sessions} today</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button onClick={toggleRunning} className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold text-black" style={{ background: color }}>
          {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />} {running ? 'Pause' : 'Start'}
        </button>
        <button onClick={resetTimer} aria-label="Reset" className="p-2 rounded-full bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12]"><RotateCcw className="w-4 h-4" /></button>
      </div>
      <div className="flex flex-wrap justify-center gap-1">
        {presets.map((m) => (
          <button
            key={m}
            onClick={() => {
              endRef.current = null;
              try {
                localStorage.removeItem('cadence_focus_end');
                localStorage.setItem('cadence_focus_length', JSON.stringify(m));
              } catch {}
              setRunning(false);
              setCustomSet(true);
              setLength(m);
              setLeft(m * 60);
            }}
            className={`px-2.5 py-1 rounded-full text-[11px] ${length === m ? 'bg-white/[0.14] text-white' : 'text-zinc-500 hover:text-white'}`}
          >
            {m === defaultBreak ? `Break ${m}m` : `${m}m`}
          </button>
        ))}
      </div>
    </div>
  );
});

const ScheduleWidget = React.memo(function ScheduleWidget({ color }: { color: string }) {
  const { todaysClasses } = useTimetable();
  const classes = todaysClasses();
  const day = todayName();
  if (!classes.length) return <Empty text={`Nothing scheduled for ${day}.`} href="/app/study" cta="Open timetable" />;
  return (
    <ol className="relative space-y-3 pl-4 border-l border-white/10">
      {classes.map(({ slot, cell }) => (
        <li key={slot.id} className="relative">
          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full" style={{ background: cell.color || color }} />
          <div className="text-[11px] text-zinc-500 tabular-nums">{slot.start} – {slot.end}{cell.room ? ` · ${cell.room}` : ''}</div>
          <div className="text-sm font-medium text-white">{cell.code}</div>
        </li>
      ))}
    </ol>
  );
});

const PIE = ['#34d399', '#60a5fa', '#a78bfa', '#fb7185', '#fb923c', '#facc15', '#2dd4bf', '#f472b6'];

const BudgetWidget = React.memo(function BudgetWidget({ txs }: { txs: Tx[] }) {
  const { formatCurrency } = useCurrency();
  const ym = localYearMonth();
  const month = txs.filter((t) => (t.date || '').startsWith(ym));
  const income = month.filter((t) => t.type === 'Income').reduce((a, t) => a + t.amount, 0);
  const spent = month.filter((t) => t.type === 'Expense').reduce((a, t) => a + t.amount, 0);
  const byCat = Object.entries(
    month.filter((t) => t.type === 'Expense').reduce<Record<string, number>>((acc, t) => ({ ...acc, [t.category]: (acc[t.category] || 0) + t.amount }), {})
  ).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  if (!month.length) return <Empty text="No transactions this month yet." href="/app/budget" cta="Log a transaction" />;
  return (
    <div className="flex items-center gap-5">
      <div className="w-32 h-32 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={byCat.length ? byCat : [{ name: 'None', value: 1 }]} dataKey="value" innerRadius={40} outerRadius={60} paddingAngle={3} stroke="none">
              {(byCat.length ? byCat : [{ name: 'None', value: 1 }]).map((_, i) => <Cell key={i} fill={byCat.length ? PIE[i % PIE.length] : 'rgba(255,255,255,0.08)'} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="flex-1 min-w-0 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <div><div className="text-[11px] text-zinc-500">In</div><div className="text-lg font-semibold text-emerald-400 tabular-nums">{formatCurrency(income)}</div></div>
          <div><div className="text-[11px] text-zinc-500">Out</div><div className="text-lg font-semibold text-rose-400 tabular-nums">{formatCurrency(spent)}</div></div>
        </div>
        <ul className="space-y-1">
          {byCat.slice(0, 4).map((c, i) => (
            <li key={c.name} className="flex items-center gap-2 text-xs">
              <span className="w-2 h-2 rounded-full" style={{ background: PIE[i % PIE.length] }} />
              <span className="flex-1 truncate text-zinc-300">{c.name}</span>
              <span className="text-zinc-400 tabular-nums">{formatCurrency(c.value)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
});

const GoalsWidget = React.memo(function GoalsWidget({ goals }: { goals: Goal[] }) {
  if (!goals.length) return <Empty text="Set a goal for this month." href="/app/goals" cta="Add a goal" />;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {goals.slice(0, 6).map((g, i) => {
        const pct = Math.round((g.currentValue / g.targetValue) * 100);
        const color = PIE[(i + 4) % PIE.length];
        return (
          <div key={g.id} className="flex items-center gap-3 p-2.5 rounded-2xl bg-black/25 border border-white/[0.05]">
            <div className="relative">
              <Ring pct={pct} color={color} size={52} />
              <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-white tabular-nums">{Math.min(100, pct)}%</span>
            </div>
            <div className="min-w-0">
              <div className="text-sm text-white leading-snug line-clamp-2">{g.title}</div>
              <div className="text-[11px] text-zinc-500 tabular-nums">{g.currentValue}/{g.targetValue} {g.unit}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
});

const ReadingWidget = React.memo(function ReadingWidget({ books, color }: { books: Book[]; color: string }) {
  const reading = books.filter((b) => b.status === 'Reading');
  const finished = books.filter((b) => b.status === 'Completed').length;
  if (!books.length) return <Empty text="Add the book you're reading." href="/app/books" cta="Add a book" />;
  return (
    <div className="space-y-3">
      <div className="text-xs text-zinc-500">{finished} finished · {reading.length} in progress</div>
      {reading.slice(0, 3).map((b) => {
        const pct = Math.round((b.progressPages / Math.max(1, b.totalPages)) * 100);
        return (
          <div key={b.id}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm text-white truncate">{b.title}</span>
              <span className="text-[11px] text-zinc-500 tabular-nums">{pct}%</span>
            </div>
            <div className="mt-1.5 h-2 rounded-full bg-white/[0.06] overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
});

const NotesWidget = React.memo(function NotesWidget() {
  const [text, setText] = useLocal<string>('cadence_dashboard_notes', '');
  return (
    <textarea
      value={text}
      onChange={(e) => setText(e.target.value)}
      placeholder="Jot something down…"
      className="w-full h-full min-h-[120px] resize-none bg-black/20 rounded-xl p-3 text-sm text-zinc-200 placeholder:text-zinc-600 border border-white/[0.05] focus:outline-none focus:border-white/15"
    />
  );
});

/* ------------------------------------------------------------------ page */

export default function Dashboard() {
  const { items: todos, addItem: addTodo, updateItem: updateTodo } = useCadenceModule<Todo>('todos', normTodo);
  const { items: txs } = useCadenceModule<Tx>('budget', normTx);
  const { items: goals } = useCadenceModule<Goal>('goals', normGoal);
  const { items: books } = useCadenceModule<Book>('books', normBook);
  const { habits, matrix, today } = useHabits();
  const { todaysClasses } = useTimetable();
  const [rawLayout, setRawLayout] = useLocal<WidgetConfig[] | null>('cadence_dashboard_layout', null);
  const layout = mergeLayout(rawLayout);
  const [customizing, setCustomizing] = useState(false);

  const handleAddTodo = useCallback((t: Partial<Todo>) => {
    addTodo(t);
  }, [addTodo]);

  const handleUpdateTodo = useCallback((id: string, p: Partial<Todo>) => {
    updateTodo(id, { ...p, completed: p.tag === 'Done' } as any);
  }, [updateTodo]);

  const save = (next: WidgetConfig[]) => setRawLayout(next);
  const patch = (id: WidgetId, p: Partial<WidgetConfig>) => save(layout.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const move = (id: WidgetId, dir: -1 | 1) => {
    const visible = layout.filter((w) => w.visible);
    const i = visible.findIndex((w) => w.id === id);
    const j = i + dir;
    if (j < 0 || j >= visible.length) return;
    const a = layout.indexOf(visible[i]);
    const b = layout.indexOf(visible[j]);
    const next = [...layout];
    [next[a], next[b]] = [next[b], next[a]];
    save(next);
  };

  const habitsDone = habits.filter((h) => matrix[today]?.[h.id]).length;
  const classesToday = todaysClasses().length;

  const render = (w: WidgetConfig) => {
    switch (w.id) {
      case 'today': return <TodayWidget todos={todos} habitsDone={habitsDone} habitsTotal={habits.length} classes={classesToday} />;
      case 'habits': return <HabitsWidget />;
      case 'habitChart': return <HabitChartWidget color={w.color} />;
      case 'tasks': return <TasksWidget todos={todos} add={handleAddTodo} update={handleUpdateTodo} />;
      case 'focus': return <FocusWidget color={w.color} />;
      case 'schedule': return <ScheduleWidget color={w.color} />;
      case 'budget': return <BudgetWidget txs={txs} />;
      case 'goals': return <GoalsWidget goals={goals} />;
      case 'reading': return <ReadingWidget books={books} color={w.color} />;
      case 'notes': return <NotesWidget />;
    }
  };

  const hidden = layout.filter((w) => !w.visible);

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col gap-6">
      <PageCover pageId="overview" title="Dashboard" subtitle="Your day at a glance.">
        <button
          onClick={() => setCustomizing((v) => !v)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition ${customizing ? 'bg-white text-black' : 'bg-white/[0.06] text-zinc-200 hover:bg-white/[0.1]'}`}
        >
          <SlidersHorizontal className="w-4 h-4" /> {customizing ? 'Done' : 'Customize'}
        </button>
      </PageCover>

      {customizing && (
        <div className="cad-card p-4 flex flex-wrap items-center gap-2" style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}>
          <span className="text-sm text-zinc-400 mr-2">Move, resize, recolour or hide widgets.</span>
          {hidden.length > 0 && <span className="text-sm text-zinc-500">Add:</span>}
          {hidden.map((w) => {
            const Icon = WIDGETS[w.id].icon;
            return (
              <button key={w.id} onClick={() => patch(w.id, { visible: true })} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition hover:-translate-y-0.5"
                style={{ background: `${w.color}1a`, borderColor: `${w.color}40`, color: w.color }}>
                <Plus className="w-3 h-3" /><Icon className="w-3.5 h-3.5" /> {WIDGETS[w.id].title}
              </button>
            );
          })}
          <button onClick={() => save(DEFAULT_LAYOUT)} className="ml-auto text-xs text-zinc-500 hover:text-white">Reset layout</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {layout.filter((w) => w.visible).map((w) => (
          <Card
            key={w.id}
            cfg={w}
            customizing={customizing}
            onMove={(d) => move(w.id, d)}
            onResize={() => patch(w.id, { size: NEXT_SIZE[w.size] })}
            onHide={() => patch(w.id, { visible: false })}
            onColor={(color) => patch(w.id, { color })}
          >
            {render(w)}
          </Card>
        ))}
      </div>
    </div>
  );
}
