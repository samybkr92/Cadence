'use client';

import React, { useState, useEffect } from 'react';
import {
  Utensils,
  Plus,
  Trash2,
  ShoppingCart,
  Flame,
  Activity,
  Layers,
  ArrowRight,
} from 'lucide-react';

interface MealItem {
  id: string;
  slot: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  ingredients: string;
  notes: string;
}

const SLOTS = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const;

export default function MealsPage() {
  const [meals, setMeals] = useState<MealItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeSlot, setActiveSlot] = useState<string>('All');

  // Input states
  const [newSlot, setNewSlot] = useState<string>('Breakfast');
  const [newName, setNewName] = useState<string>('');
  const [newCalories, setNewCalories] = useState<number>(500);
  const [newProtein, setNewProtein] = useState<number>(35);
  const [newCarbs, setNewCarbs] = useState<number>(45);
  const [newFats, setNewFats] = useState<number>(15);
  const [newIngredients, setNewIngredients] = useState<string>('');

  const fetchMeals = async () => {
    try {
      const res = await fetch('/api/modules/meals');
      const data = await res.json();
      if (Array.isArray(data)) setMeals(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeals();
  }, []);

  const handleAddMeal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch('/api/modules/meals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slot: newSlot,
          name: newName.trim(),
          calories: Number(newCalories) || 0,
          protein: Number(newProtein) || 0,
          carbs: Number(newCarbs) || 0,
          fats: Number(newFats) || 0,
          ingredients: newIngredients.trim(),
        }),
      });
      const created = await res.json();
      if (created?.id) {
        setMeals((prev) => [...prev, created]);
        setNewName('');
        setNewIngredients('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMeal = async (id: string) => {
    try {
      setMeals((prev) => prev.filter((m) => m.id !== id));
      await fetch(`/api/modules/meals?id=${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error(err);
    }
  };

  const handlePushToGroceries = async (meal: MealItem) => {
    if (!meal.ingredients) {
      alert('Add comma-separated ingredients to this meal first.');
      return;
    }
    try {
      const res = await fetch('/api/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'meal_to_groceries',
          mealId: meal.id,
        }),
      });
      const data = await res.json();
      if (data?.success) {
        alert(`Pushed ingredients from "${meal.name}" to Groceries basket.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Live macro calculation
  const totalCalories = meals.reduce((acc, m) => acc + (m.calories || 0), 0);
  const totalProtein = meals.reduce((acc, m) => acc + ((m as any).proteinG ?? m.protein ?? 0), 0);
  const totalCarbs = meals.reduce((acc, m) => acc + ((m as any).carbsG ?? m.carbs ?? 0), 0);
  const totalFats = meals.reduce((acc, m) => acc + ((m as any).fatG ?? m.fats ?? 0), 0);

  const filteredMeals = activeSlot === 'All' ? meals : meals.filter((m) => m.slot === activeSlot);

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8 select-none">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center">
              <Utensils className="w-5 h-5 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h1 className="text-2xl font-display-modern font-bold tracking-tight text-white">
                Meals & Daily Macros
              </h1>
              <p className="text-xs font-mono text-zinc-400 uppercase tracking-widest">
                Precision Fuel Planner & Grocery Bridge
              </p>
            </div>
          </div>
        </div>

        {/* Live Macro Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">CALORIES</div>
            <div className="text-sm font-mono font-bold text-white">{totalCalories} kcal</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">PROTEIN</div>
            <div className="text-sm font-mono font-bold text-emerald-400">{totalProtein}g</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">CARBS</div>
            <div className="text-sm font-mono font-bold text-amber-400">{totalCarbs}g</div>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-left">
            <div className="text-[10px] font-mono text-zinc-500 uppercase">FATS</div>
            <div className="text-sm font-mono font-bold text-sky-400">{totalFats}g</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-white/[0.04] p-1 rounded-xl border border-white/[0.06] w-fit">
        {['All', ...SLOTS].map((slot) => (
          <button
            key={slot}
            onClick={() => setActiveSlot(slot)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition ${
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
        className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-3"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-3">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Slot</label>
            <select
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
            >
              {SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Meal Title</label>
            <input
              type="text"
              placeholder="e.g. Ribeye Steak & Roasted Sweet Potato"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-[10px] font-mono text-zinc-500 uppercase block mb-1">Ingredients (comma-separated)</label>
            <input
              type="text"
              placeholder="e.g. Ribeye 250g, Sweet Potato, Olive Oil"
              value={newIngredients}
              onChange={(e) => setNewIngredients(e.target.value)}
              className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.04]">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-mono">
              <span className="text-zinc-500">Cals:</span>
              <input
                type="number"
                value={newCalories}
                onChange={(e) => setNewCalories(Number(e.target.value))}
                className="w-16 bg-black/50 border border-white/10 rounded px-2 py-1 text-xs text-white"
              />
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono">
              <span className="text-zinc-500">P:</span>
              <input
                type="number"
                value={newProtein}
                onChange={(e) => setNewProtein(Number(e.target.value))}
                className="w-14 bg-black/50 border border-white/10 rounded px-2 py-1 text-xs text-white"
              />
              <span className="text-zinc-600">g</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono">
              <span className="text-zinc-500">C:</span>
              <input
                type="number"
                value={newCarbs}
                onChange={(e) => setNewCarbs(Number(e.target.value))}
                className="w-14 bg-black/50 border border-white/10 rounded px-2 py-1 text-xs text-white"
              />
              <span className="text-zinc-600">g</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-mono">
              <span className="text-zinc-500">F:</span>
              <input
                type="number"
                value={newFats}
                onChange={(e) => setNewFats(Number(e.target.value))}
                className="w-14 bg-black/50 border border-white/10 rounded px-2 py-1 text-xs text-white"
              />
              <span className="text-zinc-600">g</span>
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold text-xs flex items-center gap-1.5 hover:bg-zinc-200 transition"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Add Meal</span>
          </button>
        </div>
      </form>

      {/* Meals Grid */}
      <div className="flex-1">
        {loading ? (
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
            {filteredMeals.map((meal) => (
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

                  <button
                    onClick={() => handleDeleteMeal(meal.id)}
                    className="p-1.5 rounded text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                    title="Delete meal"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                </div>

                {/* Macro Pills */}
                <div className="grid grid-cols-4 gap-2 pt-2 border-t border-white/[0.04] text-center font-mono">
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Cals</div>
                    <div className="text-xs font-semibold text-white">{meal.calories}</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Protein</div>
                    <div className="text-xs font-semibold text-emerald-400">{(meal as any).proteinG ?? meal.protein ?? 0}g</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Carbs</div>
                    <div className="text-xs font-semibold text-amber-400">{(meal as any).carbsG ?? meal.carbs ?? 0}g</div>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40">
                    <div className="text-[9px] text-zinc-500 uppercase">Fats</div>
                    <div className="text-xs font-semibold text-sky-400">{(meal as any).fatG ?? meal.fats ?? 0}g</div>
                  </div>
                </div>

                {/* Ingredients & Push to Groceries */}
                {((meal as any).ingredientsJson || meal.ingredients) && (
                  <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between gap-3">
                    <div className="text-xs text-zinc-400 truncate flex-1 font-mono text-[11px]">
                      <span className="text-zinc-600">Items:</span> {(meal as any).ingredientsJson || meal.ingredients}
                    </div>

                    <button
                      onClick={() => handlePushToGroceries(meal)}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-[11px] font-mono text-zinc-300 hover:text-white flex items-center gap-1.5 transition shrink-0"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      <span>Push to Groceries</span>
                    </button>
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

