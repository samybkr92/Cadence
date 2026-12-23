'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  X,
  Settings2,
  Coffee,
  MapPin,
  User,
  Copy,
  Clock,
  Check,
} from 'lucide-react';
import {
  ALL_DAYS,
  CELL_COLORS,
  sortSlots,
  toMinutes,
  todayName,
  useTimetable,
  type Cell,
  type Day,
  type Slot,
} from '@/lib/timetable';
import { useAppearance, formatTimePref } from '@/lib/appearance';

const SHORT: Record<Day, string> = {
  Monday: 'Mon',
  Tuesday: 'Tue',
  Wednesday: 'Wed',
  Thursday: 'Thu',
  Friday: 'Fri',
  Saturday: 'Sat',
  Sunday: 'Sun',
};

const fmtDuration = (mins: number) => {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m}m`;
};

const addMinutes = (t: string, mins: number) => {
  const total = Math.min(23 * 60 + 59, toMinutes(t) + mins);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(t);
  }, []);
  return now;
}

export function Timetable() {
  const { config, schedule, setConfig, setCell, setCells } = useTimetable();
  const { appearance } = useAppearance();
  const fmtT = (t: string) => formatTimePref(t, appearance.timeFormat);
  const [editLayout, setEditLayout] = useState(false);
  const [editing, setEditing] = useState<{ day: Day; slot: Slot; cell: Cell } | null>(null);
  const now = useNow();

  useEffect(() => {
    if (!editing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditing(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editing]);

  const slots = useMemo(() => sortSlots(config.slots), [config.slots]);
  const days = ALL_DAYS.filter((d) => config.days.includes(d));
  const today = todayName();
  const nowMin = now ? now.getHours() * 60 + now.getMinutes() : -1;

  // Subjects already used, with their colour, for suggestions and consistent colours
  const subjects = useMemo(() => {
    const map = new Map<string, string>();
    Object.values(schedule).forEach((d) => Object.values(d || {}).forEach((c) => c?.code && !map.has(c.code) && map.set(c.code, c.color)));
    return map;
  }, [schedule]);

  // Weekly hours per subject, for the breakdown bar
  const breakdown = useMemo(() => {
    const hours = new Map<string, { mins: number; color: string }>();
    for (const day of days) {
      for (const s of slots) {
        const c = schedule[day]?.[s.id];
        if (s.kind !== 'class' || !c?.code) continue;
        const prev = hours.get(c.code) || { mins: 0, color: c.color };
        hours.set(c.code, { mins: prev.mins + Math.max(0, toMinutes(s.end) - toMinutes(s.start)), color: prev.color });
      }
    }
    return [...hours.entries()].map(([name, v]) => ({ name, ...v })).sort((a, b) => b.mins - a.mins);
  }, [schedule, slots, days]);
  const totalMins = breakdown.reduce((a, b) => a + b.mins, 0);
  const classCount = days.reduce((n, d) => n + slots.filter((s) => s.kind === 'class' && schedule[d]?.[s.id]?.code).length, 0);

  // Now / next for today
  const todays = slots.filter((s) => s.kind === 'class' && schedule[today]?.[s.id]?.code);
  const current = todays.find((s) => nowMin >= toMinutes(s.start) && nowMin < toMinutes(s.end));
  const next = todays.find((s) => toMinutes(s.start) > nowMin);

  /* ---------- layout editing ---------- */
  const updateSlot = (id: string, patch: Partial<Slot>) =>
    setConfig({ ...config, slots: config.slots.map((s) => (s.id === id ? { ...s, ...patch } : s)) });

  const addSlot = (kind: Slot['kind']) => {
    const last = slots[slots.length - 1];
    const start = last ? addMinutes(last.end, kind === 'break' ? 0 : 15) : '08:00';
    const end = addMinutes(start, kind === 'break' ? 60 : 90);
    setConfig({
      ...config,
      slots: [...config.slots, { id: `s_${Date.now().toString(36)}`, start, end, kind, label: kind === 'break' ? 'Break' : undefined }],
    });
  };

  const removeSlot = (s: Slot) => {
    const used = ALL_DAYS.filter((d) => schedule[d]?.[s.id]?.code).length;
    if (used && !confirm(`This time slot has ${used} class${used > 1 ? 'es' : ''}. Remove it?`)) return;
    setConfig({ ...config, slots: config.slots.filter((x) => x.id !== s.id) });
  };

  const toggleDay = (d: Day) => {
    const on = config.days.includes(d);
    if (on && config.days.length === 1) return;
    setConfig({ ...config, days: on ? config.days.filter((x) => x !== d) : [...config.days, d] });
  };

  /* ---------- cell editing ---------- */
  const openCell = (day: Day, slot: Slot) => {
    const existing = schedule[day]?.[slot.id];
    setEditing({ day, slot, cell: existing ? { ...existing } : { code: '', color: CELL_COLORS[subjects.size % CELL_COLORS.length] } });
  };

  const saveCell = (fillWeek = false) => {
    if (!editing) return;
    const cell = { ...editing.cell, code: editing.cell.code.trim() };
    if (!cell.code) {
      setCell(editing.day, editing.slot.id, null);
    } else if (fillWeek) {
      setCells(days.map((d) => ({ day: d, slotId: editing.slot.id, cell })));
    } else {
      setCell(editing.day, editing.slot.id, cell);
    }
    setEditing(null);
  };

  return (
    <section className="cad-card overflow-hidden" style={{ background: 'linear-gradient(160deg, rgba(167,139,250,0.10), rgba(255,255,255,0.015) 50%)', borderColor: 'rgba(167,139,250,0.18)' }}>
      {/* Header */}
      <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/[0.06]">
        <div>
          <h2 className="text-lg font-semibold text-white">Weekly timetable</h2>
          <p className="text-sm text-zinc-500 mt-0.5">
            {classCount} class{classCount === 1 ? '' : 'es'} · {fmtDuration(totalMins)} a week
          </p>
        </div>

        {now && (current || next) && (
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-black/30 border border-white/[0.06]">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: schedule[today]?.[(current || next)!.id]?.color }} />
            <div className="text-sm">
              <span className="text-zinc-500">{current ? 'Now' : 'Next'} · </span>
              <span className="text-white font-medium">{schedule[today]?.[(current || next)!.id]?.code}</span>
              <span className="text-zinc-500 tabular-nums">
                {' '}
                {current ? `until ${fmtT(current.end)}` : `at ${fmtT(next!.start)}`}
                {schedule[today]?.[(current || next)!.id]?.room ? ` · ${schedule[today][(current || next)!.id].room}` : ''}
              </span>
            </div>
          </div>
        )}

        <button
          onClick={() => setEditLayout((v) => !v)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition ${editLayout ? 'bg-white text-black' : 'bg-white/[0.06] text-zinc-200 hover:bg-white/[0.1]'}`}
        >
          {editLayout ? <Check className="w-4 h-4" /> : <Settings2 className="w-4 h-4" />}
          {editLayout ? 'Done' : 'Edit times & days'}
        </button>
      </div>

      {/* Layout controls */}
      {editLayout && (
        <div className="px-5 py-4 flex flex-wrap items-center gap-3 border-b border-white/[0.06] bg-black/20">
          <span className="text-xs font-medium text-zinc-400">Days</span>
          <div className="flex flex-wrap gap-1.5">
            {ALL_DAYS.map((d) => {
              const on = config.days.includes(d);
              return (
                <button
                  key={d}
                  onClick={() => toggleDay(d)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${on ? 'bg-[#a78bfa] border-transparent text-black' : 'border-white/10 text-zinc-400 hover:text-white'}`}
                >
                  {SHORT[d]}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2 ml-auto">
            <button onClick={() => addSlot('class')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.08] text-white hover:bg-white/[0.14]">
              <Plus className="w-3.5 h-3.5" /> Time slot
            </button>
            <button onClick={() => addSlot('break')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-white/[0.08] text-white hover:bg-white/[0.14]">
              <Coffee className="w-3.5 h-3.5" /> Break
            </button>
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[720px] p-3" style={{ display: 'grid', gridTemplateColumns: `${editLayout ? '268px' : '110px'} repeat(${days.length}, minmax(120px, 1fr))`, gap: 6 }}>
          <div />
          {days.map((d) => {
            const isToday = d === today;
            return (
              <div key={d} className={`px-3 py-2 rounded-xl text-center ${isToday ? 'bg-[#a78bfa]/15' : ''}`}>
                <div className={`text-sm font-semibold ${isToday ? 'text-[#c4b5fd]' : 'text-white'}`}>{SHORT[d]}</div>
                {isToday && <div className="text-[10px] text-[#a78bfa]">Today</div>}
              </div>
            );
          })}

          {slots.map((s) => {
            const live = nowMin >= toMinutes(s.start) && nowMin < toMinutes(s.end);
            const rowHeader = editLayout ? (
              <div key={`${s.id}-h`} className="flex items-center gap-1.5 p-2 rounded-xl bg-black/30 border border-white/[0.06]">
                <div className="flex-1 min-w-0 space-y-1">
                  {s.kind === 'break' && (
                    <input
                      value={s.label || ''}
                      onChange={(e) => updateSlot(s.id, { label: e.target.value })}
                      placeholder="Break name"
                      className="w-full bg-transparent text-xs text-white border-b border-white/10 focus:outline-none focus:border-white/40"
                    />
                  )}
                  <div className="flex items-center gap-1">
                    <input type="time" value={s.start} onChange={(e) => updateSlot(s.id, { start: e.target.value })} aria-label="Start time"
                      className="w-[106px] bg-white/[0.06] rounded-md px-1.5 py-1 text-xs text-white [color-scheme:dark] focus:outline-none" />
                    <span className="text-zinc-600 text-xs">–</span>
                    <input type="time" value={s.end} onChange={(e) => updateSlot(s.id, { end: e.target.value })} aria-label="End time"
                      className="w-[106px] bg-white/[0.06] rounded-md px-1.5 py-1 text-xs text-white [color-scheme:dark] focus:outline-none" />
                  </div>
                </div>
                <button onClick={() => removeSlot(s)} aria-label="Remove time slot" className="p-1.5 rounded-lg text-zinc-500 hover:text-rose-400 hover:bg-white/[0.06]">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div key={`${s.id}-h`} className="flex flex-col justify-center px-2">
                <span className={`text-sm font-medium tabular-nums ${live ? 'text-[#c4b5fd]' : 'text-zinc-300'}`}>{fmtT(s.start)}</span>
                <span className="text-[11px] text-zinc-600 tabular-nums">{fmtT(s.end)} · {fmtDuration(Math.max(0, toMinutes(s.end) - toMinutes(s.start)))}</span>
              </div>
            );

            if (s.kind === 'break') {
              return (
                <React.Fragment key={s.id}>
                  {rowHeader}
                  <div style={{ gridColumn: `span ${days.length}` }}
                    className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-white/10 text-xs text-zinc-500 py-2.5"
                  >
                    <Coffee className="w-3.5 h-3.5" /> {s.label || 'Break'}
                  </div>
                </React.Fragment>
              );
            }

            return (
              <React.Fragment key={s.id}>
                {rowHeader}
                {days.map((d) => {
                  const c = schedule[d]?.[s.id];
                  const isLive = live && d === today && c?.code;
                  return (
                    <button
                      key={d}
                      onClick={() => openCell(d, s)}
                      className={`group relative text-left min-h-[76px] rounded-xl p-2.5 border transition ${
                        c?.code ? 'hover:-translate-y-0.5' : 'border-white/[0.04] bg-white/[0.015] hover:bg-white/[0.04]'
                      } ${isLive ? 'ring-2 ring-white/70' : ''}`}
                      style={c?.code ? { background: `linear-gradient(160deg, ${c.color}40, ${c.color}14)`, borderColor: `${c.color}55` } : undefined}
                    >
                      {c?.code ? (
                        <>
                          <span className="absolute left-0 top-2.5 bottom-2.5 w-1 rounded-r-full" style={{ background: c.color }} />
                          <div className="pl-1.5 text-sm font-semibold text-white leading-tight line-clamp-2">{c.code}</div>
                          {(c.room || c.teacher) && (
                            <div className="pl-1.5 mt-1.5 space-y-0.5">
                              {c.room && <div className="flex items-center gap-1 text-[11px] text-zinc-300/80"><MapPin className="w-3 h-3" />{c.room}</div>}
                              {c.teacher && <div className="flex items-center gap-1 text-[11px] text-zinc-300/80 truncate"><User className="w-3 h-3" />{c.teacher}</div>}
                            </div>
                          )}
                          {isLive && <span className="absolute top-2 right-2 text-[9px] font-bold uppercase tracking-wider text-white">Now</span>}
                        </>
                      ) : (
                        <span className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                          <Plus className="w-4 h-4 text-zinc-500" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </React.Fragment>
            );
          })}

          {!slots.length && (
            <div style={{ gridColumn: `span ${days.length + 1}` }} className="py-12 text-center text-sm text-zinc-500">
              No time slots yet.{' '}
              <button onClick={() => { setEditLayout(true); addSlot('class'); }} className="text-white underline underline-offset-2">Add one</button>
            </div>
          )}
        </div>
      </div>

      {/* Weekly breakdown */}
      {breakdown.length > 0 && (
        <div className="p-5 border-t border-white/[0.06] space-y-3">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
            <Clock className="w-3.5 h-3.5" /> Hours per subject
          </div>
          <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
            {breakdown.map((b) => (
              <div key={b.name} title={`${b.name}: ${fmtDuration(b.mins)}`} style={{ width: `${(b.mins / totalMins) * 100}%`, background: b.color }} />
            ))}
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {breakdown.map((b) => (
              <span key={b.name} className="flex items-center gap-1.5 text-xs text-zinc-300">
                <span className="w-2 h-2 rounded-full" style={{ background: b.color }} />
                {b.name}
                <span className="text-zinc-500 tabular-nums">{fmtDuration(b.mins)}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Cell editor */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm" onClick={() => setEditing(null)}>
          <div
            className="w-full max-w-md rounded-[28px] p-6 border"
            onClick={(e) => e.stopPropagation()}
            style={{ background: `linear-gradient(160deg, ${editing.cell.color}2e, #0c0c0f 60%)`, borderColor: `${editing.cell.color}40` }}
          >
            <div className="flex items-start justify-between mb-5">
              <div>
                <div className="text-lg font-semibold text-white">{editing.day}</div>
                <div className="text-sm text-zinc-400 tabular-nums">{editing.slot.start} – {editing.slot.end}</div>
              </div>
              <button onClick={() => setEditing(null)} aria-label="Close" className="p-2 rounded-full text-zinc-400 hover:text-white hover:bg-white/[0.06]">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveCell();
              }}
              className="space-y-3"
            >
              <label className="block text-xs font-medium text-zinc-400">
                Subject
                <input
                  autoFocus
                  list="tt-subjects"
                  value={editing.cell.code}
                  onChange={(e) => {
                    const code = e.target.value;
                    const known = subjects.get(code);
                    setEditing({ ...editing, cell: { ...editing.cell, code, color: known || editing.cell.color } });
                  }}
                  placeholder="e.g. Mathematics"
                  className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/30 border border-white/[0.08] text-sm text-white focus:outline-none focus:border-white/30"
                />
                <datalist id="tt-subjects">
                  {[...subjects.keys()].map((s) => <option key={s} value={s} />)}
                </datalist>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-zinc-400">
                  Room
                  <input value={editing.cell.room || ''} onChange={(e) => setEditing({ ...editing, cell: { ...editing.cell, room: e.target.value } })}
                    placeholder="B204" className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/30 border border-white/[0.08] text-sm text-white focus:outline-none focus:border-white/30" />
                </label>
                <label className="block text-xs font-medium text-zinc-400">
                  Teacher
                  <input value={editing.cell.teacher || ''} onChange={(e) => setEditing({ ...editing, cell: { ...editing.cell, teacher: e.target.value } })}
                    placeholder="Ms. Martin" className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-black/30 border border-white/[0.08] text-sm text-white focus:outline-none focus:border-white/30" />
                </label>
              </div>
              <div>
                <div className="text-xs font-medium text-zinc-400">Colour</div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CELL_COLORS.map((c) => (
                    <button type="button" key={c} onClick={() => setEditing({ ...editing, cell: { ...editing.cell, color: c } })} aria-label={`Colour ${c}`}
                      className={`w-7 h-7 rounded-full transition ${editing.cell.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-black' : 'opacity-70 hover:opacity-100'}`}
                      style={{ background: c }} />
                  ))}
                </div>
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-2">
                {schedule[editing.day]?.[editing.slot.id] && (
                  <button type="button" onClick={() => { setCell(editing.day, editing.slot.id, null); setEditing(null); }}
                    className="px-4 py-2.5 rounded-full text-sm text-rose-300 hover:bg-rose-500/10 transition">
                    Remove
                  </button>
                )}
                <button type="button" disabled={!editing.cell.code.trim()} onClick={() => saveCell(true)} title="Put this class in this time slot on every day"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-full text-sm text-zinc-200 bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-40 transition">
                  <Copy className="w-3.5 h-3.5" /> Every day
                </button>
                <button type="submit" className="ml-auto px-5 py-2.5 rounded-full bg-white text-black text-sm font-semibold">
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
