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
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { CHART_COLORS, ProgressRing, ChartCard, GroupedBars } from '@/components/charts/Charts';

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
  const [newTarget, setNewTarget] = useState<string>('10');
  const [newUnit, setNewUnit] = useState<string>('sessions');
  const [editingGoalId, setEditingGoalId] = useState<string | null>(null);
  const [editingGoalVal, setEditingGoalVal] = useState<string>('');
  const titleRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    const focus = () => titleRef.current?.focus();
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'goal') focus();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setTimeout(focus, 50);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const handleAddGoal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      category: newCategory,
      currentValue: 0,
      targetValue: Math.max(1, Number(newTarget) || 10),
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

  const commitGoalValue = () => {
    if (!editingGoalId) return;
    const val = parseFloat(editingGoalVal);
    if (!isNaN(val) && val >= 0) updateItem(editingGoalId, { currentValue: val });
    setEditingGoalId(null);
  };

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Notion Cover Header */}
      <PageCover
        pageId="goals"
        title="Goals"
        subtitle="What you are working towards this month."
        coverGradient="from-[#2a1d1d] via-[#1d1616] to-[#121217]"
      />

      {/* Add Goal Bar */}
      <form
        onSubmit={handleAddGoal}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Goal Title</label>
            <input
              ref={titleRef}
              type="text"
              required
              placeholder="Goal or milestone title..."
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
              min="1"
              placeholder="10"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Unit</label>
            <input
              type="text"
              placeholder="Unit (hours, days, count...)"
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
          <div className="space-y-4">
          <ChartCard title="Progress overview" subtitle="Where each goal stands this month" color="#fbbf24">
            <GroupedBars
              height={180}
              format={(v) => `${v}%`}
              data={goals.map((g) => ({ label: g.title.length > 14 ? g.title.slice(0, 13) + '…' : g.title, progress: Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100)) }))}
              series={[{ key: 'progress', label: 'Progress', color: '#fbbf24' }]}
            />
          </ChartCard>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((g, gi) => {
              const pct = Math.min(100, Math.round((g.currentValue / Math.max(1, g.targetValue)) * 100));
              const color = CHART_COLORS[(gi + 5) % CHART_COLORS.length];
              return (
                <div
                  key={g.id}
                  className="cad-card p-5 hover:-translate-y-0.5 flex flex-col justify-between space-y-4"
                  style={{ background: `linear-gradient(160deg, ${color}26, ${color}08 60%)`, borderColor: `${color}33` }}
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

                    <div className="mt-4 flex items-center gap-4">
                      <ProgressRing pct={pct} color={color} size={84} stroke={9}>
                        <span className="text-base font-semibold text-white tabular-nums">{pct}%</span>
                      </ProgressRing>
                      <div>
                        {editingGoalId === g.id ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              commitGoalValue();
                            }}
                            className="flex items-center gap-1.5"
                          >
                            <input
                              autoFocus
                              type="number"
                              step="any"
                              min="0"
                              value={editingGoalVal}
                              onChange={(e) => setEditingGoalVal(e.target.value)}
                              onBlur={commitGoalValue}
                              onKeyDown={(e) => { if (e.key === 'Escape') setEditingGoalId(null); }}
                              className="w-20 bg-black/50 border border-white/20 rounded-lg px-2 py-1 text-lg font-semibold text-white focus:outline-none"
                            />
                            <span className="text-sm text-zinc-500">/ {g.targetValue} {g.unit}</span>
                          </form>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingGoalId(g.id);
                              setEditingGoalVal(String(g.currentValue));
                            }}
                            title="Click to edit progress"
                            className="text-2xl font-semibold tabular-nums text-left hover:opacity-80 transition"
                            style={{ color }}
                          >
                            {g.currentValue}
                            <span className="text-sm text-zinc-500"> / {g.targetValue} {g.unit}</span>
                          </button>
                        )}
                        <div className="text-xs text-zinc-500 mt-0.5">
                          {pct >= 100 ? 'Completed' : `${Math.max(0, g.targetValue - g.currentValue)} ${g.unit} to go`}
                        </div>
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
          </div>
        )}
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="goals" />
    </div>
  );
}
