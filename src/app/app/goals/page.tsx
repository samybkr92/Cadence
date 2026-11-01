'use client';

import React, { useState, useEffect } from 'react';
import {
  Target,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  TrendingUp,
  Award,
} from 'lucide-react';

interface GoalItem {
  id: string;
  month: string;
  year: number;
  title: string;
  target: string;
  progress: number;
  status: string; // 'Not Started' | 'In Progress' | 'Achieved'
  notes: string;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default function GoalsPage() {
  const [goals, setGoals] = useState<GoalItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newTarget, setNewTarget] = useState<string>('');
  const [newMonth, setNewMonth] = useState<string>(MONTHS[new Date().getMonth()]);

  const fetchGoals = async () => {
    try {
      const res = await fetch('/api/modules/goals');
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map((g: any) => ({
          ...g,
          title: g.title,
          target: g.target || (g.targetValue ? `${g.targetValue} ${g.unit || ''}` : 'Target'),
          progress: Number(g.currentValue ?? g.progress ?? 0),
          month: g.month || MONTHS[new Date().getMonth()],
          year: g.year || new Date().getFullYear(),
          status: g.status || (g.currentValue >= (g.targetValue || 100) ? 'Achieved' : 'In Progress'),
        }));
        setGoals(mapped);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleAddGoal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      const res = await fetch('/api/modules/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newTitle.trim(),
          target: newTarget.trim() || 'Reach target milestone',
          month: newMonth,
          year: new Date().getFullYear(),
          progress: 0,
          status: 'In Progress',
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setGoals((prev) => [...prev, created]);
        setNewTitle('');
        setNewTarget('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProgress = async (id: string, delta: number) => {
    const g = goals.find((item) => item.id === id);
    if (!g) return;
    const newProgress = Math.min(100, Math.max(0, g.progress + delta));
    const newStatus = newProgress === 100 ? 'Achieved' : newProgress > 0 ? 'In Progress' : 'Not Started';

    setGoals((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, progress: newProgress, status: newStatus } : item
      )
    );

    try {
      await fetch('/api/modules/goals', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, progress: newProgress, status: newStatus }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteGoal = async (id: string) => {
    try {
      setGoals((prev) => prev.filter((g) => g.id !== id));
      await fetch(`/api/modules/goals?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const achievedCount = goals.filter((g) => g.status === 'Achieved').length;

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Monthly Strategic Goals
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                High-Level Targets & Outcome Milestones
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">GOALS:</span>{' '}
            <span className="text-white font-semibold">{goals.length}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">ACHIEVED:</span>{' '}
            <span className="text-emerald-400 font-semibold">{achievedCount}</span>
          </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddGoal}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Add monthly goal... (e.g. Ship v1.0 of Cadence, Bench 225 lbs)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <select
            value={newMonth}
            onChange={(e) => setNewMonth(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            {MONTHS.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Metric target (e.g. 100%)"
            value={newTarget}
            onChange={(e) => setNewTarget(e.target.value)}
            className="w-36 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Goal</span>
          </button>
        </div>
      </form>

      {/* Goals Grid */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading goals...
          </div>
        ) : goals.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Target className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero goals established</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Define your key focal points for this month to align your daily actions.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((goal) => (
              <div
                key={goal.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                      {goal.month} {goal.year}
                    </span>
                    <h3 className="text-base font-semibold text-white mt-1.5">{goal.title}</h3>
                    <p className="text-xs text-zinc-400 font-mono mt-0.5">{goal.target}</p>
                  </div>

                  <button
                    onClick={() => handleDeleteGoal(goal.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete goal"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {/* Progress Controls */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span
                      className={`font-semibold ${
                        goal.status === 'Achieved'
                          ? 'text-emerald-400'
                          : goal.status === 'In Progress'
                          ? 'text-amber-400'
                          : 'text-zinc-500'
                      }`}
                    >
                      {goal.status}
                    </span>
                    <span className="text-white font-semibold">{Math.round(goal.progress)}%</span>
                  </div>

                  <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        goal.status === 'Achieved' ? 'bg-emerald-400' : 'bg-white'
                      }`}
                      style={{ width: `${goal.progress}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      onClick={() => handleUpdateProgress(goal.id, -10)}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white transition"
                    >
                      -10%
                    </button>
                    <button
                      onClick={() => handleUpdateProgress(goal.id, 10)}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 hover:text-white transition"
                    >
                      +10%
                    </button>
                    <button
                      onClick={() => handleUpdateProgress(goal.id, 100 - goal.progress)}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20 transition ml-auto"
                    >
                      Mark Done
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

