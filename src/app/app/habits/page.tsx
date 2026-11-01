'use client';

import React, { useState } from 'react';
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
import { useCadenceModule } from '@/lib/useCadenceModule';

interface HabitItem {
  id: string;
  name: string;
  category: string;
  streak: number;
  frequency?: string;
  mon: boolean;
  tue: boolean;
  wed: boolean;
  thu: boolean;
  fri: boolean;
  sat: boolean;
  sun: boolean;
  notes?: string;
  createdAt?: string;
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

function normalizeHabit(raw: any): HabitItem {
  let days = [false, false, false, false, false, false, false];
  try {
    if (raw.daysJson) days = typeof raw.daysJson === 'string' ? JSON.parse(raw.daysJson) : raw.daysJson;
  } catch (e) {}
  return {
    id: raw.id || `hab_${Date.now()}`,
    name: raw.name || '',
    category: raw.category || 'Discipline',
    streak: Number(raw.streak) || 0,
    frequency: raw.frequency || 'Daily',
    mon: Boolean(raw.mon ?? days[0]),
    tue: Boolean(raw.tue ?? days[1]),
    wed: Boolean(raw.wed ?? days[2]),
    thu: Boolean(raw.thu ?? days[3]),
    fri: Boolean(raw.fri ?? days[4]),
    sat: Boolean(raw.sat ?? days[5]),
    sun: Boolean(raw.sun ?? days[6]),
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function HabitsPage() {
  const { items: habits, loading, addItem, deleteItem, updateItem } = useCadenceModule<HabitItem>('habits', normalizeHabit);
  const [newName, setNewName] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Discipline');

  const handleAddHabit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      name: newName.trim(),
      category: newCategory,
      streak: 0,
      mon: false,
      tue: false,
      wed: false,
      thu: false,
      fri: false,
      sat: false,
      sun: false,
    });

    setNewName('');
  };

  const handleToggleDay = async (habitId: string, dayKey: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun') => {
    const habit = habits.find((h) => h.id === habitId);
    if (!habit) return;
    const newVal = !habit[dayKey];
    const updatedDays = {
      mon: dayKey === 'mon' ? newVal : habit.mon,
      tue: dayKey === 'tue' ? newVal : habit.tue,
      wed: dayKey === 'wed' ? newVal : habit.wed,
      thu: dayKey === 'thu' ? newVal : habit.thu,
      fri: dayKey === 'fri' ? newVal : habit.fri,
      sat: dayKey === 'sat' ? newVal : habit.sat,
      sun: dayKey === 'sun' ? newVal : habit.sun,
    };
    const completedCount = Object.values(updatedDays).filter(Boolean).length;
    await updateItem(habitId, { ...updatedDays, streak: completedCount });
  };

  const handleResetWeek = async () => {
    for (const h of habits) {
      await updateItem(h.id, {
        mon: false,
        tue: false,
        wed: false,
        thu: false,
        fri: false,
        sat: false,
        sun: false,
        streak: 0,
      });
    }
  };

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
                7-Day Habit Tracker
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Daily Discipline, Streaks & Behavioral Cadence
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetWeek}
            className="px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-mono text-zinc-300 flex items-center gap-1.5 transition"
            title="Reset active week checkmarks"
          >
            <RotateCcw className="w-3.5 h-3.5 text-zinc-500" strokeWidth={1.75} />
            <span>Reset Week</span>
          </button>
        </div>
      </div>

      {/* Add Habit Bar */}
      <form
        onSubmit={handleAddHabit}
        className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-wrap items-center gap-3"
      >
        <input
          type="text"
          placeholder="New habit name... (e.g. Cold Plunge, 10 Pages Reading, Deep Work)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 min-w-[220px] bg-transparent text-sm text-white placeholder-zinc-500 focus:outline-none px-2"
        />

        <div className="flex items-center gap-2">
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-300 focus:outline-none"
          >
            <option value="Discipline">Discipline</option>
            <option value="Health">Health</option>
            <option value="Mind">Mind</option>
            <option value="Craft">Craft</option>
          </select>

          <button
            type="submit"
            className="px-4 py-1.5 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Habit</span>
          </button>
        </div>
      </form>

      {/* Habits Grid */}
      <div className="flex-1">
        {loading && habits.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading habits...
          </div>
        ) : habits.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <CalendarCheck className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero habits active</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Add daily disciplines you want to cultivate over 7-day cycles.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => (
              <div
                key={habit.id}
                className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-white truncate">{habit.name}</h3>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400">
                        {habit.category}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  {/* 7-Day Matrix Pills */}
                  <div className="flex items-center gap-1.5 bg-black/40 p-1.5 rounded-xl border border-white/[0.06]">
                    {DAYS.map((d) => {
                      const active = habit[d.key];
                      return (
                        <button
                          key={d.key}
                          onClick={() => handleToggleDay(habit.id, d.key)}
                          className={`w-7 h-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center transition ${
                            active
                              ? 'bg-white text-black shadow-sm'
                              : 'text-zinc-500 hover:text-white hover:bg-white/[0.06]'
                          }`}
                          title={`${d.full}: ${active ? 'Completed' : 'Pending'}`}
                        >
                          {d.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Streak Count */}
                  <div className="flex items-center gap-1 text-xs font-mono min-w-[50px] text-right justify-end">
                    <Flame className="w-3.5 h-3.5 text-amber-400" strokeWidth={2} />
                    <span className="text-white font-bold">{habit.streak}</span>
                    <span className="text-zinc-600 text-[10px]">/7</span>
                  </div>

                  <button
                    onClick={() => deleteItem(habit.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete habit"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
