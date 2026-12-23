'use client';

import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Plus,
  Check,
  Table as TableIcon,
  LayoutGrid,
  Calendar,
  Sparkles,
  TrendingUp,
  Pencil,
  X,
  ChevronLeft,
  ChevronRight,
  Moon as MoonIcon,
  Salad as SaladIcon,
  Smartphone as SmartphoneIcon,
  Ban as BanIcon,
  Droplet as DropletIcon,
  Laptop as LaptopIcon,
  Dumbbell as DumbbellIcon,
  BookOpen as BookOpenIcon,
} from 'lucide-react';
import {
  useHabits,
  iconFor,
  HABIT_ICONS,
  HABIT_COLORS,
  Habit,
  readMatrix,
  writeMatrix,
  computeHabitStreak,
  computeMonthPct,
} from '@/lib/habits';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { useAppearance } from '@/lib/appearance';

// 8 Core Daily Habit Templates


const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

type DayHabitRecord = Record<string, boolean>; // { sleep: true, food: false, ... }
type MonthlyData = Record<number, DayHabitRecord>; // { 1: { ... }, 2: { ... } }

export default function HabitsPage() {
  const { appearance } = useAppearance();
  const [viewMode, setViewMode] = useState<'month' | 'gallery' | 'year'>('gallery');
  const now = new Date();
  const realMonth = now.getMonth();
  const realYear = now.getFullYear();

  const [selectedYear, setSelectedYear] = useState(realYear);
  const [selectedMonth, setSelectedMonth] = useState(realMonth);
  const [viewedMatrix, setViewedMatrix] = useState<MonthlyData>({});

  const { habits, matrix: currentMonthMatrix, toggle: toggleCurrent, setHabits } = useHabits();
  const isCurrentMonth = selectedYear === realYear && selectedMonth === realMonth;
  const currentMonth = selectedMonth;
  const currentYear = selectedYear;
  const monthData = isCurrentMonth ? currentMonthMatrix : viewedMatrix;

  useEffect(() => {
    if (isCurrentMonth) return;
    const load = () => setViewedMatrix(readMatrix(selectedYear, selectedMonth));
    load();
    window.addEventListener('cadence:habits-change', load);
    return () => window.removeEventListener('cadence:habits-change', load);
  }, [isCurrentMonth, selectedYear, selectedMonth]);

  const CORE_HABITS = habits.map((h) => ({ ...h, icon: iconFor(h) }));
  const [editing, setEditing] = useState<Habit | null>(null);

  useEffect(() => {
    const openNew = () =>
      setEditing({
        id: `h_${Date.now().toString(36)}`,
        name: '',
        short: '',
        color: HABIT_COLORS[habits.length % HABIT_COLORS.length],
        icon: 'heart',
      });
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'habit') openNew();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      openNew();
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, [habits.length]);

  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing]);

  const shiftMonth = (delta: number) => {
    const d = new Date(selectedYear, selectedMonth + delta, 1);
    setSelectedYear(d.getFullYear());
    setSelectedMonth(d.getMonth());
  };

  const saveHabit = (h: Habit) => {
    const exists = habits.some((x) => x.id === h.id);
    setHabits(exists ? habits.map((x) => (x.id === h.id ? h : x)) : [...habits, h]);
    setEditing(null);
  };
  const removeHabit = (id: string) => {
    if (!confirm('Delete this habit? Its check-ins stay in your history.')) return;
    setHabits(habits.filter((x) => x.id !== id));
    setEditing(null);
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const toggleDayHabit = (day: number, habitId: string) => {
    if (isCurrentMonth) {
      toggleCurrent(day, habitId);
      return;
    }
    const cur = readMatrix(currentYear, currentMonth);
    const rec = cur[day] || {};
    writeMatrix(currentYear, currentMonth, { ...cur, [day]: { ...rec, [habitId]: !rec[habitId] } });
  };

  // Compute progress for a specific day
  const getDayProgress = (day: number): number => {
    const record = monthData[day];
    if (!record) return 0;
    const completed = CORE_HABITS.filter((h) => record[h.id]).length;
    return Math.round((completed / (CORE_HABITS.length || 1)) * 100);
  };

  // Compute overall month completion %
  const isFutureMonth = currentYear > realYear || (currentYear === realYear && currentMonth > realMonth);
  const daysSoFar = isFutureMonth ? 0 : isCurrentMonth ? Math.min(daysInMonth, now.getDate()) : daysInMonth;
  const totalChecksPossible = daysSoFar * CORE_HABITS.length;
  const totalChecksDone = Object.values(monthData).reduce((acc, rec) => {
    return acc + CORE_HABITS.filter((h) => rec[h.id]).length;
  }, 0);
  const overallMonthPct = totalChecksPossible > 0 ? Math.min(100, Math.round((totalChecksDone / totalChecksPossible) * 100)) : 0;

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Cover Header */}
      <PageCover
        pageId="habits"
        title="Habits"
        subtitle="Check in daily and keep the streak going."
        coverGradient="from-[#1e232a] via-[#1a1c22] to-[#121217]"
      >
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-white/[0.05] p-1 rounded-full">
            {([
              ['gallery', 'Cards', LayoutGrid],
              ['month', 'Table', TableIcon],
              ['year', 'Year', Calendar],
            ] as const).map(([id, label, Icon]) => (
              <button
                key={id}
                onClick={() => setViewMode(id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition ${
                  viewMode === id ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </PageCover>

      {/* Main Layout: Split into Left Habit List & Right Month Table / Gallery */}
      {viewMode === 'gallery' && (
        <div className="space-y-5">
          {(() => {
            const today = isCurrentMonth ? now.getDate() : isFutureMonth ? 0 : daysInMonth + 1;
            const daily = daysArray.map((d) => {
              const rec = monthData[d] || {};
              const done = CORE_HABITS.filter((h) => rec[h.id]).length;
              const pct = CORE_HABITS.length ? Math.round((done / CORE_HABITS.length) * 100) : 0;
              const date = new Date(currentYear, currentMonth, d);
              return { day: d, label: String(d), weekday: date.toLocaleDateString(undefined, { weekday: 'short' }), pct, future: isFutureMonth || (isCurrentMonth && d > today) };
            });
            const past = daily.filter((d) => !d.future);
            const best = past.length ? past.reduce((a, b) => (b.pct > a.pct ? b : a), past[0]) : undefined;
            const perHabit = CORE_HABITS.map((h) => ({ h, n: past.filter((d) => monthData[d.day]?.[h.id]).length }));
            const top = perHabit.sort((a, b) => b.n - a.n)[0];
            const doneToday = isCurrentMonth ? CORE_HABITS.filter((h) => (monthData[now.getDate()] || {})[h.id]).length : 0;
            return (
              <section className="cad-card p-5 sm:p-6" style={{ background: 'linear-gradient(160deg, rgba(74,222,128,0.14), rgba(74,222,128,0.03) 55%, rgba(255,255,255,0.015))', borderColor: 'rgba(74,222,128,0.22)' }}>
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                  <div>
                    <div className="text-sm text-zinc-400">
                      {isCurrentMonth ? `${now.toLocaleDateString(undefined, { weekday: 'long' })} ${now.getDate()}` : `${currentYear} Archive`}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <button onClick={() => shiftMonth(-1)} aria-label="Previous month" className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition">
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">{MONTH_NAMES[currentMonth]} {currentYear}</h2>
                      <button onClick={() => shiftMonth(1)} aria-label="Next month" className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition">
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="mt-1 text-sm text-zinc-500">
                      {isCurrentMonth ? `${doneToday} of ${CORE_HABITS.length} done today` : `${CORE_HABITS.length} habits tracked`}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 sm:gap-6 flex-wrap">
                    <div>
                      <div className="text-[11px] text-zinc-500">{isCurrentMonth ? 'Month so far' : 'Month total'}</div>
                      <div className="text-3xl font-semibold tabular-nums text-[#4ade80]">{overallMonthPct}%</div>
                    </div>
                    {best && best.pct > 0 && (
                      <div>
                        <div className="text-[11px] text-zinc-500">Best day</div>
                        <div className="text-lg font-semibold text-white tabular-nums">{best.weekday} {best.day} · {best.pct}%</div>
                      </div>
                    )}
                    {top && top.n > 0 && (
                      <div>
                        <div className="text-[11px] text-zinc-500">Most consistent</div>
                        <div className="text-lg font-semibold" style={{ color: top.h.color }}>{top.h.short}</div>
                      </div>
                    )}
                    <button
                      onClick={() => setEditing({ id: `h_${Date.now().toString(36)}`, name: '', short: '', color: HABIT_COLORS[habits.length % HABIT_COLORS.length], icon: 'heart' })}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 transition"
                    >
                      <Plus className="w-4 h-4" /> New habit
                    </button>
                  </div>
                </div>
                <div className="mt-5 h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={daily} margin={{ top: 6, right: 0, left: -18, bottom: 0 }}>
                      <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" minTickGap={6} />
                      <YAxis domain={[0, 100]} ticks={[0, 50, 100]} tick={{ fill: '#52525b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
                      <Tooltip
                        cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                        contentStyle={{ background: '#111114', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                        labelFormatter={(l: any, p: any) => (p?.[0] ? `${p[0].payload.weekday} ${l} ${MONTH_NAMES[currentMonth]}` : l)}
                        formatter={(v: any) => [`${v}%`, 'Completed']}
                      />
                      <Bar dataKey="pct" radius={[5, 5, 2, 2]} maxBarSize={18}>
                        {daily.map((d) => (
                          <Cell key={d.day} fill={d.future ? 'rgba(255,255,255,0.05)' : isCurrentMonth && d.day === now.getDate() ? '#ffffff' : '#4ade80'} fillOpacity={d.future ? 1 : 0.35 + (d.pct / 100) * 0.65} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            );
          })()}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {CORE_HABITS.map((h) => {
              const today = now.getDate();
              const checkDay = isCurrentMonth ? today : daysInMonth;
              const doneToday = isCurrentMonth && Boolean((monthData[today] || {})[h.id]);
              const count = daysArray.filter((d) => (monthData[d] || {})[h.id]).length;
              const streak = computeHabitStreak(h.id, now);
              const startDay = appearance.weekStart === 'sunday' ? 0 : appearance.weekStart === 'saturday' ? 6 : 1;
              const offset = (new Date(currentYear, currentMonth, 1).getDay() - startDay + 7) % 7;
              const weekdayLetters =
                appearance.weekStart === 'sunday'
                  ? ['S', 'M', 'T', 'W', 'T', 'F', 'S']
                  : appearance.weekStart === 'saturday'
                  ? ['S', 'S', 'M', 'T', 'W', 'T', 'F']
                  : ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
              const cells = [...Array(offset).fill(0), ...daysArray];
              return (
                <div
                  key={h.id}
                  className="cad-card p-4 flex flex-col gap-4 hover:-translate-y-0.5"
                  style={{
                    background: `linear-gradient(160deg, ${h.color}2e, ${h.color}0d 70%)`,
                    borderColor: `${h.color}33`,
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-black/30 flex items-center justify-center shrink-0" style={{ color: h.color }}><h.icon className="w-[18px] h-[18px]" /></span>
                      <span className="text-[15px] font-semibold text-white truncate">{h.short}</span>
                    </div>
<div className="flex items-center gap-1">
                                        <span className="flex items-center gap-1 text-xs text-zinc-300 tabular-nums">
                      <TrendingUp className="w-3.5 h-3.5" style={{ color: h.color }} />
                      {streak}d
                    </span>
                    <button onClick={() => setEditing(habits.find((x) => x.id === h.id) || null)} aria-label="Edit habit" className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-black/30 transition">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between -mb-2">
                    <span className="text-[11px] text-zinc-400">{MONTH_NAMES[currentMonth]}</span>
                    <span className="text-[11px] text-zinc-500 tabular-nums">{count}/{daysInMonth} days</span>
                  </div>
                  <div className="cad-cell-grid grid grid-cols-7 gap-1.5">
                    {weekdayLetters.map((w, i) => (
                      <span key={`w${i}`} className="text-center text-[10px] font-medium text-zinc-500">{w}</span>
                    ))}
                    {cells.map((d, i) => {
                      const on = d > 0 && Boolean((monthData[d] || {})[h.id]);
                      return (
                        <button
                          key={i}
                          disabled={d === 0}
                          title={d ? `${d} ${MONTH_NAMES[currentMonth]}` : ''}
                          onClick={() => d && toggleDayHabit(d, h.id)}
                          className={`cad-cell aspect-square rounded-[7px] flex items-center justify-center transition hover:opacity-80 ${d === 0 ? 'invisible' : ''} ${isCurrentMonth && d === today ? 'ring-1 ring-white/60' : ''}`}
                          style={{ background: on ? h.color : 'rgba(255,255,255,0.06)' }}
                        >
                          <span className={`text-[9px] font-medium tabular-nums ${on ? 'text-black/60' : 'text-zinc-600'}`}>{d || ''}</span>
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => toggleDayHabit(checkDay, h.id)}
                    className="w-full py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-1.5 transition"
                    style={
                      doneToday
                        ? { background: `${h.color}40`, color: '#fff' }
                        : { background: 'rgba(255,255,255,0.85)', color: '#111' }
                    }
                  >
                    {doneToday ? (<><Check className="w-4 h-4" /> × {count}</>) : isCurrentMonth ? 'Check-in' : `${count}/${daysInMonth} days`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {viewMode === 'month' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Habit Definitions List (Image 10) */}
          <div className="lg:col-span-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] p-5 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 pb-3 border-b border-white/[0.08]">
              <h3 className="text-sm font-display-modern font-bold text-white tracking-tight">
                Habit List
              </h3>
            </div>

            <div className="space-y-3">
              {CORE_HABITS.map((habit) => (
                <div
                  key={habit.id}
                  className="flex items-center gap-2.5 text-xs text-zinc-300 p-2 rounded-xl bg-white/[0.02] border border-white/[0.04]"
                >
                  <habit.icon className="w-4 h-4 shrink-0" style={{ color: habit.color }} />
                  <span className="font-medium">{habit.name}</span>
                </div>
              ))}
            </div>

            {/* Monthly Consistency KPI */}
            <div className="pt-3 border-t border-white/[0.08] space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-zinc-400">Monthly Avg:</span>
                <span className="text-emerald-400 font-bold">{overallMonthPct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all rounded-full"
                  style={{ width: `${overallMonthPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Right Column: This Month Table (Image 8 & 10) */}
          <div className="lg:col-span-9 rounded-2xl bg-[#101014] border border-white/[0.08] shadow-2xl overflow-hidden">
            {/* Table Header */}
            <div className="px-5 py-3.5 border-b border-white/[0.08] bg-white/[0.02] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={() => shiftMonth(-1)} aria-label="Previous month" className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h3 className="text-sm font-display-modern font-bold text-white">
                  {MONTH_NAMES[currentMonth]} {currentYear}
                </h3>
                <button onClick={() => shiftMonth(1)} aria-label="Next month" className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-xs font-mono text-zinc-400">
                {CORE_HABITS.length} Habit{CORE_HABITS.length === 1 ? '' : 's'} / Day
              </div>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.08] bg-white/[0.01] text-zinc-400 font-mono text-[11px]">
                    <th className="py-2.5 px-4 w-36 font-semibold">Date</th>
                    <th className="py-2.5 px-3 w-40 font-semibold">Progress Bar</th>
                    {CORE_HABITS.map((h) => (
                      <th
                        key={h.id}
                        className="py-2.5 px-2 text-center font-semibold"
                        title={h.name}
                      >
                        <span className="text-sm" title={h.name}>
                          <h.icon className="w-4 h-4 mx-auto" style={{ color: h.color }} />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/[0.04]">
                  {daysArray.map((day) => {
                    const pct = getDayProgress(day);
                    const isToday = isCurrentMonth && day === now.getDate();
                    const dayRecord = monthData[day] || {};

                    return (
                      <tr
                        key={day}
                        className={`hover:bg-white/[0.02] transition ${
                          isToday ? 'bg-white/[0.03]' : ''
                        }`}
                      >
                        {/* Date Cell */}
                        <td className="py-2 px-4 font-mono text-xs whitespace-nowrap">
                          <span
                            className={
                              isToday
                                ? 'font-bold text-emerald-400 flex items-center gap-1.5'
                                : 'text-zinc-300'
                            }
                          >
                            {day} {MONTH_NAMES[currentMonth]}
                            {isToday && (
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            )}
                          </span>
                        </td>

                        {/* Progress Bar Cell */}
                        <td className="py-2 px-3">
                          <div className="flex items-center gap-2">
                            <div className="w-24 h-2 rounded bg-white/10 overflow-hidden">
                              <div
                                className={`h-full transition-all ${
                                  pct === 100
                                    ? 'bg-emerald-400'
                                    : pct >= 50
                                    ? 'bg-amber-400'
                                    : 'bg-white/40'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="font-mono text-[10px] text-zinc-400 w-8">
                              {pct}%
                            </span>
                          </div>
                        </td>

                        {/* Habit Checkboxes */}
                        {CORE_HABITS.map((h) => {
                          const checked = Boolean(dayRecord[h.id]);
                          return (
                            <td key={h.id} className="py-2 px-2 text-center">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleDayHabit(day, h.id)}
                                className="w-4 h-4 rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-0 cursor-pointer"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'year' && (
        /* View 3: Monthly overview */
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <button onClick={() => setSelectedYear((y) => y - 1)} aria-label="Previous year" className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h3 className="text-sm font-display-modern font-bold text-white flex items-center gap-2">
                <span>Monthly Overview ({currentYear})</span>
              </h3>
              <button onClick={() => setSelectedYear((y) => y + 1)} aria-label="Next year" className="p-1 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.08] transition">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs font-mono text-zinc-500">12 Months</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MONTH_NAMES.map((name, idx) => {
              const isCurrent = currentYear === realYear && idx === realMonth;
              const pct = computeMonthPct(currentYear, idx, habits);

              return (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    setSelectedMonth(idx);
                    setViewMode('gallery');
                  }}
                  className={`text-left p-6 rounded-2xl bg-white/[0.03] border transition hover:border-white/20 space-y-4 shadow-xl ${
                    isCurrent ? 'border-emerald-500/30' : 'border-white/[0.08]'
                  }`}
                >
                  <div className="text-center py-4">
                    <h4 className="text-2xl font-display-modern font-bold tracking-wider text-white">
                      {name}
                    </h4>
                  </div>

                  <div className="pt-2 border-t border-white/[0.06] space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="flex items-center gap-1.5 text-zinc-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{name}</span>
                      </span>
                      <span className="text-zinc-300 font-bold">{pct}%</span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className={`h-full transition-all rounded-full ${isCurrent ? 'bg-emerald-400' : 'bg-white'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <div className="w-full max-w-md rounded-[28px] p-6 border" onClick={(e) => e.stopPropagation()}
            style={{ background: `linear-gradient(160deg, ${editing.color}2e, #0c0c0f 60%)`, borderColor: `${editing.color}40` }}>
            <div className="flex items-center justify-between mb-5">
              <div className="text-lg font-semibold text-white">{habits.some((x) => x.id === editing.id) ? 'Edit habit' : 'New habit'}</div>
              <button onClick={() => setEditing(null)} className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.06]"><X className="w-4 h-4" /></button>
            </div>
            <label className="block text-xs font-medium text-zinc-400">Name
              <input autoFocus value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value, short: e.target.value.split(' ').slice(0, 2).join(' ') })}
                placeholder="e.g. Meditate 10 minutes" className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/30 border border-white/[0.08] text-sm text-white focus:outline-none focus:border-white/30" />
            </label>
            <label className="block mt-3 text-xs font-medium text-zinc-400">Short label (shown on the card)
              <input value={editing.short} maxLength={18} onChange={(e) => setEditing({ ...editing, short: e.target.value })}
                placeholder="Meditate" className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/30 border border-white/[0.08] text-sm text-white focus:outline-none focus:border-white/30" />
            </label>
            <div className="mt-4 text-xs font-medium text-zinc-400">Colour</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {HABIT_COLORS.map((c) => (
                <button key={c} onClick={() => setEditing({ ...editing, color: c })} aria-label={`Colour ${c}`}
                  className={`w-7 h-7 rounded-full transition ${editing.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : 'opacity-70 hover:opacity-100'}`} style={{ background: c }} />
              ))}
            </div>
            <div className="mt-4 text-xs font-medium text-zinc-400">Icon</div>
            <div className="mt-2 grid grid-cols-9 gap-1.5">
              {Object.entries(HABIT_ICONS).map(([key, Icon]) => (
                <button key={key} onClick={() => setEditing({ ...editing, icon: key })} aria-label={key}
                  className="aspect-square rounded-xl flex items-center justify-center transition"
                  style={editing.icon === key ? { background: editing.color, color: '#0a0a0a' } : { background: 'rgba(255,255,255,0.05)', color: editing.color }}>
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-2">
              {habits.some((x) => x.id === editing.id) && (
                <button onClick={() => removeHabit(editing.id)} className="px-4 py-2.5 rounded-full text-sm text-rose-300 hover:bg-rose-500/10 transition">Delete</button>
              )}
              <button disabled={!editing.name.trim()} onClick={() => saveHabit({ ...editing, name: editing.name.trim(), short: (editing.short || editing.name).trim() })}
                className="ml-auto px-5 py-2.5 rounded-full bg-white text-black text-sm font-semibold disabled:opacity-40">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="habits" />
    </div>
  );
}
