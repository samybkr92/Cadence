'use client';

import React, { useState, useEffect } from 'react';
import { CadenceLogo } from '@/components/shell/CadenceLogo';
import { SidePeekDrawer } from '@/components/shell/SidePeekDrawer';
import {
  CheckSquare,
  Flame,
  Dumbbell,
  Utensils,
  ShoppingCart,
  GraduationCap,
  Award,
  BookOpen,
  Film,
  DollarSign,
  Heart,
  Target,
  Compass,
  Lightbulb,
  Trophy,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  Calendar,
  Clock,
  Plus,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  Trash2,
  Check,
  Send,
} from 'lucide-react';

export default function LifePlannerPage() {
  const [activeTab, setActiveTab] = useState<string>('todos');
  const [loading, setLoading] = useState<boolean>(true);

  // 15 Modules State (Zero fake seed data - initialized as empty arrays!)
  const [todos, setTodos] = useState<any[]>([]);
  const [habits, setHabits] = useState<any[]>([]);
  const [gym, setGym] = useState<any[]>([]);
  const [meals, setMeals] = useState<any[]>([]);
  const [groceries, setGroceries] = useState<any[]>([]);
  const [studies, setStudies] = useState<any[]>([]);
  const [skills, setSkills] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);
  const [movies, setMovies] = useState<any[]>([]);
  const [finance, setFinance] = useState<any[]>([]);
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [goals, setGoals] = useState<any[]>([]);
  const [future, setFuture] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);

  // Drawer Peek state
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [selectedType, setSelectedType] = useState<string>('');
  const [isDrawerOpen, setIsDrawerOpen] = useState<boolean>(false);

  // New inline item title input
  const [inlineInput, setInlineInput] = useState<string>('');

  // Pomodoro focus state
  const [pomoSeconds, setPomoSeconds] = useState<number>(25 * 60);
  const [pomoMode, setPomoMode] = useState<string>('25M FOCUS');
  const [pomoRunning, setPomoRunning] = useState<boolean>(false);
  const [pomoSessions, setPomoSessions] = useState<number>(0);
  const [linkedModule, setLinkedModule] = useState<'study' | 'todo'>('todo');
  const [linkedItemId, setLinkedItemId] = useState<string>('');
  const [activeTrackIndex, setActiveTrackIndex] = useState<number>(0);

  // 7-track lofi queue
  const focusTracks = [
    { title: 'Analog Rain Reflection', duration: '3:45', bpm: '72 BPM' },
    { title: 'Tokyo Night Train', duration: '4:10', bpm: '68 BPM' },
    { title: 'Kyoto Monochrome Garden', duration: '3:20', bpm: '75 BPM' },
    { title: 'Subtle Tape Warmth', duration: '4:30', bpm: '70 BPM' },
    { title: 'Midnight Coffee Steam', duration: '3:50', bpm: '65 BPM' },
    { title: 'Berlin Studio Silence', duration: '5:12', bpm: '80 BPM' },
    { title: 'Dithered Horizon Drift', duration: '4:02', bpm: '74 BPM' },
  ];

  // Calendar selected day
  const [calendarDay, setCalendarDay] = useState<number>(29);
  const [calendarNewTaskTitle, setCalendarNewTaskTitle] = useState<string>('');

  // Accordion open states
  const [openUpcoming, setOpenUpcoming] = useState<{ [key: string]: boolean }>({
    today: true,
    tomorrow: false,
    week: false,
  });

  // Fetch all module data
  const fetchModule = async (mod: string, setter: (val: any[]) => void) => {
    try {
      const res = await fetch(`/api/modules/${mod}`);
      const data = await res.json();
      if (Array.isArray(data)) setter(data);
    } catch (e) {}
  };

  const refreshAll = () => {
    setLoading(true);
    Promise.all([
      fetchModule('todos', setTodos),
      fetchModule('habits', setHabits),
      fetchModule('gym', setGym),
      fetchModule('meals', setMeals),
      fetchModule('groceries', setGroceries),
      fetchModule('studies', setStudies),
      fetchModule('skills', setSkills),
      fetchModule('books', setBooks),
      fetchModule('movies', setMovies),
      fetchModule('finance', setFinance),
      fetchModule('wishlist', setWishlist),
      fetchModule('goals', setGoals),
      fetchModule('future', setFuture),
      fetchModule('ideas', setIdeas),
      fetchModule('achievements', setAchievements),
    ]).finally(() => setLoading(false));
  };

  useEffect(() => {
    refreshAll();
  }, []);

  // Listen to quick-create custom event from LeftIconRail / CommandPalette
  useEffect(() => {
    const handleQuickCreate = (e: any) => {
      if (e.detail?.module) {
        setActiveTab(e.detail.module);
      }
    };
    window.addEventListener('cadence:quick-create', handleQuickCreate);
    return () => window.removeEventListener('cadence:quick-create', handleQuickCreate);
  }, []);

  // Pomodoro countdown timer
  useEffect(() => {
    let interval: any = null;
    if (pomoRunning) {
      interval = setInterval(() => {
        setPomoSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            setPomoRunning(false);
            handleCompletePomodoro();
            return 25 * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [pomoRunning, pomoSeconds]);

  // Sine chime 528 Hz via Web Audio API
  const playChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.42);
    } catch (e) {}
  };

  const handleCompletePomodoro = async () => {
    playChime();
    setPomoSessions((p) => p + 1);
    try {
      await fetch('/api/automations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'pomodoro-log',
          payload: {
            durationMins: 25,
            mode: pomoMode,
            linkedModule,
            linkedItemId,
          },
        }),
      });
      refreshAll();
    } catch (e) {}
  };

  // Add new item into active module
  const handleAddInline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineInput.trim()) return;

    let bodyData: any = {};
    if (activeTab === 'todos') {
      bodyData = {
        title: inlineInput.trim(),
        bucket: 'Today',
        priority: 'High',
        dayOfWeek: 'Mon',
        calendarDay: 29,
      };
    } else if (activeTab === 'habits') {
      bodyData = {
        name: inlineInput.trim(),
        daysJson: '[false,false,false,false,false,false,false]',
        streak: 0,
      };
    } else if (activeTab === 'gym') {
      bodyData = {
        name: inlineInput.trim(),
        splitName: 'Push',
        sets: 4,
        reps: '8-10',
        weightLbs: 135,
        completedSets: 0,
      };
    } else if (activeTab === 'meals') {
      bodyData = {
        name: inlineInput.trim(),
        dayOfWeek: 'Mon',
        slot: 'Lunch',
        calories: 500,
        proteinG: 35,
        ingredientsJson: JSON.stringify([inlineInput.trim()]),
      };
    } else if (activeTab === 'groceries') {
      bodyData = {
        name: inlineInput.trim(),
        category: 'Produce',
        quantity: '1 unit',
        price: 5.0,
        checked: false,
      };
    } else if (activeTab === 'studies') {
      bodyData = {
        subject: inlineInput.trim(),
        hoursLogged: 0,
        targetHours: 20,
      };
    } else if (activeTab === 'skills') {
      bodyData = {
        name: inlineInput.trim(),
        type: 'Skill',
        progressPct: 0,
      };
    } else if (activeTab === 'books') {
      bodyData = {
        title: inlineInput.trim(),
        author: 'Unknown',
        status: 'Reading',
        currentPage: 0,
        totalPages: 250,
      };
    } else if (activeTab === 'movies') {
      bodyData = {
        title: inlineInput.trim(),
        genre: 'Film',
        status: 'Watchlist',
      };
    } else if (activeTab === 'finance') {
      bodyData = {
        title: inlineInput.trim(),
        amount: 25.0,
        type: 'expense',
        category: 'Lifestyle',
        date: new Date().toISOString().split('T')[0],
      };
    } else if (activeTab === 'wishlist') {
      bodyData = {
        name: inlineInput.trim(),
        price: 150.0,
        category: 'Gear',
        priority: 'High',
        savedAmount: 0,
      };
    } else if (activeTab === 'goals') {
      bodyData = {
        title: inlineInput.trim(),
        currentValue: 0,
        targetValue: 10,
        unit: 'units',
      };
    } else if (activeTab === 'future') {
      bodyData = {
        title: inlineInput.trim(),
        horizon: 'Next 6 Months',
        progressPct: 0,
      };
    } else if (activeTab === 'ideas') {
      bodyData = {
        title: inlineInput.trim(),
        category: 'Concept',
        status: 'Draft',
      };
    } else if (activeTab === 'achievements') {
      bodyData = {
        title: inlineInput.trim(),
        category: 'Milestone',
        xp: 500,
        unlockedAt: new Date().toISOString().split('T')[0],
      };
    }

    try {
      const res = await fetch(`/api/modules/${activeTab}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyData),
      });
      if (res.ok) {
        setInlineInput('');
        refreshAll();
      }
    } catch (e) {}
  };

  // Delete item
  const handleDeleteItem = async (mod: string, id: string) => {
    try {
      await fetch(`/api/modules/${mod}?id=${id}`, { method: 'DELETE' });
      refreshAll();
    } catch (e) {}
  };

  // Update item
  const handleUpdateItem = async (mod: string, updated: any) => {
    try {
      await fetch(`/api/modules/${mod}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      refreshAll();
    } catch (e) {}
  };

  // Format mm:ss
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const tabs = [
    { id: 'todos', label: 'To-Do', count: todos.length, icon: CheckSquare },
    { id: 'habits', label: 'Habits', count: habits.length, icon: Flame },
    { id: 'gym', label: 'Gym', count: gym.length, icon: Dumbbell },
    { id: 'meals', label: 'Meals', count: meals.length, icon: Utensils },
    { id: 'groceries', label: 'Groceries', count: groceries.length, icon: ShoppingCart },
    { id: 'studies', label: 'Studies', count: studies.length, icon: GraduationCap },
    { id: 'skills', label: 'Skills', count: skills.length, icon: Award },
    { id: 'books', label: 'Books', count: books.length, icon: BookOpen },
    { id: 'movies', label: 'Movies', count: movies.length, icon: Film },
    { id: 'finance', label: 'Finance', count: finance.length, icon: DollarSign },
    { id: 'wishlist', label: 'Wishlist', count: wishlist.length, icon: Heart },
    { id: 'goals', label: 'Goals', count: goals.length, icon: Target },
    { id: 'future', label: 'Future Plans', count: future.length, icon: Compass },
    { id: 'ideas', label: 'Ideas Vault', count: ideas.length, icon: Lightbulb },
    { id: 'achievements', label: 'Trophies', count: achievements.length, icon: Trophy },
  ];

  return (
    <div className="flex-1 p-6 sm:p-8 flex flex-col gap-6 font-sans text-white">
      {/* 1. TOP HEADER & 4-COLUMN DIRECTORY */}
      <header className="flex flex-col md:flex-row items-start md:items-center justify-between pb-6 border-b border-white/10 gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-black/60 border border-white/20 flex items-center justify-center shadow-lg">
            <CadenceLogo className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold tracking-tight font-display-modern">
                CADENCE LIFE PLANNER
              </h1>
              <span className="text-[10px] font-mono tracking-widest uppercase bg-white/10 text-zinc-300 px-2 py-0.5 rounded-full border border-white/10">
                Active OS
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-mono mt-0.5">
              Disciplined architecture for work, health, studies, and visions.
            </p>
          </div>
        </div>

        {/* 4-Column Directory with live counts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full md:w-auto text-xs font-mono">
          <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Daily Ops</span>
            <span className="text-sm font-semibold text-white mt-0.5">
              {todos.length + habits.length} Items
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Health & Fuel</span>
            <span className="text-sm font-semibold text-white mt-0.5">
              {gym.length + meals.length} Logged
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Knowledge</span>
            <span className="text-sm font-semibold text-white mt-0.5">
              {studies.length + books.length + skills.length} Tracks
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Fin & Goals</span>
            <span className="text-sm font-semibold text-white mt-0.5">
              {finance.length + goals.length + wishlist.length} Records
            </span>
          </div>
        </div>
      </header>

      {/* 2. MIDDLE ROW (8 COLS / 4 COLS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 15-Module Multi-Tab Table (8 Cols) */}
        <div className="lg:col-span-8 cadence-card p-5 flex flex-col min-h-[460px]">
          {/* Horizontal Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-3 mb-4 border-b border-white/10 text-xs font-mono">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-xl flex items-center gap-2 whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-white text-black font-semibold shadow-sm'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                      isActive ? 'bg-black/10 text-black' : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Table Content Area */}
          <div className="flex-1 overflow-y-auto space-y-2 mb-4">
            {/* TODOS */}
            {activeTab === 'todos' && (
              <>
                {todos.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center p-6 text-zinc-500 font-mono text-xs">
                    <CheckSquare className="w-8 h-8 mb-2 text-zinc-600 stroke-1" />
                    <span>Zero tasks logged. Enter your first task below.</span>
                  </div>
                ) : (
                  todos.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => {
                        setSelectedItem(task);
                        setSelectedType('To-Do Task');
                        setIsDrawerOpen(true);
                      }}
                      className="group flex items-center justify-between p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUpdateItem('todos', {
                              id: task.id,
                              completed: !task.completed,
                            });
                          }}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                            task.completed
                              ? 'bg-white border-white text-black'
                              : 'border-white/20 hover:border-white/40'
                          }`}
                        >
                          {task.completed && <Check className="w-3 h-3" strokeWidth={3} />}
                        </button>
                        <span
                          className={`text-xs font-medium ${
                            task.completed ? 'line-through text-zinc-500' : 'text-zinc-200'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-zinc-400">
                          {task.priority || 'High'}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-500">
                          Day {task.calendarDay || 29}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteItem('todos', task.id);
                          }}
                          className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-rose-400 p-1 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {/* HABITS */}
            {activeTab === 'habits' && (
              <>
                {habits.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center p-6 text-zinc-500 font-mono text-xs">
                    <Flame className="w-8 h-8 mb-2 text-zinc-600 stroke-1" />
                    <span>No habits tracked yet. Type a routine name below.</span>
                  </div>
                ) : (
                  habits.map((habit) => {
                    let days: boolean[] = [false, false, false, false, false, false, false];
                    try {
                      days = JSON.parse(habit.daysJson || '[]');
                    } catch (e) {}
                    const dayLabels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
                    return (
                      <div
                        key={habit.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5"
                      >
                        <div className="flex items-center gap-3">
                          <Flame className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
                          <span className="text-xs font-medium text-zinc-200">{habit.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {days.map((done, idx) => (
                            <button
                              key={idx}
                              onClick={() => {
                                const newDays = [...days];
                                newDays[idx] = !newDays[idx];
                                handleUpdateItem('habits', {
                                  id: habit.id,
                                  daysJson: JSON.stringify(newDays),
                                });
                              }}
                              className={`w-6 h-6 rounded-lg text-[10px] font-mono font-semibold transition-all ${
                                done
                                  ? 'bg-white text-black'
                                  : 'bg-white/5 text-zinc-500 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              {dayLabels[idx]}
                            </button>
                          ))}
                          <button
                            onClick={() => handleDeleteItem('habits', habit.id)}
                            className="text-zinc-500 hover:text-rose-400 p-1.5 ml-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </>
            )}

            {/* MEALS */}
            {activeTab === 'meals' && (
              <>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5 text-[11px] font-mono text-zinc-400">
                  <span>Weekly Fuel & Macronutrients</span>
                  <button
                    onClick={async () => {
                      const res = await fetch('/api/automations', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          action: 'meal-to-groceries',
                          payload: { dayOfWeek: 'Mon' },
                        }),
                      });
                      if (res.ok) {
                        alert('Ingredients dispatched to Groceries list!');
                        refreshAll();
                      }
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
                  >
                    <Send className="w-3 h-3" strokeWidth={1.75} /> Send to Groceries
                  </button>
                </div>
                {meals.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center p-6 text-zinc-500 font-mono text-xs">
                    <Utensils className="w-8 h-8 mb-2 text-zinc-600 stroke-1" />
                    <span>No meals scheduled. Add your breakfast, lunch, or dinner.</span>
                  </div>
                ) : (
                  meals.map((meal) => (
                    <div
                      key={meal.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5"
                    >
                      <div>
                        <span className="text-xs font-medium text-white">{meal.name}</span>
                        <div className="text-[10px] font-mono text-zinc-400 flex gap-2 mt-0.5">
                          <span>{meal.slot}</span>
                          <span>•</span>
                          <span>{meal.calories} kcal</span>
                          <span>•</span>
                          <span>{meal.proteinG}g protein</span>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteItem('meals', meal.id)}
                        className="text-zinc-500 hover:text-rose-400 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  ))
                )}
              </>
            )}

            {/* GROCERIES */}
            {activeTab === 'groceries' && (
              <>
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/5 text-[11px] font-mono text-zinc-400">
                  <span>
                    Basket Total: $
                    {groceries
                      .filter((g) => g.checked)
                      .reduce((a, b) => a + (b.price || 0), 0)
                      .toFixed(2)}
                  </span>
                  <button
                    onClick={async () => {
                      const res = await fetch('/api/automations', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'grocery-checkout', payload: {} }),
                      });
                      if (res.ok) {
                        alert('Checked items logged to Money Organizer expenses!');
                        refreshAll();
                      }
                    }}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-white text-black font-semibold hover:bg-zinc-200 transition-colors"
                  >
                    <Check className="w-3 h-3" strokeWidth={2.5} /> Checkout Checked
                  </button>
                </div>
                {groceries.length === 0 ? (
                  <div className="h-44 flex flex-col items-center justify-center text-center p-6 text-zinc-500 font-mono text-xs">
                    <ShoppingCart className="w-8 h-8 mb-2 text-zinc-600 stroke-1" />
                    <span>Pantry supply clean. Add essential grocery items.</span>
                  </div>
                ) : (
                  groceries.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            handleUpdateItem('groceries', {
                              id: item.id,
                              checked: !item.checked,
                            })
                          }
                          className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                            item.checked
                              ? 'bg-white border-white text-black'
                              : 'border-white/20'
                          }`}
                        >
                          {item.checked && <Check className="w-3 h-3" strokeWidth={3} />}
                        </button>
                        <span
                          className={`text-xs ${
                            item.checked ? 'line-through text-zinc-500' : 'text-zinc-200'
                          }`}
                        >
                          {item.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[11px] font-mono text-zinc-400">
                          ${(item.price || 0).toFixed(2)}
                        </span>
                        <button
                          onClick={() => handleDeleteItem('groceries', item.id)}
                          className="text-zinc-500 hover:text-rose-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {/* OTHER MODULES (STUDIES, BOOKS, FINANCE, GOALS, etc.) */}
            {activeTab !== 'todos' &&
              activeTab !== 'habits' &&
              activeTab !== 'meals' &&
              activeTab !== 'groceries' && (
                <div className="space-y-2">
                  {/* Generic dynamic renderer for remaining modules */}
                  {(() => {
                    const listMap: any = {
                      gym,
                      studies,
                      skills,
                      books,
                      movies,
                      finance,
                      wishlist,
                      goals,
                      future,
                      ideas,
                      achievements,
                    };
                    const currentList = listMap[activeTab] || [];
                    if (currentList.length === 0) {
                      return (
                        <div className="h-44 flex flex-col items-center justify-center text-center p-6 text-zinc-500 font-mono text-xs">
                          <span>No entries yet in this vault. Add an item below.</span>
                        </div>
                      );
                    }
                    return currentList.map((item: any) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setSelectedItem(item);
                          setSelectedType(activeTab.toUpperCase());
                          setIsDrawerOpen(true);
                        }}
                        className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 transition-all cursor-pointer"
                      >
                        <span className="text-xs font-medium text-zinc-200">
                          {item.title || item.name || item.subject}
                        </span>
                        <div className="flex items-center gap-3">
                          {item.amount !== undefined && (
                            <span
                              className={`text-xs font-mono font-semibold ${
                                item.type === 'income' ? 'text-emerald-400' : 'text-zinc-300'
                              }`}
                            >
                              {item.type === 'income' ? '+' : '-'}${item.amount}
                            </span>
                          )}
                          {item.progressPct !== undefined && (
                            <span className="text-[11px] font-mono text-zinc-400">
                              {item.progressPct}%
                            </span>
                          )}
                          {item.hoursLogged !== undefined && (
                            <span className="text-[11px] font-mono text-zinc-400">
                              {item.hoursLogged}/{item.targetHours}h
                            </span>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteItem(activeTab, item.id);
                            }}
                            className="text-zinc-500 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              )}
          </div>

          {/* Inline + New Row Creator Input */}
          <form onSubmit={handleAddInline} className="flex items-center gap-2 pt-2 border-t border-white/10">
            <input
              type="text"
              value={inlineInput}
              onChange={(e) => setInlineInput(e.target.value)}
              placeholder={`+ Add new row to ${activeTab.toUpperCase()}... (Press Enter)`}
              className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 font-mono"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200 transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} /> Add
            </button>
          </form>
        </div>

        {/* Right: Play Now / Lofi & Pomodoro Focus Player (4 Cols) */}
        <div className="lg:col-span-4 rounded-2xl bg-[#242424]/90 border border-white/10 p-5 flex flex-col justify-between shadow-2xl backdrop-blur-md">
          {/* Header */}
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <span className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                <Volume2 className="w-3.5 h-3.5 text-zinc-300" strokeWidth={1.75} /> Focus Audio & Pomodoro
              </span>
              <span className="text-[10px] font-mono bg-white/10 text-zinc-300 px-2 py-0.5 rounded-full">
                {pomoSessions} Logged
              </span>
            </div>

            {/* Countdown Clock */}
            <div className="my-6 text-center">
              <div className="text-5xl font-mono font-bold tracking-tight text-white mb-2">
                {formatTime(pomoSeconds)}
              </div>
              <div className="flex items-center justify-center gap-2">
                {['25m', '50m', '5m'].map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setPomoRunning(false);
                      const mins = parseInt(m);
                      setPomoSeconds(mins * 60);
                      setPomoMode(`${m.toUpperCase()} FOCUS`);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-black/40 text-[10px] font-mono text-zinc-400 hover:text-white hover:bg-black/60 transition-colors"
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-3 mb-6">
              <button
                onClick={() => setPomoRunning(!pomoRunning)}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg ${
                  pomoRunning
                    ? 'bg-rose-500 text-white'
                    : 'bg-white text-black hover:bg-zinc-200'
                }`}
              >
                {pomoRunning ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current translate-x-0.5" />
                )}
              </button>
              <button
                onClick={() => {
                  setPomoRunning(false);
                  setPomoSeconds(25 * 60);
                }}
                className="w-10 h-10 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center border border-white/10 transition-colors"
              >
                <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          {/* 7-Track Lofi Queue */}
          <div className="pt-4 border-t border-white/10">
            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mb-2">
              Lofi Radio Queue
            </span>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {focusTracks.map((trk, i) => (
                <button
                  key={i}
                  onClick={() => setActiveTrackIndex(i)}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors ${
                    activeTrackIndex === i
                      ? 'bg-white/20 text-white font-medium'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                  }`}
                >
                  <span className="truncate">{trk.title}</span>
                  <span className="text-[10px] font-mono text-zinc-400 ml-2">
                    {trk.duration}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3. BOTTOM ROW (8 COLS CALENDAR / 4 COLS UPCOMING ACCORDION) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Bottom Left: 7-Column Monthly Calendar Grid (8 Cols) */}
        <div className="lg:col-span-8 cadence-card p-5">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-white/10">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-zinc-400" strokeWidth={1.75} />
              <h2 className="text-xs font-semibold uppercase tracking-wider font-mono">
                Monthly Schedule Matrix (Mon – Sun)
              </h2>
            </div>
            <span className="text-[10px] font-mono text-zinc-400">October 2026</span>
          </div>

          {/* 7-Col Day Headers */}
          <div className="grid grid-cols-7 gap-2 text-center text-[10px] font-mono text-zinc-500 mb-2">
            {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map((d) => (
              <span key={d}>{d}</span>
            ))}
          </div>

          {/* Calendar Day Cells */}
          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: 31 }, (_, i) => {
              const dayNum = i + 1;
              const isSelected = dayNum === calendarDay;
              const hasTasks = todos.some((t) => t.calendarDay === dayNum);
              return (
                <button
                  key={dayNum}
                  onClick={() => setCalendarDay(dayNum)}
                  className={`h-16 rounded-xl p-1.5 border text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'border-white bg-white/10 ring-1 ring-white/30'
                      : 'border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/20'
                  }`}
                >
                  <span
                    className={`text-[10px] font-mono ${
                      isSelected ? 'text-white font-bold' : 'text-zinc-500'
                    }`}
                  >
                    {dayNum}
                  </span>
                  {hasTasks && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white self-end mb-1" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick-add on selected day */}
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center gap-2">
            <span className="text-[10px] font-mono text-zinc-400 whitespace-nowrap">
              Day {calendarDay}:
            </span>
            <input
              type="text"
              value={calendarNewTaskTitle}
              onChange={(e) => setCalendarNewTaskTitle(e.target.value)}
              placeholder="Schedule item on this day..."
              className="flex-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none font-mono"
            />
            <button
              onClick={async () => {
                if (!calendarNewTaskTitle.trim()) return;
                await fetch('/api/modules/todos', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    title: calendarNewTaskTitle.trim(),
                    calendarDay,
                    priority: 'High',
                    bucket: 'Today',
                  }),
                });
                setCalendarNewTaskTitle('');
                refreshAll();
              }}
              className="px-3 py-1.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-zinc-200"
            >
              Add
            </button>
          </div>
        </div>

        {/* Bottom Right: Upcoming Accordion (Today, Tomorrow, Next 7 days) (4 Cols) */}
        <div className="lg:col-span-4 cadence-card p-5">
          <div className="pb-3 mb-3 border-b border-white/10 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider font-mono">
              Upcoming Queue
            </span>
            <Clock className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.75} />
          </div>

          <div className="space-y-2 text-xs">
            {/* TODAY */}
            <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
              <button
                onClick={() =>
                  setOpenUpcoming((prev) => ({ ...prev, today: !prev.today }))
                }
                className="w-full flex items-center justify-between p-3 font-mono text-xs text-zinc-300 hover:text-white"
              >
                <span>Today ({todos.filter((t) => t.bucket === 'Today').length})</span>
                {openUpcoming.today ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
              {openUpcoming.today && (
                <div className="p-3 pt-0 space-y-1.5">
                  {todos
                    .filter((t) => t.bucket === 'Today')
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-[11px]"
                      >
                        <span className={item.completed ? 'line-through text-zinc-500' : ''}>
                          {item.title}
                        </span>
                        <span className="text-[9px] font-mono text-zinc-400 px-1.5 py-0.5 rounded bg-white/5">
                          {item.priority}
                        </span>
                      </div>
                    ))}
                  {todos.filter((t) => t.bucket === 'Today').length === 0 && (
                    <span className="text-[10px] font-mono text-zinc-500 block py-1">
                      No immediate tasks for today.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* TOMORROW */}
            <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
              <button
                onClick={() =>
                  setOpenUpcoming((prev) => ({ ...prev, tomorrow: !prev.tomorrow }))
                }
                className="w-full flex items-center justify-between p-3 font-mono text-xs text-zinc-300 hover:text-white"
              >
                <span>Tomorrow ({todos.filter((t) => t.bucket === 'Tomorrow').length})</span>
                {openUpcoming.tomorrow ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
              {openUpcoming.tomorrow && (
                <div className="p-3 pt-0 space-y-1.5">
                  {todos
                    .filter((t) => t.bucket === 'Tomorrow')
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-[11px]"
                      >
                        <span>{item.title}</span>
                      </div>
                    ))}
                  {todos.filter((t) => t.bucket === 'Tomorrow').length === 0 && (
                    <span className="text-[10px] font-mono text-zinc-500 block py-1">
                      No tasks queued for tomorrow.
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* NEXT 7 DAYS */}
            <div className="border border-white/10 rounded-xl overflow-hidden bg-black/20">
              <button
                onClick={() =>
                  setOpenUpcoming((prev) => ({ ...prev, week: !prev.week }))
                }
                className="w-full flex items-center justify-between p-3 font-mono text-xs text-zinc-300 hover:text-white"
              >
                <span>Next 7 Days ({todos.filter((t) => t.bucket === 'Next 7 days').length})</span>
                {openUpcoming.week ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
              </button>
              {openUpcoming.week && (
                <div className="p-3 pt-0 space-y-1.5">
                  {todos
                    .filter((t) => t.bucket === 'Next 7 days')
                    .map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-[11px]"
                      >
                        <span>{item.title}</span>
                      </div>
                    ))}
                  {todos.filter((t) => t.bucket === 'Next 7 days').length === 0 && (
                    <span className="text-[10px] font-mono text-zinc-500 block py-1">
                      Next week is currently open.
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Side Peek Drawer for Item Editing */}
      <SidePeekDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={selectedItem?.title || selectedItem?.name || ''}
        itemType={selectedType}
        item={selectedItem}
        onSave={(updated) => handleUpdateItem(activeTab, updated)}
        onDelete={(id) => handleDeleteItem(activeTab, id)}
      />
    </div>
  );
}

