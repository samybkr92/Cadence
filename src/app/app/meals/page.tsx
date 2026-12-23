'use client';

import React, { useState } from 'react';
import {
  Utensils,
  Plus,
  Trash2,
  ShoppingCart,
  Flame,
  Activity,
  Layers,
  ArrowRight,
  Pencil,
  Check,
  X,
} from 'lucide-react';
import { useCadenceModule, appendModuleItem } from '@/lib/useCadenceModule';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';

interface MealItem {
  id: string;
  slot: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string;
  notes?: string;
  createdAt?: string;
}

const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const;

function normalizeMeal(raw: any): MealItem {
  return {
    id: raw.id || `meal_${Date.now()}`,
    slot: raw.slot || 'Breakfast',
    name: raw.name || '',
    calories: Number(raw.calories) || 0,
    protein: Number(raw.protein ?? raw.proteinG) || 0,
    carbs: Number(raw.carbs ?? raw.carbsG) || 0,
    fats: Number(raw.fats ?? raw.fatG) || 0,
    ingredients: typeof raw.ingredients === 'string' ? raw.ingredients : (raw.ingredientsJson || ''),
    notes: raw.notes || '',
    createdAt: raw.createdAt,
  };
}

export default function MealsPage() {
  const { items: meals, loading, addItem, deleteItem, updateItem } = useCadenceModule<MealItem>('meals', normalizeMeal);
  const [activeSlot, setActiveSlot] = useState<string>('All');
  const [pushedInfo, setPushedInfo] = useState<Record<string, string>>({});
  const [editingMeal, setEditingMeal] = useState<MealItem | null>(null);
  const titleInputRef = React.useRef<HTMLInputElement | null>(null);

  // Input states
  const [newSlot, setNewSlot] = useState<string>('Breakfast');
  const [newName, setNewName] = useState<string>('');
  const [newCalories, setNewCalories] = useState<string>('500');
  const [newProtein, setNewProtein] = useState<string>('35');
  const [newCarbs, setNewCarbs] = useState<string>('45');
  const [newFats, setNewFats] = useState<string>('15');
  const [newIngredients, setNewIngredients] = useState<string>('');

  React.useEffect(() => {
    const focus = () => titleInputRef.current?.focus();
    const onQuick = (e: Event) => {
      if ((e as CustomEvent).detail?.module === 'meal') focus();
    };
    window.addEventListener('cadence:quick-create', onQuick);
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('quick') === '1') {
      setTimeout(focus, 50);
    }
    return () => window.removeEventListener('cadence:quick-create', onQuick);
  }, []);

  const handleAddMeal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      slot: newSlot,
      name: newName.trim(),
      calories: Math.max(0, Number(newCalories) || 0),
      protein: Math.max(0, Number(newProtein) || 0),
      carbs: Math.max(0, Number(newCarbs) || 0),
      fats: Math.max(0, Number(newFats) || 0),
      ingredients: newIngredients.trim(),
    });

    setNewName('');
    setNewIngredients('');
  };

  const handleSaveEdit = async () => {
    if (!editingMeal || !editingMeal.name.trim()) return;
    await updateItem(editingMeal.id, {
      slot: editingMeal.slot,
      name: editingMeal.name.trim(),
      calories: Math.max(0, Number(editingMeal.calories) || 0),
      protein: Math.max(0, Number(editingMeal.protein) || 0),
      carbs: Math.max(0, Number(editingMeal.carbs) || 0),
      fats: Math.max(0, Number(editingMeal.fats) || 0),
      ingredients: editingMeal.ingredients || '',
    });
    setEditingMeal(null);
  };

  const handlePushToGroceries = async (meal: MealItem) => {
    const items = (meal.ingredients || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!items.length) return;

    setPushedInfo((prev) => ({ ...prev, [meal.id]: `Sending ${items.length}...` }));
    await Promise.all(
      items.map((item) =>
        appendModuleItem('groceries', {
          name: item,
          category: 'Pantry',
          quantity: '1 unit',
          price: 0,
          estimatedPrice: 0,
          checked: false,
          completed: false,
        })
      )
    );
    setPushedInfo((prev) => ({ ...prev, [meal.id]: `Added ${items.length}` }));
    setTimeout(() => {
      setPushedInfo((prev) => {
        const next = { ...prev };
        delete next[meal.id];
        return next;
      });
    }, 2200);
  };

  // Live macro calculation
  const totalCalories = meals.reduce((acc, m) => acc + (m.calories || 0), 0);
  const totalProtein = meals.reduce((acc, m) => acc + (m.protein || 0), 0);
  const totalCarbs = meals.reduce((acc, m) => acc + (m.carbs || 0), 0);
  const totalFats = meals.reduce((acc, m) => acc + (m.fats || 0), 0);

  const filteredMeals = activeSlot === 'All' ? meals : meals.filter((m) => m.slot === activeSlot);

  return (
    <div className="w-full min-h-full p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-6 sm:space-y-8">
      {/* Notion Cover Header */}
      <PageCover
        pageId="meals"
        title="Meals"
        subtitle="Weekly meal plan and macros."
        coverGradient="from-[#2e261d] via-[#1f1914] to-[#121216]"
      />

      {/* Live Macro Cards */}
      <div className="shrink-0 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">CALORIES</div>
          <div className="text-lg font-mono font-bold text-white mt-1">{totalCalories} kcal</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">PROTEIN</div>
          <div className="text-lg font-mono font-bold text-emerald-400 mt-1">{totalProtein}g</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">CARBS</div>
          <div className="text-lg font-mono font-bold text-amber-400 mt-1">{totalCarbs}g</div>
        </div>
        <div className="p-4 rounded-2xl bg-[#141418] border border-white/[0.08] text-left">
          <div className="text-[10px] font-mono text-zinc-500 uppercase">FATS</div>
          <div className="text-lg font-mono font-bold text-sky-400 mt-1">{totalFats}g</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="shrink-0 flex items-center gap-1.5 bg-white/[0.04] p-1.5 rounded-xl border border-white/[0.06] max-w-full overflow-x-auto scrollbar-none">
        {['All', ...SLOTS].map((slot) => (
          <button
            key={slot}
            type="button"
            onClick={() => setActiveSlot(slot)}
            className={`shrink-0 px-3.5 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all min-h-[36px] flex items-center justify-center ${
              activeSlot === slot
                ? 'bg-white text-black font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-white hover:bg-white/[0.06]'
            }`}
          >
            {slot}
          </button>
        ))}
      </div>

      {/* Add Meal Form */}
      <form
        onSubmit={handleAddMeal}
        className="shrink-0 p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Slot</label>
            <select
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="w-full bg-[#141418] border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-white/30"
            >
              {SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Meal Title</label>
            <input
              ref={titleInputRef}
              type="text"
              required
              placeholder="e.g. Grilled Chicken & Quinoa"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-[#141418] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-[10px] font-mono text-zinc-400 uppercase block mb-1">Ingredients (comma-separated)</label>
            <input
              type="text"
              placeholder="Chicken breast, quinoa, spinach..."
              value={newIngredients}
              onChange={(e) => setNewIngredients(e.target.value)}
              className="w-full bg-[#141418] border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-white/[0.06]">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#141418] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono">
              <span className="text-zinc-400 text-[11px]">Cals:</span>
              <input
                type="number"
                value={newCalories}
                onChange={(e) => setNewCalories(e.target.value)}
                className="w-16 bg-transparent text-xs text-white font-semibold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-zinc-500 text-[10px]">kcal</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#141418] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono">
              <span className="text-zinc-400 text-[11px]">P:</span>
              <input
                type="number"
                value={newProtein}
                onChange={(e) => setNewProtein(e.target.value)}
                className="w-12 bg-transparent text-xs text-emerald-400 font-semibold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-zinc-500 text-[10px]">g</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#141418] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono">
              <span className="text-zinc-400 text-[11px]">C:</span>
              <input
                type="number"
                value={newCarbs}
                onChange={(e) => setNewCarbs(e.target.value)}
                className="w-12 bg-transparent text-xs text-amber-400 font-semibold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-zinc-500 text-[10px]">g</span>
            </div>
            <div className="flex items-center gap-1.5 bg-[#141418] border border-white/10 rounded-xl px-2.5 py-1.5 text-xs font-mono">
              <span className="text-zinc-400 text-[11px]">F:</span>
              <input
                type="number"
                value={newFats}
                onChange={(e) => setNewFats(e.target.value)}
                className="w-12 bg-transparent text-xs text-sky-400 font-semibold focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-zinc-500 text-[10px]">g</span>
            </div>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-xs flex items-center justify-center gap-2 hover:bg-zinc-200 active:scale-95 transition shadow-lg shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span>Add Meal</span>
          </button>
        </div>
      </form>

      {/* Meals Grid */}
      <div className="flex-1">
        {loading && meals.length === 0 ? (
          <div className="p-12 text-center text-xs font-mono text-zinc-500">
            Loading meals...
          </div>
        ) : filteredMeals.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-16 flex flex-col items-center justify-center text-center space-y-3">
            <Utensils className="w-8 h-8 text-zinc-600" strokeWidth={1.5} />
            <div className="text-sm font-semibold text-zinc-400">Zero meals logged</div>
            <p className="text-xs font-mono text-zinc-600 max-w-sm">
              Plan your nutrition schedule above to track macros and push groceries.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMeals.map((meal) => {
              const isEditing = editingMeal?.id === meal.id && editingMeal;
              if (isEditing) {
                return (
                  <div key={meal.id} className="p-5 rounded-2xl bg-white/[0.05] border border-white/25 space-y-3 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <select
                        value={editingMeal.slot}
                        onChange={(e) => setEditingMeal({ ...editingMeal, slot: e.target.value })}
                        className="bg-zinc-900 border border-white/10 rounded-xl px-2.5 py-2 text-zinc-200 focus:outline-none"
                      >
                        {SLOTS.map((s) => (
                          <option key={s} value={s} className="bg-zinc-900 text-white">{s}</option>
                        ))}
                      </select>
                      <input
                        autoFocus
                        value={editingMeal.name}
                        onChange={(e) => setEditingMeal({ ...editingMeal, name: e.target.value })}
                        placeholder="Meal title"
                        className="sm:col-span-2 bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-white focus:outline-none"
                      />
                    </div>
                    <input
                      value={editingMeal.ingredients}
                      onChange={(e) => setEditingMeal({ ...editingMeal, ingredients: e.target.value })}
                      placeholder="Ingredients (comma-separated)"
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-zinc-200 focus:outline-none"
                    />
                    <div className="grid grid-cols-4 gap-2 font-mono">
                      <label className="space-y-0.5 block">
                        <span className="text-[10px] text-zinc-500">Cals</span>
                        <input type="number" value={editingMeal.calories} onChange={(e) => setEditingMeal({ ...editingMeal, calories: Number(e.target.value) })} className="w-full bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-white focus:outline-none" />
                      </label>
                      <label className="space-y-0.5 block">
                        <span className="text-[10px] text-emerald-400">Protein</span>
                        <input type="number" value={editingMeal.protein} onChange={(e) => setEditingMeal({ ...editingMeal, protein: Number(e.target.value) })} className="w-full bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-emerald-300 focus:outline-none" />
                      </label>
                      <label className="space-y-0.5 block">
                        <span className="text-[10px] text-amber-400">Carbs</span>
                        <input type="number" value={editingMeal.carbs} onChange={(e) => setEditingMeal({ ...editingMeal, carbs: Number(e.target.value) })} className="w-full bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-amber-300 focus:outline-none" />
                      </label>
                      <label className="space-y-0.5 block">
                        <span className="text-[10px] text-sky-400">Fats</span>
                        <input type="number" value={editingMeal.fats} onChange={(e) => setEditingMeal({ ...editingMeal, fats: Number(e.target.value) })} className="w-full bg-black/50 border border-white/10 rounded-lg px-2 py-1 text-sky-300 focus:outline-none" />
                      </label>
                    </div>
                    <div className="flex justify-end gap-2">
                      <button type="button" onClick={() => setEditingMeal(null)} className="px-3 py-1.5 rounded-lg text-zinc-400 hover:text-white flex items-center gap-1">
                        <X className="w-3.5 h-3.5" /> Cancel
                      </button>
                      <button type="button" onClick={handleSaveEdit} className="px-3.5 py-1.5 rounded-lg bg-white text-black font-semibold flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Save
                      </button>
                    </div>
                  </div>
                );
              }

              return (
              <div
                key={meal.id}
                className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 transition space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-white/[0.06] text-zinc-400 border border-white/[0.08]">
                      {meal.slot}
                    </span>
                    <h3 className="text-base font-semibold text-white mt-1.5">{meal.name}</h3>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingMeal({ ...meal })}
                      className="p-1.5 rounded text-zinc-500 hover:text-white hover:bg-white/10 transition"
                      title="Edit meal"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteItem(meal.id)}
                      className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                      title="Delete meal"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>

                {/* Macro Pills */}
                <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/[0.04] text-center font-mono">
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Cals</div>
                    <div className="text-xs font-semibold text-white">{meal.calories}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Protein</div>
                    <div className="text-xs font-semibold text-emerald-400">{meal.protein}g</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Carbs</div>
                    <div className="text-xs font-semibold text-amber-400">{meal.carbs}g</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Fats</div>
                    <div className="text-xs font-semibold text-sky-400">{meal.fats}g</div>
                  </div>
                </div>

                {/* Ingredients & Push button */}
                {meal.ingredients && (
                  <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between gap-2">
                    <span className="text-xs font-mono text-zinc-400 truncate max-w-[280px]">
                      {meal.ingredients}
                    </span>
                    <button
                      onClick={() => handlePushToGroceries(meal)}
                      className={`px-2.5 py-1 rounded-md text-[10px] font-mono flex items-center gap-1 transition shrink-0 ${
                        pushedInfo[meal.id]
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-white/[0.06] hover:bg-white/[0.12] text-zinc-300'
                      }`}
                      title="Send ingredients to groceries checklist"
                    >
                      <ShoppingCart className="w-3 h-3" strokeWidth={1.5} />
                      <span>{pushedInfo[meal.id] || 'Push to Groceries'}</span>
                    </button>
                  </div>
                )}
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="meals" />
    </div>
  );
}
