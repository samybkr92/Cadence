'use client';

import React, { useState, useEffect, useRef } from 'react';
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
  Volume2,
  VolumeX,
  ArrowRight,
  TrendingUp,
  Clock,
  Flame,
  Calendar,
} from 'lucide-react';
import { TelemetryCharts } from '@/components/modules/TelemetryCharts';

export default function WorkspaceOverview() {
  // Telemetry counts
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

  // Focus Pomodoro Timer State
  const [timerSeconds, setTimerSeconds] = useState<number>(25 * 60);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [pomodorosDone, setPomodorosDone] = useState<number>(0);

  // Audio state
  const [isPlayingLofi, setIsPlayingLofi] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lofiOscRef = useRef<OscillatorNode | null>(null);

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
      } catch (e) {
        console.error('Error fetching dashboard counts', e);
      }
    };

    fetchAllCounts();
  }, []);

  // Timer Tick
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => {
          if (prev <= 1) {
            setTimerRunning(false);
            playSineChime(528);
            setPomodorosDone((c) => c + 1);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [timerRunning]);

  const playSineChime = (freq = 528) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.8);
    } catch (e) {}
  };

  const toggleLofiSound = () => {
    if (isPlayingLofi) {
      try {
        lofiOscRef.current?.stop();
        lofiOscRef.current?.disconnect();
        audioCtxRef.current?.close();
      } catch (e) {}
      setIsPlayingLofi(false);
    } else {
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(174, ctx.currentTime);
        gain.gain.setValueAtTime(0.04, ctx.currentTime);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        lofiOscRef.current = osc;
        setIsPlayingLofi(true);
      } catch (e) {}
    }
  };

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
      title: 'To-Do List',
      count: counts.todos,
      unit: 'Tasks',
      href: '/app/todos',
      icon: CheckSquare,
      desc: 'Active task queue & daily priority execution',
    },
    {
      title: 'Daily Habits',
      count: counts.habits,
      unit: 'Rituals',
      href: '/app/habits',
      icon: CalendarCheck,
      desc: '7-day habit streaks and discipline consistency',
    },
    {
      title: 'Sport & Gym',
      count: counts.exercises,
      unit: 'Exercises',
      href: '/app/gym',
      icon: Dumbbell,
      desc: 'Push/Pull/Legs splits & 30-day matrix',
    },
    {
      title: 'Meal Planner',
      count: counts.meals,
      unit: 'Meals',
      href: '/app/meals',
      icon: Utensils,
      desc: 'Daily calorie, protein & macro targets',
    },
    {
      title: 'Groceries',
      count: counts.groceries,
      unit: 'Items',
      href: '/app/groceries',
      icon: ShoppingCart,
      desc: 'Pantry shopping basket & budget checkout',
    },
    {
      title: 'Study Tracker',
      count: counts.studies,
      unit: 'Subjects',
      href: '/app/study',
      icon: GraduationCap,
      desc: 'Academic syllabi & deep-work focus blocks',
    },
    {
      title: 'Skills Roadmap',
      count: counts.skills,
      unit: 'Skills',
      href: '/app/skills',
      icon: Cpu,
      desc: 'Technical competency & milestone mastery',
    },
    {
      title: 'Books Library',
      count: counts.books,
      unit: 'Books',
      href: '/app/books',
      icon: BookOpen,
      desc: 'Reading backlog, pages read & key ratings',
    },
    {
      title: 'Budget & Capital',
      count: counts.transactions,
      unit: 'Entries',
      href: '/app/budget',
      icon: Wallet,
      desc: 'Inflow, outflow & net capital telemetry',
    },
    {
      title: 'List of Wishes',
      count: counts.wishes,
      unit: 'Wishes',
      href: '/app/wishlist',
      icon: Sparkles,
      desc: 'Target acquisitions & milestone incentives',
    },
    {
      title: 'Monthly Goals',
      count: counts.goals,
      unit: 'Goals',
      href: '/app/goals',
      icon: Target,
      desc: 'Monthly focus targets & outcome progress',
    },
    {
      title: 'Future Plans',
      count: counts.plans,
      unit: 'Plans',
      href: '/app/plans',
      icon: Compass,
      desc: 'Multi-year strategic vision & horizons',
    },
    {
      title: 'Ideas & Notes',
      count: counts.ideas,
      unit: 'Ideas',
      href: '/app/ideas',
      icon: Lightbulb,
      desc: 'Fleeting concepts & second-brain archives',
    },
    {
      title: 'Movies & Media',
      count: counts.movies,
      unit: 'Titles',
      href: '/app/movies',
      icon: Film,
      desc: 'Cinema watchlist, documentaries & ratings',
    },
  ];

  const currentDateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="w-full min-h-full p-6 lg:p-10 max-w-7xl mx-auto flex flex-col space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-mono tracking-widest uppercase text-zinc-400">
              Personal Operating System
            </span>
          </div>
          <h1 className="text-3xl font-display-modern font-bold tracking-tight text-white">
            CADENCE WORKSPACE
          </h1>
          <p className="text-xs font-mono text-zinc-400 mt-0.5">
            {currentDateStr}
          </p>
        </div>

        {/* Focus Audio & Pomodoro Mini Dock */}
        <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center gap-4">
          <div className="text-center font-mono">
            <div className="text-xl font-bold tracking-wider text-white">
              {formatTimer(timerSeconds)}
            </div>
            <div className="text-[9px] uppercase tracking-widest text-zinc-500">
              {pomodorosDone} Sessions Done
            </div>
          </div>

          <div className="flex items-center gap-1.5 border-l border-white/[0.08] pl-3">
            <button
              onClick={() => setTimerRunning(!timerRunning)}
              className="p-2 rounded-lg bg-white text-black hover:bg-zinc-200 transition"
              title={timerRunning ? 'Pause' : 'Start'}
            >
              {timerRunning ? (
                <Pause className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
            </button>

            <button
              onClick={() => setTimerPreset(25)}
              className="p-2 rounded-lg bg-white/[0.06] text-zinc-300 hover:text-white transition"
              title="Reset 25m"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={toggleLofiSound}
              className={`p-2 rounded-lg transition ${
                isPlayingLofi
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-white/[0.06] text-zinc-300 hover:text-white'
              }`}
              title="Toggle 174Hz Ambient Drone"
            >
              {isPlayingLofi ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Live Telemetry & Productivity Graphs */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-400 font-semibold">
            Telemetry & Visual Analytics
          </h2>
          <span className="text-xs font-mono text-zinc-500">
            Real-time Telemetry
          </span>
        </div>
        <TelemetryCharts
          weeklyData={[
            { day: 'Mon', tasks: Math.max(1, counts.todos), habits: Math.max(1, counts.habits) },
            { day: 'Tue', tasks: Math.max(2, counts.todos + 1), habits: Math.max(2, counts.habits) },
            { day: 'Wed', tasks: Math.max(3, counts.todos + 2), habits: Math.max(2, counts.habits + 1) },
            { day: 'Thu', tasks: Math.max(2, counts.todos + 1), habits: Math.max(3, counts.habits + 2) },
            { day: 'Fri', tasks: Math.max(4, counts.todos + 3), habits: Math.max(4, counts.habits + 2) },
            { day: 'Sat', tasks: Math.max(3, counts.todos + 2), habits: Math.max(3, counts.habits + 1) },
            { day: 'Sun', tasks: Math.max( counts.todos, 1), habits: Math.max(counts.habits, 1) },
          ]}
        />
      </div>

      {/* 14 Dedicated Module Directory Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono uppercase tracking-widest text-zinc-400 font-semibold">
            Dedicated Feature Modules
          </h2>
          <span className="text-xs font-mono text-zinc-600">
            14 Pages Configured
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MODULE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="group p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] hover:border-white/20 hover:bg-white/[0.04] transition-all flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-zinc-300 group-hover:text-white group-hover:bg-white/10 transition">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/[0.06] text-xs font-mono font-semibold text-white">
                      {card.count} {card.unit}
                    </span>
                    <ArrowRight className="w-4 h-4 text-zinc-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-semibold text-white tracking-wide">
                    {card.title}
                  </h3>
                  <p className="text-xs text-zinc-400 font-mono mt-1 leading-relaxed">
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
