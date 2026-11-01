'use client';

import React, { useState } from 'react';
import {
  Compass,
  Plus,
  Trash2,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface PlanItem {
  id: string;
  title: string;
  horizon: string; // 'Next 6 Months' | '1-2 Years' | '3-5 Years'
  progressPct: number;
  milestonesJson?: string;
  createdAt?: string;
}

const HORIZONS = ['Next 6 Months', '1-2 Years', '3-5 Years'] as const;

function normalizePlan(raw: any): PlanItem {
  return {
    id: raw.id || `pln_${Date.now()}`,
    title: raw.title || raw.vision || 'Untitled Vision',
    horizon: raw.horizon || raw.timeframe || 'Next 6 Months',
    progressPct: Math.min(100, Math.max(0, Number(raw.progressPct ?? raw.progress) || 0)),
    milestonesJson: raw.milestonesJson || '[]',
    createdAt: raw.createdAt,
  };
}

export default function PlansPage() {
  const { items: plans, loading, addItem, deleteItem, updateItem } = useCadenceModule<PlanItem>('futureplans', normalizePlan);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newHorizon, setNewHorizon] = useState<string>('Next 6 Months');

  const handleAddPlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newTitle.trim()) return;

    await addItem({
      title: newTitle.trim(),
      horizon: newHorizon,
      progressPct: 0,
    });

    setNewTitle('');
  };

  const handleStepProgress = async (id: string, delta: number) => {
    const p = plans.find((item) => item.id === id);
    if (!p) return;
    const newPct = Math.min(100, Math.max(0, p.progressPct + delta));
    await updateItem(id, { progressPct: newPct });
  };

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Future Plans
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Map out long-term milestones and multi-year goals
          </p>
        </div>

        <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
          <span>Active Plans: </span>
          <span className="font-medium text-zinc-100">{plans.length}</span>
        </div>
      </div>

      {/* Add Plan Bar */}
      <form
        onSubmit={handleAddPlan}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-8">
            <input
              type="text"
              required
              placeholder="Long-term goal (e.g. Move to a new city, launch a software startup)..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={newHorizon}
              onChange={(e) => setNewHorizon(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {HORIZONS.map((h) => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-1">
            <button
              type="submit"
              className="w-full py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      {/* Plans by Horizon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
        {HORIZONS.map((horizon) => {
          const items = plans.filter((p) => p.horizon === horizon);
          return (
            <div
              key={horizon}
              className="rounded-xl bg-zinc-900/30 border border-zinc-800/70 p-4 space-y-3 flex flex-col min-h-[260px]"
            >
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800/60">
                <span className="text-xs font-medium text-zinc-200">{horizon}</span>
                <span className="text-[11px] font-mono text-zinc-400 bg-zinc-800 px-1.5 py-0.2 rounded-full">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2 flex-1">
                {items.length === 0 ? (
                  <div className="py-12 text-center text-zinc-400 text-xs">
                    No plans in this timeframe
                  </div>
                ) : (
                  items.map((plan) => (
                    <div
                      key={plan.id}
                      className="p-3.5 rounded-lg bg-zinc-900/70 border border-zinc-800/80 hover:border-zinc-700 transition space-y-2.5 shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <h4 className="text-xs font-medium text-zinc-100">{plan.title}</h4>
                        <button
                          onClick={() => deleteItem(plan.id)}
                          className="text-zinc-500 hover:text-red-400 p-0.5 transition"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] text-zinc-400">
                          <span>Progress</span>
                          <span className="font-mono">{plan.progressPct}%</span>
                        </div>
                        <div className="w-full h-1 bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-zinc-200 rounded-full"
                            style={{ width: `${plan.progressPct}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-1 pt-1">
                        <button
                          onClick={() => handleStepProgress(plan.id, 10)}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                        >
                          +10%
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
