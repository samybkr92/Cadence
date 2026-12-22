'use client';

import { useEffect, useState } from 'react';
import {
  Moon,
  Salad,
  Smartphone,
  Ban,
  Droplet,
  Laptop,
  Dumbbell,
  BookOpen,
  Sun,
  Heart,
  Brain,
  Footprints,
  Music,
  PenLine,
  Coffee,
  Pill,
  Leaf,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export const HABIT_ICONS: Record<string, LucideIcon> = {
  moon: Moon,
  salad: Salad,
  phone: Smartphone,
  ban: Ban,
  water: Droplet,
  laptop: Laptop,
  gym: Dumbbell,
  book: BookOpen,
  sun: Sun,
  heart: Heart,
  brain: Brain,
  walk: Footprints,
  music: Music,
  write: PenLine,
  coffee: Coffee,
  pill: Pill,
  leaf: Leaf,
  money: Wallet,
};

export const HABIT_COLORS = ['#8b8cf6', '#4ade80', '#38bdf8', '#f472b6', '#60a5fa', '#a78bfa', '#fb7185', '#fb923c', '#facc15', '#2dd4bf'];

export interface Habit {
  id: string;
  name: string;
  short: string;
  color: string;
  icon: keyof typeof HABIT_ICONS | string;
}

export const DEFAULT_HABITS: Habit[] = [
  { id: 'sleep', name: 'Sleep 7-8 hours', short: 'Sleep', color: '#8b8cf6', icon: 'moon' },
  { id: 'food', name: 'Eat healthy meals', short: 'Diet', color: '#4ade80', icon: 'salad' },
  { id: 'screen', name: 'Social media ≤ 90min', short: 'Screen', color: '#38bdf8', icon: 'phone' },
  { id: 'discipline', name: 'No bad habits', short: 'Clean', color: '#f472b6', icon: 'ban' },
  { id: 'water', name: 'Drink 2L water', short: 'Water', color: '#60a5fa', icon: 'water' },
  { id: 'study', name: 'Study ≥ 2 hours', short: 'Study', color: '#a78bfa', icon: 'laptop' },
  { id: 'workout', name: 'Exercise 30 minutes', short: 'Gym', color: '#fb7185', icon: 'gym' },
  { id: 'read', name: 'Read 30 minutes', short: 'Read', color: '#fb923c', icon: 'book' },
];

const LIST_KEY = 'cadence_habits_list';
const EVENT = 'cadence:habits-change';

export type MonthMatrix = Record<number, Record<string, boolean>>;

export const matrixKey = (year: number, month: number) => `cadence_habits_matrix_${year}_${month}`;

export function iconFor(h: Habit): LucideIcon {
  return HABIT_ICONS[h.icon] || CircleFallback;
}
const CircleFallback = Heart;

export function readHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(LIST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {}
  return DEFAULT_HABITS;
}

export function writeHabits(list: Habit[]) {
  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(list));
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT));
}

export function readMatrix(year: number, month: number): MonthMatrix {
  try {
    const raw = localStorage.getItem(matrixKey(year, month));
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

export function writeMatrix(year: number, month: number, data: MonthMatrix) {
  try {
    localStorage.setItem(matrixKey(year, month), JSON.stringify(data));
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT));
}

/** Compute consecutive completed days walking backward across month boundaries. */
export function computeHabitStreak(habitId: string, refDate: Date = new Date()): number {
  const cursor = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate());
  const cache = new Map<string, MonthMatrix>();
  const getMat = (d: Date) => {
    const k = `${d.getFullYear()}_${d.getMonth()}`;
    if (!cache.has(k)) cache.set(k, readMatrix(d.getFullYear(), d.getMonth()));
    return cache.get(k)!;
  };
  const todayDone = Boolean(getMat(cursor)[cursor.getDate()]?.[habitId]);
  if (!todayDone) cursor.setDate(cursor.getDate() - 1);

  let s = 0;
  for (let i = 0; i < 366; i++) {
    const mat = getMat(cursor);
    if (!mat[cursor.getDate()]?.[habitId]) break;
    s++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return s;
}

/** Completion percentage for a given month (uses elapsed days for current month). */
export function computeMonthPct(year: number, month: number, habitsList: Habit[]): number {
  if (!habitsList.length) return 0;
  const now = new Date();
  const isCurrent = year === now.getFullYear() && month === now.getMonth();
  const isFuture = year > now.getFullYear() || (year === now.getFullYear() && month > now.getMonth());
  if (isFuture) return 0;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysConsidered = isCurrent ? Math.min(daysInMonth, now.getDate()) : daysInMonth;
  const mat = readMatrix(year, month);
  let done = 0;
  for (let d = 1; d <= daysInMonth; d++) {
    const rec = mat[d];
    if (!rec) continue;
    done += habitsList.filter((h) => rec[h.id]).length;
  }
  return Math.min(100, Math.round((done / Math.max(1, daysConsidered * habitsList.length)) * 100));
}

/** Current habit list and this month's check-ins, kept in sync across the app. */
export function useHabits() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const [habits, setHabits] = useState<Habit[]>(DEFAULT_HABITS);
  const [matrix, setMatrix] = useState<MonthMatrix>({});

  useEffect(() => {
    const load = () => {
      setHabits(readHabits());
      setMatrix(readMatrix(year, month));
    };
    load();
    window.addEventListener(EVENT, load);
    return () => window.removeEventListener(EVENT, load);
  }, [year, month]);

  const toggle = (day: number, habitId: string) => {
    const current = readMatrix(year, month);
    const rec = current[day] || {};
    writeMatrix(year, month, { ...current, [day]: { ...rec, [habitId]: !rec[habitId] } });
  };

  const streak = (habitId: string) => computeHabitStreak(habitId, now);

  return { habits, matrix, year, month, today: now.getDate(), toggle, streak, setHabits: writeHabits };
}
