'use client';

import React, { useState } from 'react';
import {
  CalendarCheck,
  Plus,
  Trash2,
  Flame,
  RotateCcw,
  Check,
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
    category: raw.category || 'Health',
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
  const [newCategory, setNewCategory] = useState<string>('Health');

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
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Daily Habits
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Build consistency and track your 7-day habit streaks
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetWeek}
            className="px-3 py-1 rounded-md bg-zinc-900/60 hover:bg-zinc-800 border border-zinc-800/80 text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Week</span>
          </button>
        </div>
      </div>

      {/* Add Habit Bar */}
      <form
        onSubmit={handleAddHabit}
        className="p-2.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 flex flex-wrap items-center gap-2.5 shadow-sm"
      >
        <input
          type="text"
          placeholder="New habit... (e.g. Morning Walk, Read 20 mins, Workout)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 min-w-[220px] bg-transparent text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none px-2"
        />

        <div className="flex items-center gap-2">
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="bg-zinc-800/80 border border-zinc-700/60 rounded-md px-2.5 py-1 text-xs text-zinc-300 focus:outline-none cursor-pointer"
          >
            <option value="Health">Health</option>
            <option value="Mind">Mind</option>
            <option value="Discipline">Discipline</option>
            <option value="Work">Work</option>
          </select>

          <button
            type="submit"
            className="px-3.5 py-1 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Habit</span>
          </button>
        </div>
      </form>

      {/* Habit Grid */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 overflow-hidden">
        <div className="hidden sm:grid grid-cols-12 gap-4 px-4 py-2.5 border-b border-zinc-800/80 bg-zinc-900/40 text-xs text-zinc-400 font-medium">
          <div className="col-span-5">Habit</div>
          <div className="col-span-2 text-center">Category</div>
          <div className="col-span-4 text-center">Mon — Sun</div>
          <div className="col-span-1 text-right">Actions</div>
        </div>

        <div className="divide-y divide-zinc-800/60">
          {habits.length === 0 ? (
            <div className="py-12 text-center text-zinc-400 text-xs">
              No habits logged yet. Add your first habit above.
            </div>
          ) : (
            habits.map((habit) => (
              <div
                key={habit.id}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 px-4 py-3 items-center hover:bg-zinc-900/30 transition group"
              >
                <div className="col-span-5 flex items-center gap-2">
                  <span className="text-xs font-medium text-zinc-100">{habit.name}</span>
                </div>

                <div className="col-span-2 text-left sm:text-center">
                  <span className="text-[11px] text-zinc-400 bg-zinc-800/60 px-2 py-0.5 rounded">
                    {habit.category}
                  </span>
                </div>

                <div className="col-span-4 flex items-center justify-center gap-2">
                  {DAYS.map((d) => {
                    const isDone = habit[d.key];
                    return (
                      <button
                        key={d.key}
                        onClick={() => handleToggleDay(habit.id, d.key)}
                        title={`${d.full}: ${isDone ? 'Done' : 'Not done'}`}
                        className={`w-7 h-7 rounded-lg text-xs font-medium transition flex items-center justify-center ${
                          isDone
                            ? 'bg-zinc-100 text-zinc-950 font-semibold'
                            : 'bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                </div>

                <div className="col-span-1 flex items-center justify-end">
                  <button
                    onClick={() => deleteItem(habit.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 transition"
                    title="Delete habit"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
