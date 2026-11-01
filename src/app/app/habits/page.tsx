'use client';

import React, { useState, useEffect } from 'react';
import {
  CalendarCheck,
  Plus,
  Trash2,
  Flame,
  RotateCcw,
  Check,
  Tag,
  TrendingUp,
} from 'lucide-react';

interface HabitItem {
  id: string;
  name: string;
  category: string;
  streak: number;
  frequency: string;
  mon: boolean;
  tue: boolean;
  wed: boolean;
  thu: boolean;
  fri: boolean;
  sat: boolean;
  sun: boolean;
  notes: string;
}

const DAYS = [
  { key: 'mon', label: 'M', full: 'Mon' },
  { key: 'tue', label: 'T', full: 'Tue' },
  { key: 'wed', label: 'W', full: 'Wed' },
  { key: 'thu', label: 'T', full: 'Thu' },
  { key: 'fri', label: 'F', full: 'Fri' },
  { key: 'sat', label: 'S', full: 'Sat' },
  { key: 'sun', label: 'S', full: 'Sun' },
] as const;

export default function HabitsPage() {
  const [habits, setHabits] = useState<HabitItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newName, setNewName] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Discipline');

  const fetchHabits = async () => {
    try {
      const res = await fetch('/api/modules/habits');
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map((h: any) => {
          let days = [false, false, false, false, false, false, false];
          try {
            if (h.daysJson) days = JSON.parse(h.daysJson);
          } catch (e) {}
          return {
            ...h,
            category: h.category || 'Discipline',
            mon: Boolean(h.mon ?? days[0]),
            tue: Boolean(h.tue ?? days[1]),
            wed: Boolean(h.wed ?? days[2]),
            thu: Boolean(h.thu ?? days[3]),
            fri: Boolean(h.fri ?? days[4]),
            sat: Boolean(h.sat ?? days[5]),
            sun: Boolean(h.sun ?? days[6]),
          };
        });
        setHabits(mapped);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const handleAddHabit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/modules/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          category: newCategory,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setHabits((prev) => [...prev, created]);
        setNewName('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleDay = async (habitId: string, dayKey: keyof HabitItem) => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;

    const updatedVal = !habit[dayKey];
    const dayIndex = DAYS.findIndex((d) => d.key === dayKey);
    const daysArr = [habit.mon, habit.tue, habit.wed, habit.thu, habit.fri, habit.sat, habit.sun];
    if (dayIndex >= 0) daysArr[dayIndex] = updatedVal;

    setHabits((prev) =>
      prev.map((h) => (h.id === habitId ? { ...h, [dayKey]: updatedVal } : h))
    );

    try {
      await fetch('/api/modules/habits', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: habitId,
          daysJson: JSON.stringify(daysArr),
          [dayKey]: updatedVal,
        }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteHabit = async (id: string) => {
    try {
      setHabits((prev) => prev.filter((h) => h.id !== id));
      await fetch(`/api/modules/habits?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleResetWeek = async () => {
    if (!confirm('Reset all habit completions for the current week?')) return;
    for (const h of habits) {
      try {
        await fetch('/api/modules/habits', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: h.id,
            mon: false,
            tue: false,
            wed: false,
            thu: false,
            fri: false,
            sat: false,
            sun: false,
          }),
        });
      } catch (err) {}
    }
    fetchHabits();
  };

  // Calculate weekly completion rate
  let totalOpportunities = habits.length * 7;
  let totalCompleted = 0;
  habits.forEach((h) => {
    if (h.mon) totalCompleted++;
    if (h.tue) totalCompleted++;
    if (h.wed) totalCompleted++;
    if (h.thu) totalCompleted++;
    if (h.fri) totalCompleted++;
    if (h.sat) totalCompleted++;
    if (h.sun) totalCompleted++;
  });
  const completionRate =
    totalOpportunities > 0 ? Math.round((totalCompleted / totalOpportunities) * 100) : 0;

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <CalendarCheck className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Daily Habit Tracker
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                7-Day Consistency & Streak Architecture
              </p>
            </div>
          </div>
        </div>

        {/* Stats Pill Badges */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">WEEKLY RATE:</span>{' '}
            <span className="text-emerald-400 font-semibold">{completionRate}%</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">HABITS:</span>{' '}
            <span className="text-white font-semibold">{habits.length}</span>
          </div>
          <button
            onClick={handleResetWeek}
            className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-mono text-zinc-400 hover:text-white flex items-center gap-1.5 transition"
            title="Reset weekly checks"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span>Reset Week</span>
          </button>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddHabit}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Add a new daily habit name... (e.g. Cold Shower, Reading, 10k Steps)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="Discipline">Discipline</option>
            <option value="Health">Health</option>
            <option value="Intellect">Intellect</option>
            <option value="Recovery">Recovery</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Habit</span>
          </button>
        </div>
      </form>

      {/* Habit Matrix Table */}
      <div className="flex-1 rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading habits...
          </div>
        ) : habits.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-3">
            <CalendarCheck className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero habits logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Create your foundational rituals above to unlock weekly streak tracking.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] font-mono uppercase tracking-wider text-zinc-500">
                  <th className="p-4 font-medium">Habit Ritual</th>
                  <th className="p-4 font-medium">Category</th>
                  <th className="p-4 font-medium text-center">Streak</th>
                  {DAYS.map((d) => (
                    <th key={d.key} className="p-4 font-medium text-center w-12">
                      {d.label}
                    </th>
                  ))}
                  <th className="p-4 font-medium text-right w-12">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {habits.map((habit) => {
                  const completedDays = [
                    habit.mon,
                    habit.tue,
                    habit.wed,
                    habit.thu,
                    habit.fri,
                    habit.sat,
                    habit.sun,
                  ].filter(Boolean).length;

                  return (
                    <tr
                      key={habit.id}
                      className="group hover:bg-white/[0.02] transition"
                    >
                      <td className="p-4">
                        <div className="font-medium text-sm text-zinc-200">
                          {habit.name}
                        </div>
                        <div className="text-[10px] font-mono text-zinc-500">
                          {completedDays} / 7 days this week
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                          {habit.category}
                        </span>
                      </td>

                      <td className="p-4 text-center">
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-mono">
                          <Flame className="w-3 h-3" />
                          <span>{habit.streak}d</span>
                        </div>
                      </td>

                      {DAYS.map((d) => {
                        const isDone = habit[d.key as keyof HabitItem] as boolean;
                        return (
                          <td key={d.key} className="p-4 text-center">
                            <button
                              onClick={() => handleToggleDay(habit.id, d.key as keyof HabitItem)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-semibold transition-all ${
                                isDone
                                  ? 'bg-white text-black shadow-md shadow-white/10 scale-105'
                                  : 'bg-white/[0.04] text-zinc-500 hover:bg-white/[0.08] hover:text-white border border-white/[0.06]'
                              }`}
                            >
                              {isDone ? <Check className="w-4 h-4 stroke-[2.5]" /> : d.label}
                            </button>
                          </td>
                        );
                      })}

                      <td className="p-4 text-right">
                        <button
                          onClick={() => handleDeleteHabit(habit.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                          title="Delete habit"
                        >
                          <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

