'use client';

import React, { useState } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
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
  const acquiredCount = wishes.filter((w) => w.purchased).length;

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Wishlist
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Items, purchases, and gear you are saving for in {currency.code}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Total Value</div>
            <div className="text-xs font-mono font-medium text-zinc-100">{formatCurrency(totalCost)}</div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Purchased</div>
            <div className="text-xs font-mono font-medium text-emerald-400">
              {acquiredCount} / {wishes.length}
            </div>
          </div>
        </div>
      </div>

      {/* Add Wish Form */}
      <form
        onSubmit={handleAddWish}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5">
            <input
              type="text"
              required
              placeholder="Item name (e.g. Sony WH-1000XM5, Herman Miller Chair)..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-2">
            <input
              type="number"
              placeholder="Price"
              value={newPrice || ''}
              onChange={(e) => setNewPrice(parseFloat(e.target.value) || 0)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 font-mono focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p} Priority</option>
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

      {/* Wishlist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {wishes.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 text-xs rounded-xl border border-zinc-800/80 bg-zinc-900/20">
            No items on your wishlist yet. Add your first goal item above.
          </div>
        ) : (
          wishes.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTogglePurchased(item.id, item.purchased)}
                      className="text-zinc-500 hover:text-zinc-300"
                    >
                      {item.purchased ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <h3
                      className={`text-sm font-medium ${
                        item.purchased ? 'line-through text-zinc-500' : 'text-zinc-100'
                      }`}
                    >
                      {item.name}
                    </h3>
                  </div>

                  <span className="text-xs font-mono font-medium text-zinc-100">
                    {formatCurrency(item.price)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <span className="bg-zinc-800/80 px-2 py-0.5 rounded text-[11px]">
                    {item.category}
                  </span>
                  <span
                    className={`text-[11px] font-medium ${
                      item.priority === 'High'
                        ? 'text-red-400'
                        : item.priority === 'Medium'
                        ? 'text-amber-400'
                        : 'text-zinc-500'
                    }`}
                  >
                    {item.priority}
                  </span>
                </div>

                <button
                  onClick={() => deleteItem(item.id)}
                  className="p-1 text-zinc-500 hover:text-red-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
