'use client';

import React, { useState, useEffect } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Sparkles,
  Plus,
  Trash2,
  ExternalLink,
  Check,
  ShoppingBag,
  DollarSign,
  Tag,
} from 'lucide-react';

interface WishItem {
  id: string;
  name: string;
  estimatedPrice: number;
  priority: string;
  link: string | null;
  notes: string;
}

export default function WishlistPage() {
  const { currency, formatCurrency } = useCurrency();
  const [wishes, setWishes] = useState<WishItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<number>(100);
  const [newPriority, setNewPriority] = useState<string>('Medium');
  const [newLink, setNewLink] = useState<string>('');

  const fetchWishes = async () => {
    try {
      const res = await fetch('/api/modules/wishlist');
      const data = await res.json();
      if (Array.isArray(data)) setWishes(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishes();
  }, []);

  const handleAddWish = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/modules/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          estimatedPrice: Number(newPrice) || 0,
          priority: newPriority,
          link: newLink.trim() || null,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setWishes((prev) => [...prev, created]);
        setNewName('');
        setNewLink('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteWish = async (id: string) => {
    try {
      setWishes((prev) => prev.filter((w) => w.id !== id));
      await fetch(`/api/modules/wishlist?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAcquireWish = async (wish: WishItem) => {
    if (
      !confirm(
        `Mark "${wish.name}" as acquired? This will log a $${wish.estimatedPrice.toFixed(
          2
        )} expense into Budget & Finance and unlock an achievement.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch('/api/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'buy_wishlist',
          wishlistId: wish.id,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        alert(`Acquisition complete. Logged to Budget & unlocked achievement.`);
        fetchWishes();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalValue = wishes.reduce((acc, w) => acc + (w.estimatedPrice || 0), 0);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                List of Wishes & Rewards
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Target Acquisitions & Milestone Incentives
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">ITEMS:</span>{' '}
            <span className="text-white font-semibold">{wishes.length}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">TOTAL CAPITAL:</span>{' '}
            <span className="text-amber-400 font-semibold">{formatCurrency(totalValue)}</span>
          </div>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddWish}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Add wish item... (e.g. Mechanical Keyboard, Herman Miller Chair)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono">
            <span className="text-zinc-400">{currency.symbol}</span>
            <input
              type="number"
              step="10"
              value={newPrice}
              onChange={(e) => setNewPrice(Number(e.target.value))}
              className="w-20 bg-transparent text-white focus:outline-none"
            />
          </div>

          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="High">High Priority</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <input
            type="text"
            placeholder="URL link (optional)"
            value={newLink}
            onChange={(e) => setNewLink(e.target.value)}
            className="w-44 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
          />

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Wish</span>
          </button>
        </div>
      </form>

      {/* Wishlist Grid */}
      <div className="flex-1">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading wishlist...
          </div>
        ) : wishes.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Sparkles className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero wishes logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Add products or experiences you want to earn and unlock over time.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wishes.map((wish) => (
              <div
                key={wish.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider ${
                        wish.priority === 'High'
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-white/[0.06] text-zinc-400 border border-white/[0.08]'
                      }`}
                    >
                      {wish.priority} Priority
                    </span>
                    <h3 className="text-base font-semibold text-white mt-1.5">{wish.name}</h3>
                  </div>

                  <button
                    onClick={() => handleDeleteWish(wish.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete wish"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                  <span className="font-mono text-base font-bold text-white">
                    {formatCurrency(Number(wish.estimatedPrice || (wish as any).price || 0))}
                  </span>

                  <div className="flex items-center gap-2">
                    {wish.link && (
                      <a
                        href={wish.link}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-zinc-400 hover:text-white transition"
                        title="Open external link"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <button
                      onClick={() => handleAcquireWish(wish)}
                      className="px-3 py-1.5 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
                    >
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                      <span>Acquire</span>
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

