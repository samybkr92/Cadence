'use client';

import React, { useState, useEffect } from 'react';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Plus,
  Trash2,
  ShoppingBag,
  Pencil,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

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

function computePriorityScore(
  urgency: 'High' | 'Medium' | 'Low',
  importance: 'Necessity' | 'Wish' | 'Upgrade'
): number {
  const u = urgency === 'High' ? 50 : urgency === 'Medium' ? 30 : 15;
  const i = importance === 'Necessity' ? 50 : importance === 'Upgrade' ? 32 : 20;
  return Math.min(100, u + i);
}

function normalizeWish(raw: any): WishItem {
  const urgency: WishItem['urgency'] =
    raw.urgency === 'High' || raw.urgency === 'Low'
      ? raw.urgency
      : raw.priority === 'High' || raw.priority === 'Low'
      ? raw.priority
      : 'Medium';
  const importance: WishItem['importance'] =
    raw.importance === 'Necessity' || raw.importance === 'Upgrade' ? raw.importance : 'Wish';
  return {
    id: raw.id || `wsh_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    name: raw.name || 'Untitled Wish',
    price: Math.max(0, Number(raw.price ?? raw.estimatedPrice) || 0),
    availableAmount: Math.max(0, Number(raw.availableAmount ?? raw.savedAmount) || 0),
    urgency,
    importance,
    priorityScore: Number(raw.priorityScore) || computePriorityScore(urgency, importance),
    purchased: Boolean(raw.purchased),
    category: raw.category || 'Gear',
    imageUrl: raw.imageUrl || '',
    storeUrl: raw.storeUrl || '',
    createdAt: raw.createdAt,
  };
}

export default function WishlistPage() {
  const { currency, formatCurrency } = useCurrency();
  const { items: wishes, addItem, deleteItem, updateItem } = useCadenceModule<WishItem>(
    'wishlist',
    normalizeWish
  );

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Add / edit wish form state
  const [newName, setNewName] = useState<string>('');
  const [newPrice, setNewPrice] = useState<string>('');
  const [newSaved, setNewSaved] = useState<string>('0');
  const [newCategory, setNewCategory] = useState<string>('Gear');
  const [newUrgency, setNewUrgency] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newImportance, setNewImportance] = useState<'Necessity' | 'Wish' | 'Upgrade'>('Wish');
  const [newImageUrl, setNewImageUrl] = useState<string>('');

  const resetForm = () => {
    setEditingId(null);
    setNewName('');
    setNewPrice('');
    setNewSaved('0');
    setNewCategory('Gear');
    setNewUrgency('Medium');
    setNewImportance('Wish');
    setNewImageUrl('');
  };

  const openAdd = () => {
    resetForm();
    setShowAddModal(true);
  };

  const openEdit = (item: WishItem) => {
    setEditingId(item.id);
    setNewName(item.name);
    setNewPrice(String(item.price));
    setNewSaved(String(item.availableAmount));
    setNewCategory(item.category);
    setNewUrgency(item.urgency);
    setNewImportance(item.importance);
    setNewImageUrl(item.imageUrl || '');
    setShowAddModal(true);
  };

  useEffect(() => {
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'wishlist') openAdd();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      openAdd();
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!showAddModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAddModal(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showAddModal]);

  const handleSaveWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const price = Math.max(0, parseFloat(newPrice) || 0);
    const availableAmount = Math.max(0, parseFloat(newSaved) || 0);
    const payload = {
      name: newName.trim(),
      price,
      availableAmount,
      savedAmount: availableAmount,
      urgency: newUrgency,
      priority: newUrgency,
      importance: newImportance,
      priorityScore: computePriorityScore(newUrgency, newImportance),
      category: newCategory.trim() || 'Gear',
      imageUrl: newImageUrl.trim(),
    };

    if (editingId) {
      await updateItem(editingId, payload as any);
    } else {
      await addItem({ ...payload, purchased: false } as any);
    }

    resetForm();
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
      {/* Notion Floral Cover Header */}
      <PageCover
        pageId="wishlist"
        title="Wishlist"
        subtitle="Things you are saving for."
        coverGradient="from-[#3a2233] via-[#261822] to-[#121217]"
      >
        <button
          onClick={openAdd}
          className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs font-mono flex items-center gap-1.5 shadow-lg hover:bg-zinc-200 transition"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>Add Product</span>
        </button>
      </PageCover>

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Categories & Overview */}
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

        {/* Right Column: Top Picks Cards */}
        <div className="lg:col-span-9 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
            <div className="flex items-center gap-2">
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
            {filteredWishes.length === 0 ? (
              <div className="col-span-full py-16 text-center text-zinc-500 font-mono text-xs rounded-2xl border border-dashed border-white/10 bg-white/[0.01]">
                No items in this wishlist category yet. Click &ldquo;+ Add Product&rdquo; to add something you want.
              </div>
            ) : (
              filteredWishes.map((item) => {
                const affordable = item.price <= 0 || item.availableAmount >= item.price;
                const affordablePct =
                  item.price <= 0
                    ? 100
                    : Math.min(100, Math.max(0, Math.round((item.availableAmount / item.price) * 100)));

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

                    {/* Card Content */}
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
                            Saved: {formatCurrency(item.availableAmount)}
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

                      {/* Purchased Checkbox, Edit & Delete */}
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

                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100 transition">
                          <button
                            onClick={() => openEdit(item)}
                            title="Edit item"
                            className="p-1 text-zinc-500 hover:text-white transition"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => deleteItem(item.id)}
                            title="Delete item"
                            className="p-1 text-zinc-500 hover:text-rose-400 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Add / Edit Wish Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-[#14141a] border border-white/15 p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-base font-display-modern font-bold text-white">
                {editingId ? 'Edit Wishlist Item' : 'Add to Wishlist'}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-500 hover:text-white font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveWish} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-zinc-400 block mb-1">Product Name</label>
                <input
                  autoFocus
                  type="text"
                  required
                  placeholder="Product or item title..."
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
                    min="0"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-zinc-400 block mb-1">Saved ({currency.code})</label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={newSaved}
                    onChange={(e) => setNewSaved(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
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
                  placeholder="https://... (optional)"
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
                  {editingId ? 'Save Changes' : 'Save Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="wishlist" />
    </div>
  );
}
