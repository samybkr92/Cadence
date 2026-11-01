'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarCheck,
  Dumbbell,
  Utensils,
  ShoppingCart,
  GraduationCap,
  Cpu,
  BookOpen,
  Wallet,
  Sparkles,
  Target,
  Compass,
  Lightbulb,
  Film,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { TelemetryCharts } from '@/components/modules/TelemetryCharts';

export default function WorkspaceOverview() {
  const [counts, setCounts] = useState({
    todos: 0,
    habits: 0,
    exercises: 0,
    meals: 0,
    groceries: 0,
    studies: 0,
    skills: 0,
    books: 0,
    movies: 0,
    transactions: 0,
    wishes: 0,
    goals: 0,
    plans: 0,
    ideas: 0,
  });

  // Focus Timer State
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [pomodorosDone, setPomodorosDone] = useState<number>(0);

  // Fetch telemetry counts from APIs
  useEffect(() => {
    const fetchAllCounts = async () => {
      try {
        const [
          resTodos,
          resHabits,
          resGym,
          resMeals,
          resGroceries,
          resStudies,
          resSkills,
          resBooks,
          resMovies,
          resMoney,
          resWishlist,
          resGoals,
          resPlans,
          resIdeas,
        ] = await Promise.all([
          fetch('/api/modules/todos').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/habits').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/gym').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/meals').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/groceries').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/studies').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/skills').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/books').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/movies').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/money').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/wishlist').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/goals').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/futureplans').then((r) => r.json()).catch(() => []),
          fetch('/api/modules/ideas').then((r) => r.json()).catch(() => []),
        ]);

        setCounts({
          todos: Array.isArray(resTodos) ? resTodos.length : 0,
          habits: Array.isArray(resHabits) ? resHabits.length : 0,
          exercises: Array.isArray(resGym) ? resGym.length : 0,
          meals: Array.isArray(resMeals) ? resMeals.length : 0,
          groceries: Array.isArray(resGroceries) ? resGroceries.length : 0,
          studies: Array.isArray(resStudies) ? resStudies.length : 0,
          skills: Array.isArray(resSkills) ? resSkills.length : 0,
          books: Array.isArray(resBooks) ? resBooks.length : 0,
          movies: Array.isArray(resMovies) ? resMovies.length : 0,
          transactions: Array.isArray(resMoney) ? resMoney.length : 0,
          wishes: Array.isArray(resWishlist) ? resWishlist.length : 0,
          goals: Array.isArray(resGoals) ? resGoals.length : 0,
          plans: Array.isArray(resPlans) ? resPlans.length : 0,
          ideas: Array.isArray(resIdeas) ? resIdeas.length : 0,
        });
      } catch (err) {
        // Fallback to local counts if offline
      }
    };

    fetchAllCounts();
  }, []);

  // Timer Tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev - 1);
      }, 1000);
    } else if (timerSeconds === 0 && timerRunning) {
      setTimerRunning(false);
      setPomodorosDone((prev) => prev + 1);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning, timerSeconds]);

  const setTimerPreset = (minutes: number) => {
    setTimerRunning(false);
    setTimerSeconds(minutes * 60);
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const MODULE_CARDS = [
    {
      title: 'Tasks',
      count: counts.todos,
      unit: 'tasks',
      href: '/app/todos',
      icon: CheckSquare,
      desc: 'Keep track of daily priorities and deadlines',
    },
    {
      title: 'Daily Habits',
      count: counts.habits,
      unit: 'habits',
      href: '/app/habits',
      icon: CalendarCheck,
      desc: 'Build consistency and track 7-day streaks',
    },
    {
      title: 'Workout & Gym',
      count: counts.exercises,
      unit: 'exercises',
      href: '/app/gym',
      icon: Dumbbell,
      desc: 'Workout routine, sets, reps, and split',
    },
    {
      title: 'Meals & Nutrition',
      count: counts.meals,
      unit: 'meals',
      href: '/app/meals',
      icon: Utensils,
      desc: 'Daily nutrition, meal prep, and calories',
    },
    {
      title: 'Groceries',
      count: counts.groceries,
      unit: 'items',
      href: '/app/groceries',
      icon: ShoppingCart,
      desc: 'Shopping basket and grocery list',
    },
    {
      title: 'Study Tracker',
      count: counts.studies,
      unit: 'subjects',
      href: '/app/study',
      icon: GraduationCap,
      desc: 'Study sessions and academic syllabus',
    },
    {
      title: 'Skills & Roadmaps',
      count: counts.skills,
      unit: 'roadmaps',
      href: '/app/skills',
      icon: Cpu,
      desc: 'Skills to learn and upcoming certifications',
    },
    {
      title: 'Books Library',
      count: counts.books,
      unit: 'books',
      href: '/app/books',
      icon: BookOpen,
      desc: 'Books you are reading, queued, and finished',
    },
    {
      title: 'Budget & Expenses',
      count: counts.transactions,
      unit: 'records',
      href: '/app/budget',
      icon: Wallet,
      desc: 'Income, spending categories, and savings',
    },
    {
      title: 'Wishlist',
      count: counts.wishes,
      unit: 'wishes',
      href: '/app/wishlist',
      icon: Sparkles,
      desc: 'Items and purchases you are saving for',
    },
    {
      title: 'Monthly Goals',
      count: counts.goals,
      unit: 'goals',
      href: '/app/goals',
      icon: Target,
      desc: 'Key milestones to achieve this month',
    },
    {
      title: 'Future Plans',
      count: counts.plans,
      unit: 'plans',
      href: '/app/plans',
      icon: Compass,
      desc: 'Long-term vision and career horizons',
    },
    {
      title: 'Ideas & Notes',
      count: counts.ideas,
      unit: 'notes',
      href: '/app/ideas',
      icon: Lightbulb,
      desc: 'Capture thoughts, drafts, and inspirations',
    },
    {
      title: 'Movies & Watchlist',
      count: counts.movies,
      unit: 'titles',
      href: '/app/movies',
      icon: Film,
      desc: 'Movies, documentaries, and TV shows',
    },
  ];

  const currentDateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="w-full min-h-full p-6 lg:p-8 max-w-7xl mx-auto flex flex-col space-y-6">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-800/70 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Overview
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            {currentDateStr} · Your personal dashboard
          </p>
        </div>

        {/* Focus Timer Dock */}
        <div className="px-3.5 py-2 rounded-xl bg-zinc-900/60 border border-zinc-800/80 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-zinc-400" />
            <div className="font-mono text-lg font-semibold tracking-tight text-zinc-100">
              {formatTimer(timerSeconds)}
            </div>
            <span className="text-[11px] text-zinc-400">
              ({pomodorosDone} done)
            </span>
          </div>

          <div className="flex items-center gap-1.5 border-l border-zinc-800 pl-3">
            <button
              onClick={() => setTimerRunning(!timerRunning)}
              className="px-2.5 py-1 rounded-md bg-zinc-100 text-zinc-950 font-medium text-xs hover:bg-white transition flex items-center gap-1"
            >
              {timerRunning ? (
                <>
                  <Pause className="w-3 h-3 fill-current" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  <span>Focus</span>
                </>
              )}
            </button>

            <button
              onClick={() => setTimerPreset(25)}
              className="p-1 rounded-md text-zinc-400 hover:text-zinc-200 transition"
              title="Reset 25m"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Activity Charts */}
      <div className="space-y-3">
        <h2 className="text-xs font-medium text-zinc-400">
          Activity & Consistency
        </h2>
        <TelemetryCharts />
      </div>

      {/* Workspace Modules Grid */}
      <div className="space-y-3 pt-2">
        <h2 className="text-xs font-medium text-zinc-400">
          Workspace Modules
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {MODULE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.title}
                href={card.href}
                className="p-4 rounded-xl bg-zinc-900/30 border border-zinc-800/70 hover:border-zinc-700/80 hover:bg-zinc-900/60 transition group flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="w-8 h-8 rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center text-zinc-300 group-hover:text-zinc-100 transition">
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <span className="text-xs font-mono text-zinc-400 font-medium bg-zinc-800/60 px-2 py-0.5 rounded-full">
                    {card.count} {card.unit}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-zinc-100 group-hover:text-white transition flex items-center gap-1.5">
                    <span>{card.title}</span>
                    <ArrowRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition" />
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1 line-clamp-1">
                    {card.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
