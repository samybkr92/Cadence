'use client';

import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Plus,
  Trash2,
  TrendingUp,
  Flame,
  CheckCircle2,
  Scale,
  Calendar,
  Sparkles,
  ChevronRight,
  Check,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';

interface Exercise {
  id: string;
  name: string;
  split: 'Push' | 'Pull' | 'Legs' | 'Core & Cardio';
  sets: { setNum: number; reps: string; weightKg: number; done: boolean }[];
  notes?: string;
}

const DEFAULT_EXERCISES: Exercise[] = [
  // Push
  {
    id: 'e1',
    name: 'Incline Dumbbell Press',
    split: 'Push',
    sets: [
      { setNum: 1, reps: '10-12', weightKg: 20, done: true },
      { setNum: 2, reps: '8-10', weightKg: 22, done: true },
      { setNum: 3, reps: '8-10', weightKg: 24, done: false },
      { setNum: 4, reps: 'Failure', weightKg: 22, done: false },
    ],
    notes: 'Focus on 3-second eccentric contraction and deep chest stretch.',
  },
  {
    id: 'e2',
    name: 'Standing Overhead Barbell Press',
    split: 'Push',
    sets: [
      { setNum: 1, reps: '10', weightKg: 35, done: true },
      { setNum: 2, reps: '8', weightKg: 40, done: false },
      { setNum: 3, reps: '8', weightKg: 40, done: false },
    ],
  },
  {
    id: 'e3',
    name: 'Cable Lateral Raises',
    split: 'Push',
    sets: [
      { setNum: 1, reps: '15', weightKg: 7.5, done: false },
      { setNum: 2, reps: '12', weightKg: 10, done: false },
      { setNum: 3, reps: '15 (dropset)', weightKg: 7.5, done: false },
    ],
  },
  {
    id: 'e4',
    name: 'Triceps Rope Pushdowns',
    split: 'Push',
    sets: [
      { setNum: 1, reps: '12', weightKg: 25, done: false },
      { setNum: 2, reps: '12', weightKg: 27.5, done: false },
      { setNum: 3, reps: '10', weightKg: 30, done: false },
    ],
  },

  // Pull
  {
    id: 'e5',
    name: 'Lat Pulldown / Weighted Pull-ups',
    split: 'Pull',
    sets: [
      { setNum: 1, reps: '10', weightKg: 55, done: false },
      { setNum: 2, reps: '8', weightKg: 60, done: false },
      { setNum: 3, reps: '8', weightKg: 65, done: false },
    ],
  },
  {
    id: 'e6',
    name: 'Chest-Supported T-Bar Row',
    split: 'Pull',
    sets: [
      { setNum: 1, reps: '10', weightKg: 40, done: false },
      { setNum: 2, reps: '10', weightKg: 45, done: false },
      { setNum: 3, reps: '8', weightKg: 50, done: false },
    ],
  },
  {
    id: 'e7',
    name: 'Incline Dumbbell Bicep Curls',
    split: 'Pull',
    sets: [
      { setNum: 1, reps: '12', weightKg: 12, done: false },
      { setNum: 2, reps: '10', weightKg: 14, done: false },
      { setNum: 3, reps: '10', weightKg: 14, done: false },
    ],
  },

  // Legs
  {
    id: 'e8',
    name: 'Barbell Back Squats',
    split: 'Legs',
    sets: [
      { setNum: 1, reps: '10', weightKg: 60, done: false },
      { setNum: 2, reps: '8', weightKg: 70, done: false },
      { setNum: 3, reps: '6', weightKg: 75, done: false },
    ],
  },
  {
    id: 'e9',
    name: 'Romanian Deadlifts (RDL)',
    split: 'Legs',
    sets: [
      { setNum: 1, reps: '10', weightKg: 60, done: false },
      { setNum: 2, reps: '10', weightKg: 65, done: false },
      { setNum: 3, reps: '8', weightKg: 70, done: false },
    ],
  },
];

export default function GymFitnessPage() {
  const [exercises, setExercises] = useState<Exercise[]>(DEFAULT_EXERCISES);
  const [activeSplit, setActiveSplit] = useState<'Push' | 'Pull' | 'Legs' | 'Core & Cardio'>('Push');
  const [currentWeight, setCurrentWeight] = useState<number>(72.5);
  const [targetWeight, setTargetWeight] = useState<number>(80.0);
  const [startWeight, setStartWeight] = useState<number>(70.0);

  // 30 Days consistency pills
  const [pills30, setPills30] = useState<string[]>(
    Array.from({ length: 30 }, (_, i) => (i < 12 ? 'done' : i === 12 ? 'today' : 'rest'))
  );

  // Load from local storage
  useEffect(() => {
    try {
      const savedEx = localStorage.getItem('cadence_gym_exercises');
      if (savedEx) setExercises(JSON.parse(savedEx));
      const savedWeight = localStorage.getItem('cadence_gym_weight');
      if (savedWeight) setCurrentWeight(parseFloat(savedWeight));
      const savedTarget = localStorage.getItem('cadence_gym_target_weight');
      if (savedTarget) setTargetWeight(parseFloat(savedTarget));
      const savedStart = localStorage.getItem('cadence_gym_start_weight');
      if (savedStart) setStartWeight(parseFloat(savedStart));
    } catch (e) {}
  }, []);

  const persistExercises = (items: Exercise[]) => {
    setExercises(items);
    try {
      localStorage.setItem('cadence_gym_exercises', JSON.stringify(items));
    } catch (e) {}
  };

  const handleUpdateWeight = (val: number) => {
    setCurrentWeight(val);
    try {
      localStorage.setItem('cadence_gym_weight', val.toString());
    } catch (e) {}
  };

  const handleUpdateTarget = (val: number) => {
    setTargetWeight(val);
    try {
      localStorage.setItem('cadence_gym_target_weight', val.toString());
    } catch (e) {}
  };

  const handleToggleSet = (exerciseId: string, setIndex: number) => {
    const updated = exercises.map((ex) => {
      if (ex.id !== exerciseId) return ex;
      const newSets = [...ex.sets];
      newSets[setIndex] = { ...newSets[setIndex], done: !newSets[setIndex].done };
      return { ...ex, sets: newSets };
    });
    persistExercises(updated);
  };

  const handleAddExercise = (split: 'Push' | 'Pull' | 'Legs' | 'Core & Cardio') => {
    const name = prompt(`Enter exercise name for ${split}:`);
    if (!name?.trim()) return;

    const newEx: Exercise = {
      id: `ex_${Date.now()}`,
      name: name.trim(),
      split,
      sets: [
        { setNum: 1, reps: '10', weightKg: 20, done: false },
        { setNum: 2, reps: '10', weightKg: 20, done: false },
        { setNum: 3, reps: '10', weightKg: 20, done: false },
      ],
    };
    persistExercises([...exercises, newEx]);
  };

  const handleDeleteExercise = (id: string) => {
    persistExercises(exercises.filter((ex) => ex.id !== id));
  };

  const handleToggleDayPill = (idx: number) => {
    const cycle: Record<string, string> = {
      rest: 'done',
      done: 'missed',
      missed: 'rest',
      today: 'done',
    };
    const updated = [...pills30];
    updated[idx] = cycle[updated[idx]] || 'done';
    setPills30(updated);
  };

  // Weight progression percentage
  const totalGoalDelta = Math.abs(targetWeight - startWeight) || 1;
  const currentProgressDelta = Math.abs(currentWeight - startWeight);
  const weightProgressPct = Math.min(100, Math.round((currentProgressDelta / totalGoalDelta) * 100));

  const filteredExercises = exercises.filter((ex) => ex.split === activeSplit);

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Banner */}
      <PageCover
        title="Workout & Fitness Tracker"
        subtitle="PROGRESSIVE OVERLOAD • CUSTOM SPLITS • STRENGTH & HYPERTROPHY"
        icon="🏋️‍♂️"
        coverGradient="from-[#2e1919] via-[#1c1417] to-[#121215]"
        coverImage="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1600&auto=format&fit=crop"
        quote="“Consistency beats intensity. Every rep compounds over time.”"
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
                style={{ width: `${Math.max(5, weightProgressPct)}%` }}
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
                value={currentWeight}
                onChange={(e) => handleUpdateWeight(parseFloat(e.target.value) || currentWeight)}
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
                value={targetWeight}
                onChange={(e) => handleUpdateTarget(parseFloat(e.target.value) || targetWeight)}
                className="w-16 bg-[#1a1a20] border border-white/10 rounded-lg px-2 py-1 text-center text-white text-xs font-mono focus:outline-none"
              />
              <span className="text-zinc-400">kg</span>
            </div>
          </div>
        </div>

        {/* 30-Day Consistency Streak */}
        <div className="p-5 rounded-2xl bg-[#141418] border border-white/[0.08] shadow-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-zinc-300">
                30-Day Training Streak
              </h3>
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
            <span>🟩 Workout Done</span>
            <span>🟨 Today</span>
            <span>⬜ Rest</span>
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
              <span>{split === 'Push' ? '🔥 Push' : split === 'Pull' ? '⚡ Pull' : split === 'Legs' ? '🦵 Legs' : '🧘 Core'}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/10">
                {exercises.filter((e) => e.split === split).length}
              </span>
            </button>
          ))}

          <button
            onClick={() => handleAddExercise(activeSplit)}
            className="ml-auto px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-mono text-zinc-200 transition flex items-center gap-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Exercise</span>
          </button>
        </div>

        {/* Exercises Database Table */}
        <div className="space-y-4">
          {filteredExercises.map((exercise) => (
            <div
              key={exercise.id}
              className="p-5 rounded-2xl bg-[#121216] border border-white/[0.08] shadow-md space-y-4 group"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-semibold text-white group-hover:text-amber-300 transition">
                    {exercise.name}
                  </h4>
                  {exercise.notes && (
                    <p className="text-xs italic text-zinc-400 mt-0.5">{exercise.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-zinc-400">
                    {exercise.sets.filter((s) => s.done).length}/{exercise.sets.length} sets completed
                  </span>
                  <button
                    onClick={() => handleDeleteExercise(exercise.id)}
                    className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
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
                      className={`grid grid-cols-12 gap-2 px-4 py-2.5 items-center text-xs font-mono transition ${
                        set.done ? 'bg-emerald-500/[0.06]' : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <div className="col-span-2 font-bold text-zinc-300">#{set.setNum}</div>
                      <div className="col-span-4 text-zinc-300">{set.reps} reps</div>
                      <div className="col-span-4 text-white font-semibold">{set.weightKg} kg</div>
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
    </div>
  );
}
