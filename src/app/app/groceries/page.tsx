'use client';

import React, { useState, useEffect } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  ShoppingCart,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  CreditCard,
  DollarSign,
  Tag,
  ArrowRight,
} from 'lucide-react';

interface GroceryItem {
  id: string;
  name: string;
  estimatedPrice: number;
  completed: boolean;
  category: string;
  notes: string;
}

export default function GroceriesPage() {
  const { currency, formatCurrency } = useCurrency();
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<number>(5);
  const [newCategory, setNewCategory] = useState<string>('Produce');

  const fetchGroceries = async () => {
    try {
      const res = await fetch('/api/modules/groceries');
      const data = await res.json();
      if (Array.isArray(data)) setItems(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroceries();
  }, []);

  const handleAddItem = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/modules/groceries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          estimatedPrice: Number(newPrice) || 0,
          category: newCategory,
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setItems((prev) => [...prev, created]);
        setNewName('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleItem = async (id: string, currentCompleted: boolean) => {
    try {
      setItems((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, completed: !currentCompleted } : item
        )
      );
      await fetch('/api/modules/groceries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, completed: !currentCompleted }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      setItems((prev) => prev.filter((i) => i.id !== id));
      await fetch(`/api/modules/groceries?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleCheckoutToBudget = async () => {
    const completedItems = items.filter((i) => i.completed);
    if (completedItems.length === 0) {
      alert('Check off at least one item before checking out to Budget.');
      return;
    }
    const totalAmount = completedItems.reduce((acc, i) => acc + (i.estimatedPrice || 0), 0);
    if (!confirm(`Log ${completedItems.length} items ($${totalAmount.toFixed(2)}) as an expense in Budget & Finance?`)) {
      return;
    }

    try {
      const res = await fetch('/api/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'groceries_checkout' }),
      });
      const data = await res.json();
      if (data?.success) {
        alert('Logged groceries expense to Budget successfully.');
        fetchGroceries();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalCost = items.reduce((acc, i) => acc + (i.estimatedPrice || 0), 0);
  const checkedCost = items
    .filter((i) => i.completed)
    .reduce((acc, i) => acc + (i.estimatedPrice || 0), 0);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Groceries Basket
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Procurement List & Budget Expense Sync
              </p>
            </div>
          </div>
        </div>

        {/* Stats & Checkout Action */}
        <div className="flex items-center gap-3">
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">BASKET TOTAL:</span>{' '}
            <span className="text-white font-semibold">{formatCurrency(totalCost)}</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-mono">
            <span className="text-zinc-500">IN CART:</span>{' '}
            <span className="text-emerald-400 font-semibold">{formatCurrency(checkedCost)}</span>
          </div>
          <button
            onClick={handleCheckoutToBudget}
            className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shadow-sm"
          >
            <CreditCard className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Checkout to Budget</span>
          </button>
        </div>
      </div>

      {/* Quick Add Bar */}
      <form
        onSubmit={handleAddItem}
        className="flex flex-col sm:flex-row items-stretch gap-2.5 p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08]"
      >
        <input
          type="text"
          placeholder="Add grocery item name... (e.g. Greek Yogurt, Rolled Oats, Avocados)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none"
        />

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono">
            <span className="text-zinc-400">{currency.symbol}</span>
            <input
              type="number"
              step="0.5"
              value={newPrice}
              onChange={(e) => setNewPrice(Number(e.target.value))}
              className="w-16 bg-transparent text-white focus:outline-none"
            />
          </div>

          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none"
          >
            <option value="Produce">Produce</option>
            <option value="Protein">Protein</option>
            <option value="Dairy">Dairy</option>
            <option value="Pantry">Pantry</option>
            <option value="Bakery">Bakery</option>
          </select>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition shrink-0"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Item</span>
          </button>
        </div>
      </form>

      {/* Groceries List */}
      <div className="flex-1 rounded-2xl border border-white/[0.08] bg-white/[0.02] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading groceries...
          </div>
        ) : items.length === 0 ? (
          <div className="p-16 flex flex-col items-center justify-center text-center space-y-3">
            <ShoppingCart className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero groceries logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Add items manually or use "Push to Groceries" directly from the Meal Planner.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {items.map((item) => (
              <div
                key={item.id}
                className="group flex items-center justify-between p-4 hover:bg-white/[0.03] transition-all"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0 mr-4">
                  <button
                    onClick={() => handleToggleItem(item.id, item.completed)}
                    className="text-zinc-500 hover:text-white transition shrink-0"
                  >
                    {item.completed ? (
                      <CheckSquare className="w-5 h-5 text-white" strokeWidth={2} />
                    ) : (
                      <Square className="w-5 h-5 text-zinc-600" strokeWidth={1.75} />
                    )}
                  </button>

                  <div className="flex-1 min-w-0">
                    <span
                      className={`text-sm tracking-wide ${
                        item.completed
                          ? 'line-through text-zinc-500 font-normal'
                          : 'text-zinc-100 font-medium'
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                    {item.category}
                  </span>

                  <span className="font-mono text-xs font-semibold text-zinc-200">
                    {formatCurrency(Number(item.estimatedPrice || (item as any).price || 0))}
                  </span>

                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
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

