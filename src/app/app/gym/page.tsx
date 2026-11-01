'use client';

import React, { useState, useEffect } from 'react';
import {
  Dumbbell,
  Play,
  Check,
  Plus,
  Trash2,
  TrendingUp,
  Activity,
  Flame,
  Award,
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

  // KPIs computed dynamically
  const totalReps = exercises.reduce((acc, ex) => {
    const numericReps = parseInt(ex.reps.split('-')[0]) || 8;
    return acc + (ex.completedSets || 0) * numericReps;
  }, 0);

  const maxLbs = exercises.reduce((max, ex) => Math.max(max, ex.weightLbs || 0), 0);
  const workoutHours = ((exercises.length * 12) / 60).toFixed(1);

  // Dynamic Volume trend data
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

  // Daily reps bar data
  const weeklyRepsData = [
    { day: 'S', reps: Math.round(totalReps * 0.1) },
    { day: 'M', reps: Math.round(totalReps * 0.25) },
    { day: 'T', reps: Math.round(totalReps * 0.2) },
    { day: 'W', reps: Math.round(totalReps * 0.15) },
    { day: 'T', reps: Math.round(totalReps * 0.2) },
    { day: 'F', reps: Math.round(totalReps * 0.1) },
    { day: 'S', reps: 0 },
  ];

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col gap-6 font-sans text-white select-none">
      {/* 1. ATHLETIC HERO & SPLIT SELECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Workout Hero Card (7 Cols) */}
        <div className="lg:col-span-7 cadence-card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <span className="text-[10px] font-mono tracking-widest uppercase text-zinc-400 flex items-center gap-2">
                <Dumbbell className="w-4 h-4 text-white" strokeWidth={1.75} />
                Athletic Gym Hub // Active Split
              </span>
              <span className="text-[10px] font-mono bg-white/10 text-white px-2.5 py-0.5 rounded-full">
                TODAY SESSION
              </span>
            </div>

            {/* Split Selector Pills */}
            <div className="flex items-center gap-2 mb-6">
              {['Push', 'Pull', 'Legs', 'Upper', 'Lower'].map((s) => (
                <button
                  key={s}
                  onClick={() => handleSplitChange(s)}
                  className={`px-4 py-2 rounded-xl text-xs font-mono transition-all ${
                    splitName === s
                      ? 'border border-dashed border-white bg-white/10 text-white font-bold'
                      : 'border border-white/5 bg-white/[0.03] text-zinc-400 hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 text-xs font-mono text-zinc-400 mb-6">
              <span>{exercises.length} Exercises Planned</span>
              <span>•</span>
              <span>Est. 60 Minutes</span>
              <span>•</span>
              <span>Rest Day Cycle</span>
            </div>
          </div>

          {/* Full-width Start Workout Button */}
          <button
            onClick={handleStartWorkout}
            className={`w-full py-3.5 rounded-2xl font-semibold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2.5 shadow-2xl ${
              workoutActive
                ? 'bg-emerald-400 text-black shadow-emerald-400/20'
                : 'bg-white text-black hover:bg-zinc-200 shadow-white/20'
            }`}
          >
            {workoutActive ? (
              <>
                <Check className="w-4 h-4" strokeWidth={2.5} /> Workout In Progress // Logged
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" /> Start Today's {splitName} Session
              </>
            )}
          </button>
        </div>

        {/* 3 KPI Square Cards (5 Cols) */}
        <div className="lg:col-span-5 grid grid-cols-3 gap-3">
          <div className="cadence-card p-4 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Time
            </span>
            <div className="my-2">
              <span className="text-2xl font-mono font-bold text-white">
                {workoutHours}
              </span>
              <span className="text-[11px] font-mono text-zinc-400 block">hours</span>
            </div>
            <span className="text-[9px] font-mono text-zinc-500">volume duration</span>
          </div>

          <div className="cadence-card p-4 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Reps
            </span>
            <div className="my-2">
              <span className="text-2xl font-mono font-bold text-white">
                {totalReps}
              </span>
              <span className="text-[11px] font-mono text-zinc-400 block">completed</span>
            </div>
            <span className="text-[9px] font-mono text-zinc-500">working sets</span>
          </div>

          <div className="cadence-card p-4 flex flex-col justify-between">
            <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider">
              Peak
            </span>
            <div className="my-2">
              <span className="text-2xl font-mono font-bold text-white">
                {maxLbs}
              </span>
              <span className="text-[11px] font-mono text-zinc-400 block">max lbs</span>
            </div>
            <span className="text-[9px] font-mono text-zinc-500">heaviest lift</span>
          </div>
        </div>
      </div>

      {/* 2. LAST 30 DAYS CAPSULE MATRIX (3x10 Grid) */}
      <div className="cadence-card p-6">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
            <h2 className="text-xs font-semibold uppercase tracking-wider font-mono">
              Last 30 Days Discipline Matrix (3x10 Grid)
            </h2>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-mono text-zinc-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-white inline-block" /> Done
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border border-dashed border-zinc-400 inline-block" /> Rest
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-zinc-700 inline-block" /> Missed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full border-2 border-blue-500 inline-block" /> Today
            </span>
          </div>
        </div>

        {/* 30 Capsule Pills Grid (3 rows x 10 cols) */}
        <div className="grid grid-cols-10 gap-2.5 sm:gap-3 py-2">
          {pills30.map((status, idx) => (
            <button
              key={idx}
              onClick={() => handleTogglePill(idx)}
              title={`Day ${idx + 1}: ${status} (Click to cycle)`}
              className={`h-7 rounded-full flex items-center justify-center transition-all text-[9px] font-mono ${
                status === 'done'
                  ? 'bg-white text-black font-bold shadow-sm'
                  : status === 'today'
                  ? 'border-2 border-blue-500 bg-blue-500/10 text-blue-300'
                  : status === 'missed'
                  ? 'bg-zinc-800 text-zinc-500 border border-white/5'
                  : 'border border-dashed border-white/30 text-zinc-500 hover:border-white/60'
              }`}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* 3. WORKING SETS LOGGER & ANALYTICS CHARTS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Working Sets Logger (7 Cols) */}
        <div className="lg:col-span-7 cadence-card p-6 flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
            <span className="text-xs font-semibold uppercase tracking-wider font-mono">
              Working Sets Logger // {splitName} Day
            </span>
            <span className="text-[10px] font-mono text-zinc-500">
              Click S1-S4 to toggle sets
            </span>
          </div>

          {/* Exercise Rows */}
          <div className="flex-1 space-y-2.5 overflow-y-auto mb-4">
            {exercises.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-center p-6 text-zinc-500 font-mono text-xs">
                <Dumbbell className="w-8 h-8 mb-2 text-zinc-600 stroke-1" />
                <span>Zero exercises listed for {splitName}. Add your movements below.</span>
              </div>
            ) : (
              exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-white/[0.03] border border-white/5 hover:border-white/10 transition-colors"
                >
                  <div>
                    <span className="text-xs font-medium text-white block">
                      {ex.name}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-400">
                      {ex.weightLbs} lbs • {ex.reps} reps
                    </span>
                  </div>

                  {/* S1 S2 S3 S4 Set Capsules */}
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: ex.sets || 4 }).map((_, sIdx) => {
                      const isComplete = sIdx < (ex.completedSets || 0);
                      return (
                        <button
                          key={sIdx}
                          onClick={() => handleToggleSet(ex, sIdx)}
                          className={`w-7 h-7 rounded-lg text-[10px] font-mono font-semibold transition-all ${
                            isComplete
                              ? 'bg-white text-black shadow-sm'
                              : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          S{sIdx + 1}
                        </button>
                      );
                    })}

                    <button
                      onClick={() => handleDeleteExercise(ex.id)}
                      className="text-zinc-500 hover:text-rose-400 p-1.5 ml-2 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Add Exercise Form */}
          <form onSubmit={handleAddExercise} className="grid grid-cols-12 gap-2 pt-3 border-t border-white/10">
            <input
              type="text"
              value={newExName}
              onChange={(e) => setNewExName(e.target.value)}
              placeholder="Exercise name (e.g. Barbell Bench)..."
              className="col-span-5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none font-mono"
            />
            <input
              type="number"
              value={newExWeight}
              onChange={(e) => setNewExWeight(parseFloat(e.target.value) || 0)}
              placeholder="lbs"
              className="col-span-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-mono text-center"
            />
            <input
              type="text"
              value={newExReps}
              onChange={(e) => setNewExReps(e.target.value)}
              placeholder="reps"
              className="col-span-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white font-mono text-center"
            />
            <button
              type="submit"
              className="col-span-3 px-3 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-colors flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} /> Add
            </button>
          </form>
        </div>

        {/* Right: Analytics Charts (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Volume 8-Week Trend Smooth Area Chart */}
          <div className="cadence-card p-5">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Volume Load Trend (8 Weeks)
              </span>
              <TrendingUp className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
            </div>
            <div className="h-36 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={volumeData}>
                  <defs>
                    <linearGradient id="volGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffffff" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#ffffff" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="week" stroke="#52525b" fontSize={10} tickLine={false} />
                  <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0d0d11',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="volume"
                    stroke="#ffffff"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#volGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* This Week Daily Reps Bar Chart */}
          <div className="cadence-card p-5">
            <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/10">
              <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                Daily Reps (S M T W T F S)
              </span>
              <Activity className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
            </div>
            <div className="h-32 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyRepsData}>
                  <XAxis dataKey="day" stroke="#52525b" fontSize={10} tickLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0d0d11',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontFamily: 'monospace',
                    }}
                  />
                  <Bar dataKey="reps" fill="#ffffff" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

