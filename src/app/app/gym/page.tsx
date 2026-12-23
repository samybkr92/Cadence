'use client';

import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  Flame,
  Scale,
  Check,
  RotateCcw,
  X,
  Pencil,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

type SplitName = 'Push' | 'Pull' | 'Legs' | 'Core & Cardio';

interface SetEntry {
  setNum: number;
  reps: string;
  weightKg: number;
  done: boolean;
}

interface Exercise {
  id: string;
  name: string;
  split: SplitName;
  sets: SetEntry[];
  notes?: string;
}

const DEFAULT_PILLS = () => Array.from({ length: 30 }, (_, i) => (i === 0 ? 'today' : 'rest'));

export default function GymFitnessPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [activeSplit, setActiveSplit] = useState<SplitName>('Push');
  const [currentWeight, setCurrentWeight] = useState<number>(75.0);
  const [targetWeight, setTargetWeight] = useState<number>(75.0);
  const [startWeight, setStartWeight] = useState<number>(75.0);
  const [weightDraft, setWeightDraft] = useState<string>('75');
  const [targetDraft, setTargetDraft] = useState<string>('75');
  const [pills30, setPills30] = useState<string[]>(DEFAULT_PILLS);

  // Inline add exercise state (replaces blocking prompt())
  const [addingExercise, setAddingExercise] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExNotes, setNewExNotes] = useState('');
  const [editingExercise, setEditingExercise] = useState<{ id: string; name: string; notes: string; split: SplitName } | null>(null);

  // Load all persisted gym state safely after mount
  useEffect(() => {
    try {
      const savedEx = localStorage.getItem('cadence_gym_exercises');
      if (savedEx) setExercises(JSON.parse(savedEx));
      const savedWeight = localStorage.getItem('cadence_gym_weight');
      if (savedWeight) {
        const w = parseFloat(savedWeight);
        if (!isNaN(w)) {
          setCurrentWeight(w);
          setWeightDraft(String(w));
        }
      }
      const savedTarget = localStorage.getItem('cadence_gym_target_weight');
      if (savedTarget) {
        const t = parseFloat(savedTarget);
        if (!isNaN(t)) {
          setTargetWeight(t);
          setTargetDraft(String(t));
        }
      }
      const savedStart = localStorage.getItem('cadence_gym_start_weight');
      if (savedStart) {
        const s = parseFloat(savedStart);
        if (!isNaN(s)) setStartWeight(s);
      } else if (savedWeight) {
        const s = parseFloat(savedWeight);
        if (!isNaN(s)) setStartWeight(s);
      }
      const savedPills = localStorage.getItem('cadence_gym_pills30');
      if (savedPills) {
        const parsed = JSON.parse(savedPills);
        if (Array.isArray(parsed) && parsed.length === 30) setPills30(parsed);
      }
    } catch {}
  }, []);

  // Quick-create support from Command Palette
  useEffect(() => {
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'gym') setAddingExercise(true);
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setAddingExercise(true);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const persistExercises = (updater: (prev: Exercise[]) => Exercise[]) => {
    setExercises((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem('cadence_gym_exercises', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleUpdateWeight = (val: number) => {
    const rounded = Math.round(val * 10) / 10;
    setCurrentWeight(rounded);
    setWeightDraft(String(rounded));
    try {
      localStorage.setItem('cadence_gym_weight', String(rounded));
    } catch {}
  };

  const handleUpdateTarget = (val: number) => {
    const rounded = Math.round(val * 10) / 10;
    setTargetWeight(rounded);
    setTargetDraft(String(rounded));
    // Anchor start weight when setting a new goal from current weight if previously equal
    if (Math.abs(startWeight - targetWeight) < 0.01) {
      setStartWeight(currentWeight);
      try {
        localStorage.setItem('cadence_gym_start_weight', String(currentWeight));
      } catch {}
    }
    try {
      localStorage.setItem('cadence_gym_target_weight', String(rounded));
    } catch {}
  };

  const handleToggleSet = (exerciseId: string, setIndex: number) => {
    persistExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const newSets = ex.sets.map((s, idx) => (idx === setIndex ? { ...s, done: !s.done } : s));
        return { ...ex, sets: newSets };
      })
    );
  };

  const handleUpdateSetField = (
    exerciseId: string,
    setIndex: number,
    patch: Partial<Pick<SetEntry, 'reps' | 'weightKg'>>
  ) => {
    persistExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        return {
          ...ex,
          sets: ex.sets.map((s, idx) => (idx === setIndex ? { ...s, ...patch } : s)),
        };
      })
    );
  };

  const handleAddSet = (exerciseId: string) => {
    persistExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId) return ex;
        const last = ex.sets[ex.sets.length - 1];
        return {
          ...ex,
          sets: [
            ...ex.sets,
            {
              setNum: ex.sets.length + 1,
              reps: last?.reps || '10',
              weightKg: last?.weightKg ?? 20,
              done: false,
            },
          ],
        };
      })
    );
  };

  const handleRemoveSet = (exerciseId: string, setIndex: number) => {
    persistExercises((prev) =>
      prev.map((ex) => {
        if (ex.id !== exerciseId || ex.sets.length <= 1) return ex;
        const nextSets = ex.sets
          .filter((_, idx) => idx !== setIndex)
          .map((s, idx) => ({ ...s, setNum: idx + 1 }));
        return { ...ex, sets: nextSets };
      })
    );
  };

  const handleResetSplitSets = () => {
    persistExercises((prev) =>
      prev.map((ex) =>
        ex.split === activeSplit ? { ...ex, sets: ex.sets.map((s) => ({ ...s, done: false })) } : ex
      )
    );
  };

  const handleAddExercise = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newExName.trim();
    if (!clean) return;
    const newEx: Exercise = {
      id: `ex_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: clean,
      split: activeSplit,
      notes: newExNotes.trim() || undefined,
      sets: [
        { setNum: 1, reps: '10', weightKg: 20, done: false },
        { setNum: 2, reps: '10', weightKg: 20, done: false },
        { setNum: 3, reps: '10', weightKg: 20, done: false },
      ],
    };
    persistExercises((prev) => [...prev, newEx]);
    setNewExName('');
    setNewExNotes('');
    setAddingExercise(false);
  };

  const handleDeleteExercise = (id: string) => {
    persistExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const handleToggleDayPill = (idx: number) => {
    const cycle: Record<string, string> = {
      rest: 'done',
      done: 'missed',
      missed: 'rest',
      today: 'done',
    };
    setPills30((prev) => {
      const updated = [...prev];
      updated[idx] = cycle[updated[idx]] || 'done';
      try {
        localStorage.setItem('cadence_gym_pills30', JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  // Directional weight progression percentage (doesn't climb if moving away from target)
  const goalDiff = targetWeight - startWeight;
  let weightProgressPct = 0;
  if (Math.abs(targetWeight - currentWeight) < 0.1) {
    weightProgressPct = 100;
  } else if (Math.abs(goalDiff) > 0.01) {
    const raw = ((currentWeight - startWeight) / goalDiff) * 100;
    weightProgressPct = Math.max(0, Math.min(100, Math.round(raw)));
  }

  const filteredExercises = exercises.filter((ex) => ex.split === activeSplit);
  const donePillsCount = pills30.filter((p) => p === 'done').length;

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Banner */}
      <PageCover
        pageId="gym"
        title="Workouts"
        subtitle="Sessions, splits and progress."
        coverGradient="from-[#2e1919] via-[#1c1417] to-[#121215]"
      />

      {/* Hypertrophy Metrics & Weight Progression Tracker */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Weight Tracker Card */}
        <div className="md:col-span-2 p-5 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-lg flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
                <Scale className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Bodyweight Goal Progression</h3>
                <p className="text-xs font-mono text-zinc-400">
                  Current: {currentWeight.toFixed(1)} kg → Goal: {targetWeight.toFixed(1)} kg
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-2xl font-mono font-bold text-white">{currentWeight.toFixed(1)}</span>
              <span className="text-xs font-mono text-zinc-400 ml-1">kg</span>
            </div>
          </div>

          {/* Notion Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-zinc-400">
                {Math.abs(targetWeight - currentWeight) < 0.1
                  ? 'Goal reached!'
                  : `${Math.abs(targetWeight - currentWeight).toFixed(1)} kg to goal`}
              </span>
              <span className="text-emerald-400 font-bold">{weightProgressPct}% complete</span>
            </div>
            <div className="w-full h-3 rounded-full bg-zinc-800/80 overflow-hidden p-0.5 border border-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-500 via-rose-500 to-emerald-400 transition-all duration-500"
                style={{ width: `${weightProgressPct}%` }}
              />
            </div>
          </div>

          {/* Quick Weigh-in adjustment */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.05] text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Weight:</span>
              <button
                onClick={() => handleUpdateWeight(Math.max(30, currentWeight - 0.2))}
                className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center"
              >
                -
              </button>
              <input
                type="number"
                step="0.1"
                value={weightDraft}
                onChange={(e) => {
                  setWeightDraft(e.target.value);
                  const v = parseFloat(e.target.value);
                  if (!isNaN(v) && v >= 20 && v <= 400) {
                    setCurrentWeight(v);
                    try {
                      localStorage.setItem('cadence_gym_weight', String(v));
                    } catch {}
                  }
                }}
                onBlur={() => setWeightDraft(String(currentWeight))}
                className="w-16 bg-[#1a1a20] border border-white/10 rounded-lg px-2 py-1 text-center text-white text-xs font-mono focus:outline-none"
              />
              <button
                onClick={() => handleUpdateWeight(currentWeight + 0.2)}
                className="w-7 h-7 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center"
              >
                +
              </button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-zinc-500">Target Goal:</span>
              <input
                type="number"
                step="0.5"
                value={targetDraft}
                onChange={(e) => {
                  setTargetDraft(e.target.value);
                  const v = parseFloat(e.target.value);
                  if (!isNaN(v) && v >= 20 && v <= 400) {
                    handleUpdateTarget(v);
                  }
                }}
                onBlur={() => setTargetDraft(String(targetWeight))}
                className="w-16 bg-[#1a1a20] border border-white/10 rounded-lg px-2 py-1 text-center text-white text-xs font-mono focus:outline-none"
              />
              <span className="text-zinc-400">kg</span>
            </div>
          </div>
        </div>

        {/* 30-Day Consistency Streak */}
        <div className="p-5 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-300">
                  30-Day Training Streak
                </h3>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold tabular-nums">{donePillsCount}/30</span>
            </div>
            <p className="text-xs text-zinc-400">Click to log your workout completion for each day.</p>
          </div>

          <div className="grid grid-cols-10 gap-1.5 my-3">
            {pills30.map((status, i) => (
              <button
                key={i}
                onClick={() => handleToggleDayPill(i)}
                title={`Day ${i + 1}: ${status}`}
                className={`w-full aspect-square rounded-md text-[9px] font-mono flex items-center justify-center transition ${
                  status === 'done'
                    ? 'bg-emerald-500 text-black font-bold'
                    : status === 'today'
                    ? 'border-2 border-amber-400 text-amber-300 bg-amber-400/20 animate-pulse'
                    : status === 'missed'
                    ? 'bg-rose-500/30 text-rose-300'
                    : 'bg-white/[0.05] text-zinc-600'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 pt-2 border-t border-white/[0.05]">
            <span className="text-emerald-400">Done</span>
            <span className="text-amber-300">Today</span>
            <span className="text-rose-400">Missed</span>
            <span>Rest</span>
          </div>
        </div>
      </div>

      {/* Split Selector Tabs */}
      <div className="flex flex-col space-y-4">
        <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3 overflow-x-auto">
          {(['Push', 'Pull', 'Legs', 'Core & Cardio'] as const).map((split) => (
            <button
              key={split}
              onClick={() => setActiveSplit(split)}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-semibold transition shrink-0 flex items-center gap-2 ${
                activeSplit === split
                  ? 'bg-white text-black shadow-md'
                  : 'bg-white/[0.04] text-zinc-400 hover:text-white hover:bg-white/[0.08]'
              }`}
            >
              <span>{split === 'Push' ? 'Push' : split === 'Pull' ? 'Pull' : split === 'Legs' ? 'Legs' : 'Core'}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/10">
                {exercises.filter((e) => e.split === split).length}
              </span>
            </button>
          ))}

          <div className="ml-auto flex items-center gap-2 shrink-0">
            {filteredExercises.some((ex) => ex.sets.some((s) => s.done)) && (
              <button
                onClick={handleResetSplitSets}
                title="Uncheck all sets for a new session"
                className="px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-xs font-mono text-zinc-400 hover:text-white transition flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Sets</span>
              </button>
            )}
            <button
              onClick={() => setAddingExercise((v) => !v)}
              className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-zinc-200 transition flex items-center gap-1.5"
            >
              {addingExercise ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{addingExercise ? 'Cancel' : 'Add Exercise'}</span>
            </button>
          </div>
        </div>

        {/* Inline Add Exercise Form */}
        {addingExercise && (
          <form
            onSubmit={handleAddExercise}
            className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-col sm:flex-row gap-2.5"
          >
            <input
              autoFocus
              required
              value={newExName}
              onChange={(e) => setNewExName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setAddingExercise(false);
              }}
              placeholder={`Exercise name for ${activeSplit} (e.g. Bench Press)`}
              className="flex-1 bg-black/50 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
            />
            <input
              value={newExNotes}
              onChange={(e) => setNewExNotes(e.target.value)}
              placeholder="Notes (optional)"
              className="sm:w-56 bg-black/50 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
            />
            <button
              type="submit"
              disabled={!newExName.trim()}
              className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono disabled:opacity-40 hover:bg-zinc-200 transition shrink-0"
            >
              Add to {activeSplit === 'Core & Cardio' ? 'Core' : activeSplit}
            </button>
          </form>
        )}

        {/* Exercises Database Table */}
        <div className="space-y-4">
          {filteredExercises.map((exercise) => (
            <div
              key={exercise.id}
              className="p-5 rounded-2xl bg-[#121216] border border-white/[0.08] shadow-md space-y-4 group"
            >
              <div className="flex items-start justify-between gap-3">
                {editingExercise?.id === exercise.id && editingExercise ? (
                  <div className="flex-1 flex flex-col sm:flex-row gap-2">
                    <input
                      autoFocus
                      value={editingExercise.name}
                      onChange={(e) => setEditingExercise({ ...editingExercise, name: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') setEditingExercise(null);
                      }}
                      className="flex-1 bg-black/50 border border-white/15 rounded-xl px-3 py-1.5 text-sm text-white focus:outline-none"
                    />
                    <input
                      value={editingExercise.notes}
                      onChange={(e) => setEditingExercise({ ...editingExercise, notes: e.target.value })}
                      placeholder="Notes (optional)"
                      className="sm:w-44 bg-black/50 border border-white/15 rounded-xl px-3 py-1.5 text-xs text-zinc-200 focus:outline-none"
                    />
                    <select
                      value={editingExercise.split}
                      onChange={(e) => setEditingExercise({ ...editingExercise, split: e.target.value as SplitName })}
                      className="bg-zinc-900 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none"
                    >
                      {(['Push', 'Pull', 'Legs', 'Core & Cardio'] as SplitName[]).map((sp) => (
                        <option key={sp} value={sp} className="bg-zinc-900 text-white">{sp}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!editingExercise.name.trim()) return;
                        persistExercises((prev) =>
                          prev.map((ex) =>
                            ex.id === editingExercise.id
                              ? {
                                  ...ex,
                                  name: editingExercise.name.trim(),
                                  notes: editingExercise.notes.trim() || undefined,
                                  split: editingExercise.split,
                                }
                              : ex
                          )
                        );
                        setEditingExercise(null);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/30"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingExercise(null)}
                      className="px-2 py-1.5 text-zinc-400 hover:text-white text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <h4 className="text-base font-semibold text-white group-hover:text-amber-300 transition">
                        {exercise.name}
                      </h4>
                      {exercise.notes && (
                        <p className="text-xs italic text-zinc-400 mt-0.5">{exercise.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-xs font-mono text-zinc-400 tabular-nums hidden sm:inline">
                        {exercise.sets.filter((s) => s.done).length}/{exercise.sets.length} sets completed
                      </span>
                      <button
                        onClick={() => handleAddSet(exercise.id)}
                        className="px-2 py-1 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-[10px] font-mono text-zinc-300 transition"
                        title="Add another set"
                      >
                        + Set
                      </button>
                      <button
                        onClick={() =>
                          setEditingExercise({
                            id: exercise.id,
                            name: exercise.name,
                            notes: exercise.notes || '',
                            split: exercise.split,
                          })
                        }
                        className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 text-zinc-500 hover:text-white transition"
                        title="Edit exercise"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteExercise(exercise.id)}
                        className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 text-zinc-500 hover:text-rose-400 transition"
                        title="Delete exercise"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Sets Table */}
              <div className="border border-white/[0.06] rounded-xl overflow-hidden bg-black/20">
                <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-white/[0.02] border-b border-white/[0.06] text-[10px] font-mono text-zinc-400 uppercase">
                  <div className="col-span-2">Set</div>
                  <div className="col-span-4">Target Reps</div>
                  <div className="col-span-4">Weight (kg)</div>
                  <div className="col-span-2 text-right">Log</div>
                </div>

                <div className="divide-y divide-white/[0.04]">
                  {exercise.sets.map((set, sIdx) => (
                    <div
                      key={sIdx}
                      className={`grid grid-cols-12 gap-2 px-4 py-2 items-center text-xs font-mono transition ${
                        set.done ? 'bg-emerald-500/[0.06]' : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <div className="col-span-2 font-bold text-zinc-300 flex items-center gap-1.5">
                        <span>#{set.setNum}</span>
                        {exercise.sets.length > 1 && (
                          <button
                            onClick={() => handleRemoveSet(exercise.id, sIdx)}
                            title="Remove set"
                            className="opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 text-zinc-600 hover:text-rose-400 transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                      <div className="col-span-4">
                        <input
                          value={set.reps}
                          onChange={(e) =>
                            handleUpdateSetField(exercise.id, sIdx, { reps: e.target.value })
                          }
                          aria-label="Target reps"
                          className="w-20 bg-transparent hover:bg-white/[0.05] focus:bg-black/40 border border-transparent focus:border-white/15 rounded-md px-2 py-1 text-zinc-200 focus:outline-none"
                        />
                      </div>
                      <div className="col-span-4 flex items-center gap-1">
                        <input
                          type="number"
                          step="0.5"
                          value={set.weightKg}
                          onChange={(e) =>
                            handleUpdateSetField(exercise.id, sIdx, {
                              weightKg: Math.max(0, parseFloat(e.target.value) || 0),
                            })
                          }
                          aria-label="Weight in kg"
                          className="w-20 bg-transparent hover:bg-white/[0.05] focus:bg-black/40 border border-transparent focus:border-white/15 rounded-md px-2 py-1 text-white font-semibold focus:outline-none"
                        />
                        <span className="text-zinc-500 text-[11px]">kg</span>
                      </div>
                      <div className="col-span-2 text-right">
                        <button
                          onClick={() => handleToggleSet(exercise.id, sIdx)}
                          className={`w-6 h-6 rounded-md inline-flex items-center justify-center transition ${
                            set.done
                              ? 'bg-emerald-500 text-black shadow-sm'
                              : 'bg-white/10 hover:bg-white/20 text-zinc-400'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {filteredExercises.length === 0 && (
            <div className="py-12 text-center text-sm font-mono text-zinc-500 border border-dashed border-white/10 rounded-2xl">
              No exercises added for {activeSplit}. Click &ldquo;Add Exercise&rdquo; above.
            </div>
          )}
        </div>
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="gym" />
    </div>
  );
}
