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
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';

interface WishItem {
  id: string;
  name: string;
  price: number;
  availableAmount: number;
  urgency: 'High' | 'Medium' | 'Low';
  importance: 'Necessity' | 'Wish' | 'Upgrade';
  priorityScore: number;
  purchased: boolean;
  category: string;
  imageUrl?: string;
  storeUrl?: string;
  createdAt?: string;
}

// Sample items matching Image 5
const DEFAULT_WISHES: WishItem[] = [
  {
    id: 'wsh_1',
    name: 'Desk lamp',
    price: 75,
    availableAmount: 336,
    urgency: 'Medium',
    importance: 'Wish',
    priorityScore: 54,
    purchased: false,
    category: 'Home & Desk',
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500&q=80',
  },
  {
    id: 'wsh_2',
    name: 'Sports shoes (Puma)',
    price: 110,
    availableAmount: 336,
    urgency: 'High',
    importance: 'Necessity',
    priorityScore: 53,
    purchased: false,
    category: 'Fitness & Apparel',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80',
  },
  {
    id: 'wsh_3',
    name: "Dinner at favorite restaurant",
    price: 60,
    availableAmount: 336,
    urgency: 'Medium',
    importance: 'Wish',
    priorityScore: 53,
    purchased: false,
    category: 'Experiences',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&q=80',
  },
  {
    id: 'wsh_4',
    name: 'Weekend in the mountains',
    price: 280,
    availableAmount: 336,
    urgency: 'Medium',
    importance: 'Wish',
    priorityScore: 52,
    purchased: false,
    category: 'Travel & Trips',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=500&q=80',
  },
];

function normalizeWish(raw: any): WishItem {
  return {
    id: raw.id || `wsh_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: raw.name || 'Untitled Wish',
    price: Math.max(0, Number(raw.price ?? raw.estimatedPrice) || 0),
    availableAmount: Math.max(0, Number(raw.availableAmount) || 350),
    urgency: raw.urgency || 'Medium',
    importance: raw.importance || 'Wish',
    priorityScore: Number(raw.priorityScore) || 50,
    purchased: Boolean(raw.purchased),
    category: raw.category || 'Gear',
    imageUrl: raw.imageUrl || '',
    storeUrl: raw.storeUrl || '',
    createdAt: raw.createdAt,
  };
}

export default function WishlistPage() {
  const { currency, formatCurrency } = useCurrency();
  const { items: wishes, loading, addItem, deleteItem, updateItem } = useCadenceModule<WishItem>(
    'wishlist',
    normalizeWish
  );

  React.useEffect(() => {
    if (wishes.length === 0 && !loading) {
      for (const w of DEFAULT_WISHES) {
        addItem(w);
      }
    }
  }, [wishes.length, loading, addItem]);

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);

  // New wish form state
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<number>(75);
  const [newCategory, setNewCategory] = useState<string>('Gear');
  const [newUrgency, setNewUrgency] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newImportance, setNewImportance] = useState<'Necessity' | 'Wish' | 'Upgrade'>('Wish');
  const [newImageUrl, setNewImageUrl] = useState<string>('');

  const handleAddWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      name: newName.trim(),
      price: Number(newPrice) || 0,
      availableAmount: 350,
      urgency: newUrgency,
      importance: newImportance,
      priorityScore: Math.round(50 + Math.random() * 30),
      purchased: false,
      category: newCategory,
      imageUrl:
        newImageUrl.trim() ||
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80',
    });

    setNewName('');
    setNewImageUrl('');
    setShowAddModal(false);
  };

  const categories = ['All', ...Array.from(new Set(wishes.map((w) => w.category)))];
  const filteredWishes =
    activeCategory === 'All'
      ? wishes
      : wishes.filter((w) => w.category === activeCategory);

  const totalValue = wishes.reduce((acc, w) => acc + (w.price || 0), 0);
  const purchasedCount = wishes.filter((w) => w.purchased).length;

  return (
    <div className="w-full min-h-full p-4 sm:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Notion Floral Cover Header (Image 5) */}
      <PageCover
        title="My Wishlist"
        subtitle="Curated acquisitions, intentional upgrades & savings runway"
        icon="🌸"
        coverGradient="from-[#3a2233] via-[#261822] to-[#121217]"
        quote="Buy less, choose well, make it last."
      >
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono flex items-center gap-1.5 shadow-lg hover:bg-zinc-200 transition"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>Add Product</span>
        </button>
      </PageCover>

      {/* Main Layout (Image 5 structure) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Categories & Action Buttons */}
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold block">
              Categories
            </span>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`w-full py-1.5 px-3 rounded-lg text-xs font-mono flex items-center justify-between transition ${
                    activeCategory === cat
                      ? 'bg-white text-black font-semibold shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span>{cat}</span>
                  <span className="text-[10px] opacity-60">
                    {cat === 'All'
                      ? wishes.length
                      : wishes.filter((w) => w.category === cat).length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-500 font-bold block">
              Overview
            </span>
            <div className="flex justify-between text-xs font-mono py-1 border-b border-white/5">
              <span className="text-zinc-400">Total Value:</span>
              <span className="text-white font-bold">{formatCurrency(totalValue)}</span>
            </div>
            <div className="flex justify-between text-xs font-mono py-1">
              <span className="text-zinc-400">Acquired:</span>
              <span className="text-emerald-400 font-bold">
                {purchasedCount} / {wishes.length}
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Top Picks Cards (Image 5) */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
              <span className="text-base">✨</span>
              <h3 className="text-sm font-display-modern font-bold text-white tracking-wide">
                Top Picks ({filteredWishes.length})
              </h3>
            </div>

            <div className="text-xs font-mono text-zinc-400">
              Currency: {currency.code}
            </div>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredWishes.map((item) => {
              const affordable = item.availableAmount >= item.price;
              const affordablePct = Math.min(
                100,
                Math.round((item.availableAmount / item.price) * 100)
              );

              return (
                <div
                  key={item.id}
                  className="rounded-2xl bg-[#111116] border border-white/[0.08] hover:border-white/20 transition overflow-hidden shadow-xl flex flex-col justify-between group"
                >
                  {/* Photo Thumbnail */}
                  <div className="w-full h-40 relative overflow-hidden bg-zinc-900">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-700">
                        <ShoppingBag className="w-8 h-8" />
                      </div>
                    )}
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md text-[10px] font-mono bg-black/75 backdrop-blur-md text-white border border-white/10 font-bold">
                      {item.category}
                    </span>
                  </div>

                  {/* Card Content (Image 5 exact metadata) */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <h4 className="text-sm font-display-modern font-bold text-white line-clamp-1">
                        {item.name}
                      </h4>

                      <div className="flex items-baseline justify-between font-mono">
                        <span className="text-xs text-zinc-400">
                          Price: <strong className="text-white text-sm">{formatCurrency(item.price)}</strong>
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          Avail: {formatCurrency(item.availableAmount)}
                        </span>
                      </div>

                      {/* Urgency & Importance Tags */}
                      <div className="flex flex-wrap gap-1 pt-1 text-[10px] font-mono">
                        <span
                          className={`px-1.5 py-0.5 rounded border ${
                            item.urgency === 'High'
                              ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}
                        >
                          Urg: {item.urgency}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
                          Imp: {item.importance}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          Prio: {item.priorityScore}/100
                        </span>
                      </div>

                      {/* Affordability Progress Bar */}
                      <div className="pt-2 space-y-1">
                        <div className="flex justify-between text-[10px] font-mono">
                          <span
                            className={
                              affordable ? 'text-emerald-400 font-semibold' : 'text-zinc-400'
                            }
                          >
                            {affordable ? '✓ Affordable: Ready to buy' : 'Saving in progress'}
                          </span>
                          <span className="text-zinc-400">{affordablePct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              affordable ? 'bg-emerald-400' : 'bg-amber-400'
                            }`}
                            style={{ width: `${affordablePct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Purchased Checkbox & Delete */}
                    <div className="pt-2.5 border-t border-white/[0.06] flex items-center justify-between">
                      <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-mono">
                        <input
                          type="checkbox"
                          checked={item.purchased}
                          onChange={() =>
                            updateItem(item.id, { purchased: !item.purchased })
                          }
                          className="w-4 h-4 rounded border-white/20 bg-black/40 text-emerald-500 focus:ring-0 cursor-pointer"
                        />
                        <span
                          className={
                            item.purchased ? 'text-emerald-400 line-through' : 'text-zinc-400'
                          }
                        >
                          Purchased
                        </span>
                      </label>

                      <button
                        onClick={() => deleteItem(item.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 text-zinc-500 hover:text-rose-400 transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add Wish Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#14141a] border border-white/15 p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-display-modern font-bold text-white">
                Add to Wishlist
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-500 hover:text-white font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddWish} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sony WH-1000XM5, Mechanical Keyboard..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Price ({currency.code})</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={newPrice || ''}
                    onChange={(e) => setNewPrice(parseFloat(e.target.value) || 0)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Category</label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-zinc-400 block mb-1">Urgency</label>
                  <select
                    value={newUrgency}
                    onChange={(e) =>
                      setNewUrgency(e.target.value as 'High' | 'Medium' | 'Low')
                    }
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Importance</label>
                  <select
                    value={newImportance}
                    onChange={(e) =>
                      setNewImportance(e.target.value as 'Necessity' | 'Wish' | 'Upgrade')
                    }
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  >
                    <option value="Wish">Wish</option>
                    <option value="Necessity">Necessity</option>
                    <option value="Upgrade">Upgrade</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-zinc-400 block mb-1">Image URL (optional)</label>
                <input
                  type="text"
                  placeholder="https://images.unsplash.com/..."
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl text-zinc-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-white text-black font-semibold hover:bg-zinc-200"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
