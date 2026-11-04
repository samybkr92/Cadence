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
  Moon as MoonIcon,
  Salad as SaladIcon,
  Smartphone as SmartphoneIcon,
  Ban as BanIcon,
  Droplet as DropletIcon,
  Laptop as LaptopIcon,
  Dumbbell as DumbbellIcon,
  BookOpen as BookOpenIcon,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

// 8 Core Daily Habit Templates
const CORE_HABITS = [
  { id: 'sleep', name: 'Sleep 7-8 hours', icon: MoonIcon, short: 'Sleep', color: '#8b8cf6' },
  { id: 'food', name: 'Eat healthy meals', icon: SaladIcon, short: 'Diet', color: '#4ade80' },
  { id: 'screen', name: 'Social media ≤ 90min', icon: SmartphoneIcon, short: 'Screen', color: '#38bdf8' },
  { id: 'discipline', name: 'No bad habits', icon: BanIcon, short: 'Clean', color: '#f472b6' },
  { id: 'water', name: 'Drink 2L water', icon: DropletIcon, short: 'Water', color: '#60a5fa' },
  { id: 'study', name: 'Study ≥ 2 hours', icon: LaptopIcon, short: 'Study', color: '#a78bfa' },
  { id: 'workout', name: 'Exercise 30 minutes', icon: DumbbellIcon, short: 'Gym', color: '#fb7185' },
  { id: 'read', name: 'Read 30 minutes', icon: BookOpenIcon, short: 'Read', color: '#fb923c' },
] as const;

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

type DayHabitRecord = Record<string, boolean>; // { sleep: true, food: false, ... }
type MonthlyData = Record<number, DayHabitRecord>; // { 1: { ... }, 2: { ... } }

export default function HabitsPage() {
  const [viewMode, setViewMode] = useState<'month' | 'gallery' | 'year'>('gallery');
  const now = new Date();
  const currentMonth = now.getMonth(); // 0..11
  const currentYear = now.getFullYear();

  // Storage key for habit matrix
  const storageKey = `cadence_habits_matrix_${currentYear}_${currentMonth}`;

  // State: habit checks per day of current month (1..30/31)
  const [monthData, setMonthData] = useState<MonthlyData>(() => {
    if (typeof window === 'undefined') return {};
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {};
  });

  const saveMonthData = (data: MonthlyData) => {
    setMonthData(data);
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      // background sync
      fetch('/api/modules/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          month: currentMonth,
          year: currentYear,
          matrixJson: JSON.stringify(data),
        }),
      }).catch(() => {});
    } catch (e) {}
  };

  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const toggleDayHabit = (day: number, habitId: string) => {
    const dayRecord = monthData[day] || {};
    const updatedRecord = { ...dayRecord, [habitId]: !dayRecord[habitId] };
    const updatedData = { ...monthData, [day]: updatedRecord };
    saveMonthData(updatedData);
  };

  // Compute progress for a specific day
  const getDayProgress = (day: number): number => {
    const record = monthData[day];
    if (!record) return 0;
    const completed = CORE_HABITS.filter((h) => record[h.id]).length;
    return Math.round((completed / CORE_HABITS.length) * 100);
  };

  // Compute overall month completion %
  const totalChecksPossible = daysInMonth * CORE_HABITS.length;
  const totalChecksDone = Object.values(monthData).reduce((acc, rec) => {
    return acc + CORE_HABITS.filter((h) => rec[h.id]).length;
  }, 0);
  const overallMonthPct = Math.round((totalChecksDone / (totalChecksPossible || 1)) * 100);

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
          <div className="flex items-end justify-between">
            <div>
              <div className="text-sm text-zinc-400">
                {CORE_HABITS.filter((h) => (monthData[now.getDate()] || {})[h.id]).length} of {CORE_HABITS.length} done today
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-semibold tracking-tight text-white tabular-nums">{overallMonthPct}%</div>
              <div className="text-xs text-zinc-500">{MONTH_NAMES[currentMonth]} consistency</div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {CORE_HABITS.map((h) => {
              const today = now.getDate();
              const doneToday = Boolean((monthData[today] || {})[h.id]);
              const count = daysArray.filter((d) => (monthData[d] || {})[h.id]).length;
              let streak = 0;
              for (let d = doneToday ? today : today - 1; d >= 1 && (monthData[d] || {})[h.id]; d--) streak++;
              const offset = (new Date(currentYear, currentMonth, 1).getDay() + 6) % 7;
              const cells = [...Array(offset).fill(0), ...daysArray];
              return (
                <div
                  key={h.id}
                  className="rounded-[26px] p-4 flex flex-col gap-4 border transition hover:-translate-y-0.5"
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
                    <span className="flex items-center gap-1 text-xs text-zinc-300 tabular-nums">
                      <TrendingUp className="w-3.5 h-3.5" style={{ color: h.color }} />
                      {streak}d
                    </span>
                  </div>
                  <div className="grid grid-cols-7 gap-1.5">
                    {cells.map((d, i) => {
                      const on = d > 0 && Boolean((monthData[d] || {})[h.id]);
                      return (
                        <button
                          key={i}
                          disabled={d === 0}
                          title={d ? `${d} ${MONTH_NAMES[currentMonth]}` : ''}
                          onClick={() => d && toggleDayHabit(d, h.id)}
                          className={`aspect-square rounded-[7px] transition hover:opacity-80 ${d === 0 ? 'invisible' : ''} ${d === today ? 'ring-1 ring-white/60' : ''}`}
                          style={{ background: on ? h.color : 'rgba(255,255,255,0.06)' }}
                        />
                      );
                    })}
                  </div>
                  <button
                    onClick={() => toggleDayHabit(today, h.id)}
                    className="w-full py-2.5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-1.5 transition"
                    style={
                      doneToday
                        ? { background: `${h.color}40`, color: '#fff' }
                        : { background: 'rgba(255,255,255,0.85)', color: '#111' }
                    }
                  >
                    {doneToday ? (<><Check className="w-4 h-4" /> × {count}</>) : 'Check-in'}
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
                <h3 className="text-sm font-display-modern font-bold text-white">
                  {MONTH_NAMES[currentMonth]} {currentYear}
                </h3>
              </div>

              <div className="text-xs font-mono text-zinc-400">
                8 Habits / Day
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
                    const isToday = day === now.getDate();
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
            <h3 className="text-sm font-display-modern font-bold text-white flex items-center gap-2">
              <span>Monthly Overview ({currentYear})</span>
            </h3>
            <span className="text-xs font-mono text-zinc-500">12 Months</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MONTH_NAMES.map((name, idx) => {
              const isCurrent = idx === currentMonth;
              const pct = isCurrent ? overallMonthPct : 0;

              return (
                <div
                  key={name}
                  className={`p-6 rounded-2xl bg-white/[0.03] border transition hover:border-white/20 space-y-4 shadow-xl ${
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
                        className="h-full bg-white transition-all rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="habits" />
    </div>
  );
}
