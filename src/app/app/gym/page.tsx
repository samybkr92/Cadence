'use client';

import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Check,
  Plus,
  Trash2,
  TrendingUp,
  Activity,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function GymHubPage() {
  const [splitName, setSplitName] = useState<string>('Push');
  const [exercises, setExercises] = useState<any[]>([]);
  const [pills30, setPills30] = useState<string[]>(
    Array.from({ length: 30 }, (_, i) => (i === 29 ? 'today' : 'rest'))
  );
  const [workoutActive, setWorkoutActive] = useState<boolean>(false);

  // New exercise inputs
  const [newExName, setNewExName] = useState<string>('');
  const [newExSets, setNewExSets] = useState<number>(4);
  const [newExReps, setNewExReps] = useState<string>('8-10');
  const [newExWeight, setNewExWeight] = useState<number>(135);

  const fetchGymData = async () => {
    try {
      const resEx = await fetch('/api/modules/gym');
      const dataEx = await resEx.json();
      if (Array.isArray(dataEx)) setExercises(dataEx);

      const resPref = await fetch('/api/preferences');
      const dataPref = await resPref.json();
      if (dataPref?.activeSplitName) setSplitName(dataPref.activeSplitName);
      if (dataPref?.gym30DaysJson) {
        try {
          setPills30(JSON.parse(dataPref.gym30DaysJson));
        } catch (e) {}
      }
    } catch (e) {}
  };

  useEffect(() => {
    fetchGymData();
  }, []);

  const handleSplitChange = async (name: string) => {
    setSplitName(name);
    try {
      await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeSplitName: name }),
      });
    } catch (e) {}
  };

  const handleStartWorkout = async () => {
    const updatedPills = [...pills30];
    updatedPills[29] = 'done';
    setPills30(updatedPills);
    setWorkoutActive(true);
    try {
      await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gym30DaysJson: JSON.stringify(updatedPills) }),
      });
    } catch (e) {}
  };

  const handleTogglePill = async (index: number) => {
    const cycle: Record<string, string> = {
      rest: 'done',
      done: 'missed',
      missed: 'rest',
      today: 'done',
    };
    const updated = [...pills30];
    updated[index] = cycle[updated[index]] || 'done';
    setPills30(updated);
    try {
      await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gym30DaysJson: JSON.stringify(updated) }),
      });
    } catch (e) {}
  };

  const handleAddExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExName.trim()) return;

    try {
      const res = await fetch('/api/modules/gym', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newExName.trim(),
          splitName,
          sets: newExSets,
          reps: newExReps,
          weightLbs: newExWeight,
          completedSets: 0,
        }),
      });
      if (res.ok) {
        setNewExName('');
        fetchGymData();
      }
    } catch (e) {}
  };

  const handleToggleSet = async (ex: any, setIdx: number) => {
    const newCompleted = setIdx + 1 === ex.completedSets ? setIdx : setIdx + 1;
    try {
      await fetch('/api/modules/gym', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: ex.id,
          completedSets: newCompleted,
        }),
      });
      fetchGymData();
    } catch (e) {}
  };

  const handleDeleteExercise = async (id: string) => {
    try {
      await fetch(`/api/modules/gym?id=${id}`, { method: 'DELETE' });
      fetchGymData();
    } catch (e) {}
  };

  // KPIs
  const totalReps = exercises.reduce((acc, ex) => {
    const numericReps = parseInt(ex.reps.split('-')[0]) || 8;
    return acc + (ex.completedSets || 0) * numericReps;
  }, 0);

  const maxLbs = exercises.reduce((max, ex) => Math.max(max, ex.weightLbs || 0), 0);
  const workoutHours = ((exercises.length * 12) / 60).toFixed(1);

  const volumeData = [
    { week: 'W1', volume: Math.round(maxLbs * 8 * 0.4) },
    { week: 'W2', volume: Math.round(maxLbs * 8 * 0.55) },
    { week: 'W3', volume: Math.round(maxLbs * 8 * 0.7) },
    { week: 'W4', volume: Math.round(maxLbs * 8 * 0.65) },
    { week: 'W5', volume: Math.round(maxLbs * 8 * 0.8) },
    { week: 'W6', volume: Math.round(maxLbs * 8 * 0.85) },
    { week: 'W7', volume: Math.round(maxLbs * 8 * 0.92) },
    { week: 'W8', volume: Math.round(maxLbs * 8 * 1.0) },
  ];

  const weeklyRepsData = [
    { day: 'Sun', reps: Math.round(totalReps * 0.1) },
    { day: 'Mon', reps: Math.round(totalReps * 0.25) },
    { day: 'Tue', reps: Math.round(totalReps * 0.2) },
    { day: 'Wed', reps: Math.round(totalReps * 0.15) },
    { day: 'Thu', reps: Math.round(totalReps * 0.2) },
    { day: 'Fri', reps: Math.round(totalReps * 0.1) },
    { day: 'Sat', reps: 0 },
  ];

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Workout & Gym
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Workout routine, sets, reps, and workout splits
          </p>
        </div>

        {/* Split Selector Pills */}
        <div className="flex items-center gap-1.5 bg-zinc-900/60 p-1 rounded-lg border border-zinc-800/80">
          {['Push', 'Pull', 'Legs', 'Upper', 'Lower'].map((s) => (
            <button
              key={s}
              onClick={() => handleSplitChange(s)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                splitName === s
                  ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Cards & Workout Trigger */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 flex flex-col justify-between space-y-2">
          <span className="text-xs text-zinc-400">Active Split</span>
          <div className="text-xl font-semibold text-zinc-100">{splitName} Day</div>
          <button
            onClick={handleStartWorkout}
            className={`w-full py-1.5 rounded-md text-xs font-medium transition flex items-center justify-center gap-1.5 ${
              workoutActive
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-zinc-100 text-zinc-950 hover:bg-white'
            }`}
          >
            {workoutActive ? <Check className="w-3.5 h-3.5" /> : null}
            <span>{workoutActive ? 'Completed Today' : 'Mark as Done Today'}</span>
          </button>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-1">
          <span className="text-xs text-zinc-400">Total Movements</span>
          <div className="text-xl font-mono font-semibold text-zinc-100">{exercises.length}</div>
          <span className="text-[11px] text-zinc-500">Scheduled for {splitName}</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-1">
          <span className="text-xs text-zinc-400">Reps Completed</span>
          <div className="text-xl font-mono font-semibold text-zinc-100">{totalReps}</div>
          <span className="text-[11px] text-zinc-500">Across all working sets</span>
        </div>

        <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-1">
          <span className="text-xs text-zinc-400">Top Weight</span>
          <div className="text-xl font-mono font-semibold text-zinc-100">{maxLbs} lbs</div>
          <span className="text-[11px] text-zinc-500">Heaviest tracked lift</span>
        </div>
      </div>

      {/* 30-Day Activity Grid */}
      <div className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300">
            30-Day Consistency
          </span>
          <div className="flex items-center gap-3 text-[11px] text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-zinc-100 inline-block" /> Done
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full border border-dashed border-zinc-500 inline-block" /> Rest
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full border border-blue-500 inline-block" /> Today
            </span>
          </div>
        </div>

        <div className="grid grid-cols-10 gap-2">
          {pills30.map((status, idx) => (
            <button
              key={idx}
              onClick={() => handleTogglePill(idx)}
              title={`Day ${idx + 1}: ${status}`}
              className={`h-7 rounded-md flex items-center justify-center text-xs font-mono transition ${
                status === 'done'
                  ? 'bg-zinc-100 text-zinc-950 font-semibold'
                  : status === 'today'
                  ? 'border border-blue-500 bg-blue-500/10 text-blue-300'
                  : status === 'missed'
                  ? 'bg-zinc-900 text-zinc-600 border border-zinc-800'
                  : 'border border-dashed border-zinc-700 text-zinc-500 hover:border-zinc-500'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Exercise Sets Logger */}
      <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-4 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
          <span className="text-xs font-medium text-zinc-200">
            {splitName} Exercises & Sets
          </span>
          <span className="text-[11px] text-zinc-500">
            Click set buttons to mark completed
          </span>
        </div>

        {/* Exercises List */}
        <div className="space-y-2">
          {exercises.length === 0 ? (
            <div className="py-10 text-center text-zinc-400 text-xs">
              No exercises logged for {splitName}. Add one below.
            </div>
          ) : (
            exercises.map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between p-3 rounded-lg bg-zinc-900/60 border border-zinc-800/70 hover:border-zinc-700 transition group"
              >
                <div>
                  <div className="text-xs font-medium text-zinc-100">{ex.name}</div>
                  <div className="text-[11px] text-zinc-400 font-mono">
                    {ex.weightLbs} lbs · {ex.reps} reps
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: ex.sets || 4 }).map((_, sIdx) => {
                    const isComplete = sIdx < (ex.completedSets || 0);
                    return (
                      <button
                        key={sIdx}
                        onClick={() => handleToggleSet(ex, sIdx)}
                        className={`w-7 h-7 rounded-md text-[11px] font-mono font-medium transition ${
                          isComplete
                            ? 'bg-zinc-100 text-zinc-950 font-semibold'
                            : 'bg-zinc-800/80 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
                        }`}
                      >
                        S{sIdx + 1}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => handleDeleteExercise(ex.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-red-400 transition ml-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Add Exercise Form */}
        <form onSubmit={handleAddExercise} className="grid grid-cols-12 gap-2 pt-3 border-t border-zinc-800/80">
          <input
            type="text"
            value={newExName}
            onChange={(e) => setNewExName(e.target.value)}
            placeholder="Exercise name (e.g. Barbell Bench Press)..."
            className="col-span-6 px-3 py-1.5 rounded-md bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-600"
          />
          <input
            type="number"
            value={newExWeight || ''}
            onChange={(e) => setNewExWeight(parseFloat(e.target.value) || 0)}
            placeholder="Weight (lbs)"
            className="col-span-2 px-3 py-1.5 rounded-md bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-100 font-mono text-center focus:outline-none focus:border-zinc-600"
          />
          <input
            type="text"
            value={newExReps}
            onChange={(e) => setNewExReps(e.target.value)}
            placeholder="Reps (e.g. 8-10)"
            className="col-span-2 px-3 py-1.5 rounded-md bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-100 font-mono text-center focus:outline-none focus:border-zinc-600"
          />
          <button
            type="submit"
            className="col-span-2 px-3 py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center justify-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
        </form>
      </div>
    </div>
  );
}
