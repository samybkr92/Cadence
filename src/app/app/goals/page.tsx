'use client';

import React, { useState } from 'react';
import {
  Target,
  Plus,
  Trash2,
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
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Monthly Goals
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Set and track milestone objectives for this month
          </p>
        </div>

        <div className="px-3 py-1 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-400">
          <span>Active Goals: </span>
          <span className="font-medium text-zinc-100">{goals.length}</span>
        </div>
      </div>

      {/* Add Goal Bar */}
      <form
        onSubmit={handleAddGoal}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5">
            <input
              type="text"
              required
              placeholder="Goal title (e.g. Complete 20 workout sessions)..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="Personal">Personal</option>
              <option value="Career">Career</option>
              <option value="Fitness">Fitness</option>
              <option value="Finance">Finance</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <input
              type="number"
              placeholder="Target"
              value={newTarget || ''}
              onChange={(e) => setNewTarget(parseInt(e.target.value) || 10)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 font-mono focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2 flex gap-2">
            <input
              type="text"
              placeholder="Unit (e.g. hrs)"
              value={newUnit}
              onChange={(e) => setNewUnit(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center justify-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Add</span>
            </button>
          </div>
        </div>
      </form>

      {/* Goals List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {goals.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 text-xs rounded-xl border border-zinc-800/80 bg-zinc-900/20">
            No monthly goals added yet. Add a target above.
          </div>
        ) : (
          goals.map((item) => {
            const pct = Math.min(100, Math.round((item.currentValue / item.targetValue) * 100));
            return (
              <div
                key={item.id}
                className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <h3 className="text-sm font-medium text-zinc-100">{item.title}</h3>
                    <span className="text-[11px] text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded">
                      {item.category}
                    </span>
                  </div>

                  <div className="mt-3 space-y-1.5">
                    <div className="flex justify-between text-xs text-zinc-400">
                      <span>Progress</span>
                      <span className="font-mono">{item.currentValue} / {item.targetValue} {item.unit} ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-zinc-200 rounded-full"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStepValue(item.id, 1)}
                      className="px-2 py-0.5 rounded text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                    >
                      +1
                    </button>
                    <button
                      onClick={() => handleStepValue(item.id, 5)}
                      className="px-2 py-0.5 rounded text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium"
                    >
                      +5
                    </button>
                  </div>

                  <button
                    onClick={() => deleteItem(item.id)}
                    className="p-1 text-zinc-500 hover:text-red-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
