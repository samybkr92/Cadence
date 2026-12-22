'use client';

import { useEffect, useState } from 'react';

export const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export type Day = (typeof ALL_DAYS)[number];

export interface Slot {
  /** Stable id: cells are stored under it, so editing times never loses classes. */
  id: string;
  start: string; // "08:30"
  end: string; // "10:00"
  kind: 'class' | 'break';
  label?: string; // for breaks, e.g. "Lunch"
}

export interface Cell {
  code: string; // subject
  color: string; // hex
  room?: string;
  teacher?: string;
  note?: string;
}

export interface TimetableConfig {
  days: Day[];
  slots: Slot[];
}

export type Schedule = Record<string, Record<string, Cell>>;

export const CELL_COLORS = ['#60a5fa', '#a78bfa', '#4ade80', '#fb7185', '#fb923c', '#facc15', '#2dd4bf', '#f472b6', '#94a3b8'];

// Default slot ids match the original fixed time slots, so existing timetables keep their classes.
export const DEFAULT_CONFIG: TimetableConfig = {
  days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
  slots: [
    { id: '08:30—10:00', start: '08:30', end: '10:00', kind: 'class' },
    { id: '10:15—11:45', start: '10:15', end: '11:45', kind: 'class' },
    { id: '12:00—13:30', start: '12:00', end: '13:30', kind: 'class' },
    { id: '14:00—15:30', start: '14:00', end: '15:30', kind: 'class' },
    { id: '15:45—17:15', start: '15:45', end: '17:15', kind: 'class' },
  ],
};

const CONFIG_KEY = 'cadence_study_timetable_config';
const SCHEDULE_KEY = 'cadence_study_schedule';
const EVENT = 'cadence:timetable-change';

const isHex = (c: unknown) => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {}
  return fallback;
}

export function readConfig(): TimetableConfig {
  const c = read<TimetableConfig>(CONFIG_KEY, DEFAULT_CONFIG);
  return {
    days: Array.isArray(c.days) && c.days.length ? c.days.filter((d) => (ALL_DAYS as readonly string[]).includes(d)) : DEFAULT_CONFIG.days,
    slots: Array.isArray(c.slots) ? c.slots : DEFAULT_CONFIG.slots,
  };
}

export function readSchedule(): Schedule {
  const s = read<Schedule>(SCHEDULE_KEY, {});
  // Older cells stored a CSS class instead of a colour: give each subject its own colour
  const assigned = new Map<string, string>();
  for (const day of Object.keys(s)) {
    for (const slot of Object.keys(s[day] || {})) {
      const cell = s[day][slot];
      if (!cell || isHex(cell.color)) continue;
      if (!assigned.has(cell.code)) assigned.set(cell.code, CELL_COLORS[assigned.size % CELL_COLORS.length]);
      cell.color = assigned.get(cell.code)!;
    }
  }
  return s;
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT));
}

export const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
};

export function sortSlots(slots: Slot[]) {
  return [...slots].sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

export const todayName = (): Day => ALL_DAYS[(new Date().getDay() + 6) % 7];

export function useTimetable() {
  const [config, setConfigState] = useState<TimetableConfig>(DEFAULT_CONFIG);
  const [schedule, setScheduleState] = useState<Schedule>({});

  useEffect(() => {
    const load = () => {
      setConfigState(readConfig());
      setScheduleState(readSchedule());
    };
    load();
    window.addEventListener(EVENT, load);
    return () => window.removeEventListener(EVENT, load);
  }, []);

  const setConfig = (c: TimetableConfig) => write(CONFIG_KEY, c);
  const setSchedule = (s: Schedule) => write(SCHEDULE_KEY, s);

  const setCell = (day: string, slotId: string, cell: Cell | null) => {
    const next: Schedule = JSON.parse(JSON.stringify(readSchedule()));
    if (!next[day]) next[day] = {};
    if (cell) next[day][slotId] = cell;
    else delete next[day][slotId];
    setSchedule(next);
  };

  const setCells = (entries: { day: string; slotId: string; cell: Cell | null }[]) => {
    if (!entries.length) return;
    const next: Schedule = JSON.parse(JSON.stringify(readSchedule()));
    for (const { day, slotId, cell } of entries) {
      if (!next[day]) next[day] = {};
      if (cell) next[day][slotId] = cell;
      else delete next[day][slotId];
    }
    setSchedule(next);
  };

  /** Today's classes in time order, for the dashboard. */
  const todaysClasses = () => {
    const day = todayName();
    return sortSlots(config.slots)
      .filter((s) => s.kind === 'class' && schedule[day]?.[s.id]?.code)
      .map((s) => ({ slot: s, cell: schedule[day][s.id] }));
  };

  return { config, schedule, setConfig, setSchedule, setCell, setCells, todaysClasses };
}
