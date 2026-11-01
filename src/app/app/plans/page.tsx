'use client';

import React, { useState, useEffect } from 'react';
import {
  Compass,
  Plus,
  Trash2,
  Calendar,
  Layers,
  CheckCircle2,
  Flag,
} from 'lucide-react';

interface FuturePlanItem {
  id: string;
  timeframe: string; // '1 Year' | '3 Years' | '5 Years' | 'Lifetime'
  vision: string;
  milestones: string;
  notes: string;
}

const TIMEFRAMES = ['1 Year', '3 Years', '5 Years', 'Lifetime'] as const;

export default function PlansPage() {
  const [plans, setPlans] = useState<FuturePlanItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeFilter, setActiveFilter] = useState<string>('All');

  // Input states
  const [newTimeframe, setNewTimeframe] = useState<string>('1 Year');
  const [newVision, setNewVision] = useState<string>('');
  const [newMilestones, setNewMilestones] = useState<string>('');

  const fetchPlans = async () => {
    try {
      const res = await fetch('/api/modules/futureplans');
      const data = await res.json();
      if (Array.isArray(data)) {
        const mapped = data.map((p: any) => ({
          ...p,
          vision: p.title || p.vision,
          timeframe: p.horizon || p.timeframe || '1 Year',
          milestones: p.milestones || p.milestonesJson || '',
        }));
        setPlans(mapped);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);

  const handleAddPlan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newVision.trim()) return;

    try {
      const res = await fetch('/api/modules/futureplans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          timeframe: newTimeframe,
          vision: newVision.trim(),
          milestones: newMilestones.trim(),
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setPlans((prev) => [...prev, created]);
        setNewVision('');
        setNewMilestones('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePlan = async (id: string) => {
    try {
      setPlans((prev) => prev.filter((p) => p.id !== id));
      await fetch(`/api/modules/futureplans?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredPlans =
    activeFilter === 'All' ? plans : plans.filter((p) => p.timeframe === activeFilter);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Future Plans & Vision Architecture
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Long-Horizon Strategy & Key Turning Points
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">VISIONS:</span>{' '}
            <span className="text-white font-semibold">{plans.length}</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] w-fit">
        {['All', ...TIMEFRAMES].map((tf) => (
          <button
            key={tf}
            onClick={() => setActiveFilter(tf)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition ${
              activeFilter === tf
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            {tf}
          </button>
        ))}
      </div>

      {/* Quick Add Form */}
      <form
        onSubmit={handleAddPlan}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Horizon</label>
            <select
              value={newTimeframe}
              onChange={(e) => setNewTimeframe(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {TIMEFRAMES.map((tf) => (
                <option key={tf} value={tf}>{tf}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Vision Statement</label>
            <input
              type="text"
              placeholder="e.g. Build an autonomous software studio"
              value={newVision}
              onChange={(e) => setNewVision(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Milestones (comma-separated)</label>
            <input
              type="text"
              placeholder="e.g. Prototype MVP, First 100 users, Profitability"
              value={newMilestones}
              onChange={(e) => setNewMilestones(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.04]">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Plan</span>
          </button>
        </div>
      </form>

      {/* Plans List */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading future plans...
          </div>
        ) : filteredPlans.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Compass className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero strategic plans mapped</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Plot multi-year milestones to anchor your long-term direction.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlans.map((plan) => (
              <div
                key={plan.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                      {plan.timeframe} Horizon
                    </span>
                    <h3 className="text-base font-semibold text-white mt-1.5">{plan.vision}</h3>
                  </div>

                  <button
                    onClick={() => handleDeletePlan(plan.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete plan"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {plan.milestones && (
                  <div className="pt-2 border-t border-white/[0.04] space-y-1.5">
                    <div className="text-[10px] font-mono uppercase text-zinc-500">Milestones</div>
                    <div className="flex flex-wrap gap-1.5">
                      {plan.milestones.split(',').map((m, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md text-[11px] font-mono bg-white/[0.04] text-zinc-300 border border-white/[0.06] flex items-center gap-1"
                        >
                          <Flag className="w-2.5 h-2.5 text-zinc-500" />
                          <span>{m.trim()}</span>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

