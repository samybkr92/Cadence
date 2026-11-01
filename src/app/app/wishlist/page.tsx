'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Tag,
  DollarSign,
  TrendingUp,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

interface WishlistItem {
  id: string;
  name: string;
  price: number;
  savedAmount: number;
  category: string;
  priority: string;
  purchased: boolean;
  notes?: string;
  createdAt?: string;
}

const PRIORITIES = ['High', 'Medium', 'Low'] as const;
const CATEGORIES = ['Gear', 'Tech', 'Apparel', 'Books', 'Home', 'Travel'] as const;

function normalizeWish(raw: any): WishlistItem {
  return {
    id: raw.id || `wsh_${Date.now()}`,
    name: raw.name || 'Untitled Item',
    price: Math.max(0, Number(raw.price ?? raw.estimatedPrice) || 0),
    savedAmount: Math.max(0, Number(raw.savedAmount) || 0),
    category: raw.category || 'Gear',
    priority: raw.priority || 'Medium',
    purchased: Boolean(raw.purchased),
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function WishlistPage() {
  const { currency, formatCurrency } = useCurrency();
  const { items: wishes, loading, addItem, deleteItem, updateItem } = useCadenceModule<WishlistItem>('wishlist', normalizeWish);
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<number>(100);
  const [newCategory, setNewCategory] = useState<string>('Gear');
  const [newPriority, setNewPriority] = useState<string>('High');

  const handleAddWish = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      name: newName.trim(),
      price: Number(newPrice) || 0,
      savedAmount: 0,
      category: newCategory,
      priority: newPriority,
      purchased: false,
    });

    setNewName('');
  };

  const handleTogglePurchased = async (id: string, current: boolean) => {
    await updateItem(id, { purchased: !current });
  };

  const totalCost = wishes.reduce((acc, w) => acc + (Number(w.price) || 0), 0);
  const totalSaved = wishes.reduce((acc, w) => acc + (Number(w.savedAmount) || 0), 0);
  const acquiredCount = wishes.filter((w) => w.purchased).length;

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Wishlist & Gear Registry
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Intentional Acquisitions & Hardware Upgrades ({currency.code})
              </p>
            </div>
          </div>
        </div>

        {/* Live Metrics */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">TOTAL CAPITAL REQUIRED</div>
            <div className="text-sm font-mono font-bold text-white">{formatCurrency(totalCost)}</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">ACQUIRED</div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              {acquiredCount} / {wishes.length}
            </div>
          </div>
        </div>
      </div>

      {/* Add Wish Form */}
      <form
        onSubmit={handleAddWish}
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Item Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Herman Miller Embody, M3 Max MacBook, Sony A7IV..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">
              Price ({currency.symbol})
            </label>
            <input
              type="number"
              step="any"
              placeholder="0.00"
              value={newPrice}
              onChange={(e) => setNewPrice(Number(e.target.value))}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Priority</label>
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2 border-t border-white/[0.04]">
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Wish</span>
          </button>
        </div>
      </form>

      {/* Wishes Grid */}
      <div className="flex-1">
        {loading && wishes.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading wishlist...
          </div>
        ) : wishes.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Sparkles className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero items on wishlist</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Avoid impulse buys by queueing desired tools, hardware, and books here first.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wishes.map((w) => (
              <div
                key={w.id}
                className={`p-5 rounded-2xl border transition flex flex-col justify-between space-y-4 ${
                  w.purchased
                    ? 'bg-white/[0.01] border-white/[0.04] opacity-50'
                    : 'bg-white/[0.02] border-white/[0.08] hover:border-white/20'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                          {w.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase ${
                            w.priority === 'High'
                              ? 'text-red-400 bg-red-500/10'
                              : 'text-zinc-400 bg-zinc-500/10'
                          }`}
                        >
                          {w.priority}
                        </span>
                      </div>
                      <h3
                        className={`text-base font-semibold mt-1.5 ${
                          w.purchased ? 'line-through text-zinc-500' : 'text-white'
                        }`}
                      >
                        {w.name}
                      </h3>
                    </div>

                    <button
                      onClick={() => deleteItem(w.id)}
                      className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete wish"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>

                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs font-mono text-zinc-500">Price</span>
                    <span className="text-sm font-mono font-bold text-white">
                      {formatCurrency(Number(w.price) || 0)}
                    </span>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between">
                  <button
                    onClick={() => handleTogglePurchased(w.id, w.purchased)}
                    className="flex items-center gap-2 text-xs font-mono text-zinc-400 hover:text-white transition"
                  >
                    {w.purchased ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-zinc-500" />
                    )}
                    <span>{w.purchased ? 'Purchased' : 'Mark Acquired'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
