'use client';

import React, { useState } from 'react';
import {
  Target,
  Plus,
  Trash2,
  TrendingUp,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface GoalItem {
  id: string;
  title: string;
  category: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  createdAt?: string;
}

function normalizeGoal(raw: any): GoalItem {
  return {
    id: raw.id || `goal_${Date.now()}`,
    title: raw.title || 'Untitled Goal',
    category: raw.category || 'Personal',
    currentValue: Number(raw.currentValue ?? raw.progress) || 0,
    targetValue: Math.max(1, Number(raw.targetValue ?? raw.target) || 10),
    unit: raw.unit || 'units',
    createdAt: raw.createdAt,
  };
}

export default function GoalsPage() {
  const { items: goals, loading, addItem, deleteItem, updateItem } = useCadenceModule<GoalItem>('goals', normalizeGoal);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newCategory, setNewCategory] = useState<string>('Personal');
  const [newTarget, setNewTarget] = useState<number>(10);
  const [newUnit, setNewUnit] = useState<string>('sessions');

  const handleAddGoal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      category: newCategory,
      currentValue: 0,
      targetValue: Number(newTarget) || 10,
      unit: newUnit.trim() || 'units',
    });

    setNewTitle('');
  };

  const handleStepValue = async (id: string, delta: number) => {
    const g = goals.find((item) => item.id === id);
    if (!g) return;
    const newVal = Math.max(0, g.currentValue + delta);
    await updateItem(id, { currentValue: newVal });
  };

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Target className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Monthly Goals & Targets
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Milestone Tracking & Quantitative Benchmarks
              </p>
            </div>
          </div>
        </div>

        <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">ACTIVE TARGETS</div>
          <div className="text-sm font-mono font-bold text-white">{goals.length} goals</div>
        </div>
      </div>

      {/* Add Goal Bar */}
      <form
        onSubmit={handleAddGoal}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Goal Title</label>
            <input
              type="text"
              required
              placeholder="e.g. 20 Gym Sessions, Read 3 Books, Ship 2 PRs..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              <option value="Personal">Personal</option>
              <option value="Fitness">Fitness</option>
              <option value="Career">Career</option>
              <option value="Finance">Finance</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Target Number</label>
            <input
              type="number"
              placeholder="10"
              value={newTarget}
              onChange={(e) => setNewTarget(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Unit</label>
            <input
              type="text"
              placeholder="e.g. sessions, hrs"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.04]">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Target</span>
          </button>
        </div>
      </form>

      {/* Goals Grid */}
      <div className="flex-1">
        {loading && goals.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading goals...
          </div>
        ) : goals.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Target className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero monthly goals</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Define measurable outcomes for the month to stay disciplined.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((g) => {
              const pct = Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
              return (
                <div
                  key={g.id}
                  className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                          {g.category}
                        </span>
                        <h3 className="text-base font-semibold text-white mt-1.5">{g.title}</h3>
                      </div>

                      <button
                        onClick={() => deleteItem(g.id)}
                        className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                        title="Delete goal"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-zinc-500">Progress</span>
                        <span className="text-zinc-200">
                          {g.currentValue} / {g.targetValue} {g.unit} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/[0.06]">
                        <div
                          className="h-full bg-white transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/[0.04] flex items-center justify-end gap-1.5 font-mono text-xs">
                    <button
                      onClick={() => handleStepValue(g.id, -1)}
                      className="px-2.5 py-1 rounded bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300 transition"
                    >
                      -1
                    </button>
                    <button
                      onClick={() => handleStepValue(g.id, 1)}
                      className="px-2.5 py-1 rounded bg-white/[0.08] hover:bg-white text-zinc-300 hover:text-black font-semibold transition"
                    >
                      +1
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
