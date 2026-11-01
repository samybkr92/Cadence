'use client';

import React, { useState } from 'react';
import {
  Utensils,
  Plus,
  Trash2,
  ShoppingCart,
} from 'lucide-react';
import { useCadenceModule } from '@/lib/useCadenceModule';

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
  const { items: meals, loading, addItem, deleteItem } = useCadenceModule<MealItem>('meals', normalizeMeal);
  const [activeSlot, setActiveSlot] = useState<string>('All');

  // Input states
  const [newSlot, setNewSlot] = useState<string>('Breakfast');
  const [newName, setNewName] = useState<string>('');
  const [newCalories, setNewCalories] = useState<number>(500);
  const [newProtein, setNewProtein] = useState<number>(35);
  const [newCarbs, setNewCarbs] = useState<number>(45);
  const [newFats, setNewFats] = useState<number>(15);
  const [newIngredients, setNewIngredients] = useState<string>('');

  const handleAddMeal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newName.trim()) return;

    await addItem({
      slot: newSlot,
      name: newName.trim(),
      calories: Number(newCalories) || 0,
      protein: Number(newProtein) || 0,
      carbs: Number(newCarbs) || 0,
      fats: Number(newFats) || 0,
      ingredients: newIngredients.trim(),
    });

    setNewName('');
    setNewIngredients('');
  };

  const handlePushToGroceries = async (meal: MealItem) => {
    if (!meal.ingredients) {
      alert('Add comma-separated ingredients to this meal first.');
      return;
    }
    const items = meal.ingredients
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      for (const item of items) {
        await fetch('/api/modules/groceries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: item,
            category: 'Produce',
            estimatedPrice: 0,
            completed: false,
          }),
        });
      }
      alert(`Pushed ${items.length} items to Groceries.`);
    } catch (err) {
      console.error(err);
    }
  };

  const totalCalories = meals.reduce((acc, m) => acc + (m.calories || 0), 0);
  const totalProtein = meals.reduce((acc, m) => acc + (m.protein || 0), 0);
  const totalCarbs = meals.reduce((acc, m) => acc + (m.carbs || 0), 0);
  const totalFats = meals.reduce((acc, m) => acc + (m.fats || 0), 0);

  const filteredMeals = activeSlot === 'All' ? meals : meals.filter((m) => m.slot === activeSlot);

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Meals & Nutrition
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Plan daily meals, track macronutrients, and bridge ingredients to groceries
          </p>
        </div>

        {/* Live Macro Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Calories</div>
            <div className="text-xs font-mono font-medium text-zinc-100">{totalCalories} kcal</div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Protein</div>
            <div className="text-xs font-mono font-medium text-emerald-400">{totalProtein}g</div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Carbs</div>
            <div className="text-xs font-mono font-medium text-amber-400">{totalCarbs}g</div>
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80 text-left">
            <div className="text-[11px] text-zinc-400">Fats</div>
            <div className="text-xs font-mono font-medium text-sky-400">{totalFats}g</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 bg-zinc-900/60 p-1 rounded-lg border border-zinc-800/80 w-fit">
        {['All', ...SLOTS].map((slot) => (
          <button
            key={slot}
            onClick={() => setActiveSlot(slot)}
            className={`px-3 py-1 rounded-md text-xs font-medium transition ${
              activeSlot === slot
                ? 'bg-zinc-100 text-zinc-950 font-semibold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            {slot}
          </button>
        ))}
      </div>

      {/* Add Meal Form */}
      <form
        onSubmit={handleAddMeal}
        className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 space-y-3 shadow-sm"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-3">
            <label className="text-xs text-zinc-400 block mb-1">Meal Time</label>
            <select
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              {SLOTS.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="text-xs text-zinc-400 block mb-1">Meal Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Grilled Chicken & Quinoa Bowl..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="text-xs text-zinc-400 block mb-1">Ingredients (comma separated)</label>
            <input
              type="text"
              placeholder="Chicken breast, Quinoa, Olive oil..."
              value={newIngredients}
              onChange={(e) => setNewIngredients(e.target.value)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end pt-1">
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Calories</label>
            <input
              type="number"
              value={newCalories || ''}
              onChange={(e) => setNewCalories(parseInt(e.target.value) || 0)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 font-mono focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Protein (g)</label>
            <input
              type="number"
              value={newProtein || ''}
              onChange={(e) => setNewProtein(parseInt(e.target.value) || 0)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 font-mono focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-zinc-400 block mb-1">Carbs (g)</label>
            <input
              type="number"
              value={newCarbs || ''}
              onChange={(e) => setNewCarbs(parseInt(e.target.value) || 0)}
              className="w-full bg-zinc-800/60 border border-zinc-700/60 rounded-md px-3 py-1.5 text-xs text-zinc-100 font-mono focus:outline-none"
            />
          </div>
          <div>
            <button
              type="submit"
              className="w-full py-1.5 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Add Meal</span>
            </button>
          </div>
        </div>
      </form>

      {/* Meals List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredMeals.length === 0 ? (
          <div className="col-span-full py-12 text-center text-zinc-400 text-xs rounded-xl border border-zinc-800/80 bg-zinc-900/20">
            No meals logged for this slot yet. Add your meal above.
          </div>
        ) : (
          filteredMeals.map((meal) => (
            <div
              key={meal.id}
              className="p-4 rounded-xl bg-zinc-900/40 border border-zinc-800/80 hover:border-zinc-700 transition space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-zinc-800/60">
                  <span className="text-xs font-medium text-zinc-300">{meal.slot}</span>
                  <span className="text-xs font-mono font-medium text-zinc-100">{meal.calories} kcal</span>
                </div>

                <div className="pt-2">
                  <h3 className="text-sm font-medium text-zinc-100">{meal.name}</h3>
                  {meal.ingredients && (
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-2">
                      {meal.ingredients}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                <div className="grid grid-cols-3 text-center text-[11px] text-zinc-400 font-mono bg-zinc-900/60 py-1 rounded-md">
                  <div>P: <span className="text-emerald-400 font-medium">{meal.protein}g</span></div>
                  <div>C: <span className="text-amber-400 font-medium">{meal.carbs}g</span></div>
                  <div>F: <span className="text-sky-400 font-medium">{meal.fats}g</span></div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  {meal.ingredients ? (
                    <button
                      onClick={() => handlePushToGroceries(meal)}
                      className="text-[11px] text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition"
                    >
                      <ShoppingCart className="w-3 h-3" />
                      <span>To Groceries</span>
                    </button>
                  ) : <div />}

                  <button
                    onClick={() => deleteItem(meal.id)}
                    className="p-1 text-zinc-500 hover:text-red-400 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
