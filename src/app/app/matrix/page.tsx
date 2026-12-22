'use client';

import React, { useState, useEffect } from 'react';
import {
  Activity,
  Cpu,
  Flame,
  Radio,
  Zap,
  CheckCircle,
  Clock,
  Target,
  Maximize2,
  Eye,
  RefreshCw,
} from 'lucide-react';
import { PageCover } from '@/components/notion/PageCover';
import { NotionBlockEditor } from '@/components/notion/NotionBlockEditor';
import { useCurrency } from '@/context/CurrencyContext';

export default function TelemetryMatrixPage() {
  const { formatCurrency } = useCurrency();
  const [loading, setLoading] = useState<boolean>(true);

  // Module Counts & Stats
  const [stats, setStats] = useState({
    todosCount: 0,
    habitsCount: 0,
    gymCount: 0,
    mealsCount: 0,
    groceriesCount: 0,
    studiesCount: 0,
    skillsCount: 0,
    booksCount: 0,
    moviesCount: 0,
    financeCount: 0,
    wishlistCount: 0,
    goalsCount: 0,
    futureCount: 0,
    ideasCount: 0,
    achievementsCount: 0,
    totalExpenses: 0,
    totalIncome: 0,
    totalXp: 0,
  });

  const safeFetch = (url: string) =>
    fetch(url)
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => []);

  const readLocalArrLen = (key: string): number => {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  };

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [
        todos,
        habits,
        gym,
        meals,
        groceries,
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
      ] = await Promise.all([
        safeFetch('/api/modules/todos'),
        safeFetch('/api/modules/habits'),
        safeFetch('/api/modules/gym'),
        safeFetch('/api/modules/meals'),
        safeFetch('/api/modules/groceries'),
        safeFetch('/api/modules/studies'),
        safeFetch('/api/modules/skills'),
        safeFetch('/api/modules/books'),
        safeFetch('/api/modules/movies'),
        safeFetch('/api/modules/finance'),
        safeFetch('/api/modules/wishlist'),
        safeFetch('/api/modules/goals'),
        safeFetch('/api/modules/future'),
        safeFetch('/api/modules/ideas'),
        safeFetch('/api/modules/achievements'),
      ]);

      let exp = 0;
      let inc = 0;
      if (Array.isArray(finance)) {
        finance.forEach((t) => {
          const kind = String(t?.type || '').toLowerCase();
          if (kind === 'expense') exp += Number(t.amount) || 0;
          else if (kind === 'income') inc += Number(t.amount) || 0;
        });
      }

      let xp = 0;
      if (Array.isArray(achievements)) {
        xp = achievements.reduce((a, b) => a + (Number(b.xp) || 500), 0);
      }

      const apiStudies = Array.isArray(studies) ? studies.length : 0;
      const localStudies = readLocalArrLen('cadence_study_subjects');
      const apiHabits = Array.isArray(habits) ? habits.length : 0;
      const localHabits = readLocalArrLen('cadence_habits_list');
      const apiGym = Array.isArray(gym) ? gym.length : 0;
      const localGym = readLocalArrLen('cadence_gym_exercises');

      setStats({
        todosCount: Array.isArray(todos) ? todos.length : 0,
        habitsCount: Math.max(apiHabits, localHabits),
        gymCount: Math.max(apiGym, localGym),
        mealsCount: Array.isArray(meals) ? meals.length : 0,
        groceriesCount: Array.isArray(groceries) ? groceries.length : 0,
        studiesCount: Math.max(apiStudies, localStudies),
        skillsCount: Array.isArray(skills) ? skills.length : 0,
        booksCount: Array.isArray(books) ? books.length : 0,
        moviesCount: Array.isArray(movies) ? movies.length : 0,
        financeCount: Array.isArray(finance) ? finance.length : 0,
        wishlistCount: Array.isArray(wishlist) ? wishlist.length : 0,
        goalsCount: Array.isArray(goals) ? goals.length : 0,
        futureCount: Array.isArray(future) ? future.length : 0,
        ideasCount: Array.isArray(ideas) ? ideas.length : 0,
        achievementsCount: Array.isArray(achievements) ? achievements.length : 0,
        totalExpenses: exp,
        totalIncome: inc,
        totalXp: xp,
      });
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // 12 Bento Cards Configuration
  const cards = [
    {
      id: '01',
      title: 'FOCUS STATUS',
      subtitle: 'POMODORO & COGNITIVE ALIGNMENT',
      metric: 'STANDBY',
      submetric: '528Hz SINE CHIME READY',
      type: 'gauge',
      progress: 68,
      accent: '#ff4522',
    },
    {
      id: '02',
      title: 'STUDIES & EXAMS',
      subtitle: 'ACTIVE CURRICULA & SUBJECTS',
      metric: `${stats.studiesCount} TRACKS`,
      submetric: '0.0h LOGGED THIS CYCLE',
      type: 'dots',
      progress: stats.studiesCount > 0 ? 45 : 0,
      accent: '#ffffff',
    },
    {
      id: '03',
      title: 'WEEKLY TO-DO',
      subtitle: 'EXECUTION BURNDOWN',
      metric: `${stats.todosCount} ITEMS`,
      submetric: stats.todosCount > 0 ? 'TRACKING LIVE' : 'EMPTY MATRIX READY',
      type: 'waveform',
      progress: stats.todosCount > 0 ? 80 : 0,
      accent: '#ffffff',
    },
    {
      id: '04',
      title: 'GYM PROGRAM',
      subtitle: '30-DAY SPLIT DISCIPLINE',
      metric: `${stats.gymCount} EXERCISES`,
      submetric: 'LAST 30 DAYS 3x10 CAPSULES',
      type: 'matrix',
      progress: stats.gymCount > 0 ? 60 : 0,
      accent: '#3b82f6',
    },
    {
      id: '05',
      title: 'MEAL PLANNER',
      subtitle: 'MACRONUTRIENT ALLOCATION',
      metric: `${stats.mealsCount} MEALS`,
      submetric: 'AUTO-DISPATCH TO PANTRY',
      type: 'gauge',
      progress: stats.mealsCount > 0 ? 50 : 0,
      accent: '#ffffff',
    },
    {
      id: '06',
      title: 'MONEY ORGANIZER',
      subtitle: 'NET CASHFLOW TELEMETRY',
      metric: `${formatCurrency(stats.totalIncome - stats.totalExpenses)} NET`,
      submetric: `${formatCurrency(stats.totalExpenses)} EXP • ${formatCurrency(stats.totalIncome)} INC`,
      type: 'ecg',
      progress: stats.financeCount > 0 ? 75 : 0,
      accent: '#ff4522',
    },
    {
      id: '07',
      title: 'GROCERY SUPPLY',
      subtitle: 'PANTRY & INGREDIENT INVENTORY',
      metric: `${stats.groceriesCount} IN BASKET`,
      submetric: 'ONE-CLICK EXPENSE CHECKOUT',
      type: 'dots',
      progress: stats.groceriesCount > 0 ? 30 : 0,
      accent: '#ffffff',
    },
    {
      id: '08',
      title: 'CERTIFICATIONS',
      subtitle: 'SKILLS & SPECIALIZATIONS',
      metric: `${stats.skillsCount} ROADMAPS`,
      submetric: 'INCREMENTAL READINESS',
      type: 'gauge',
      progress: stats.skillsCount > 0 ? 70 : 0,
      accent: '#ffffff',
    },
    {
      id: '09',
      title: 'MONTHLY GOALS',
      subtitle: 'HIGH-LEVERAGE TARGETS',
      metric: `${stats.goalsCount} TARGETS`,
      submetric: '100% USER DRIVEN',
      type: 'waveform',
      progress: stats.goalsCount > 0 ? 40 : 0,
      accent: '#ff4522',
    },
    {
      id: '10',
      title: 'BOOKS & CINEMA',
      subtitle: 'LITERATURE & FILM ARCHIVE',
      metric: `${stats.booksCount + stats.moviesCount} TITLES`,
      submetric: 'CURATED APPRECIATION',
      type: 'dots',
      progress: stats.booksCount + stats.moviesCount > 0 ? 65 : 0,
      accent: '#ffffff',
    },
    {
      id: '11',
      title: 'IDEAS & FUTURE',
      subtitle: 'LONG-HORIZON ROADMAP & VAULT',
      metric: `${stats.futureCount + stats.ideasCount} CONCEPTS`,
      submetric: 'BRAINSTORM CAPTURE',
      type: 'matrix',
      progress: stats.futureCount + stats.ideasCount > 0 ? 55 : 0,
      accent: '#ffffff',
    },
    {
      id: '12',
      title: 'TROPHY VAULT',
      subtitle: 'DISCIPLINE XP & MILESTONES',
      metric: `${stats.totalXp} XP`,
      submetric: `${stats.achievementsCount} WINS LOGGED`,
      type: 'gauge',
      progress: Math.min(100, Math.round((stats.totalXp / 5000) * 100)),
      accent: '#ff4522',
    },
  ];

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-10 max-w-7xl mx-auto w-full flex flex-col gap-6 font-mono text-white">
      {/* Notion Cover Header */}
      <PageCover
        pageId="matrix"
        title="Overview"
        subtitle="Activity across all your modules."
        coverGradient="from-[#1c2230] via-[#141924] to-[#121216]"
      />

      {/* Matrix Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-black border border-white/20 flex items-center justify-center text-[#ff4522]">
            <Radio className="w-4 h-4 animate-pulse" strokeWidth={2} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-widest uppercase font-dot text-white">
                TELEMETRY BENTO // 12-MODULE MATRIX
              </h1>
              <span className="w-2 h-2 rounded-full bg-[#ff4522] animate-ping" />
            </div>
            <p className="text-[11px] text-zinc-500 font-mono">
              Live telemetry state for all 15 relational tables via SQLite.
            </p>
          </div>
        </div>

        <button
          onClick={fetchStats}
          className="px-3.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-zinc-300 hover:text-white flex items-center gap-2 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Sync State</span>
        </button>
      </div>

      {/* 12 Bento Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.id}
            className="group relative rounded-2xl bg-[#0c0c10] border border-white/10 p-5 flex flex-col justify-between hover:border-white/25 transition-all duration-200 overflow-hidden min-h-[220px]"
          >
            {/* Top Bar */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] text-zinc-500 font-dot tracking-wider block">
                  [{card.id}] // {card.title}
                </span>
                <span className="text-[9px] text-zinc-600 block mt-0.5 truncate max-w-[180px]">
                  {card.subtitle}
                </span>
              </div>
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: card.accent,
                  boxShadow: `0 0 8px ${card.accent}80`,
                }}
              />
            </div>

            {/* Visual Telemetry Widget */}
            <div className="my-4 flex items-center justify-between">
              <div>
                <div className="text-xl font-bold font-mono tracking-tight text-white">
                  {card.metric}
                </div>
                <div className="text-[10px] font-mono text-zinc-400 mt-0.5">
                  {card.submetric}
                </div>
              </div>

              {/* Dotted Circular Gauge */}
              {card.type === 'gauge' && (
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <svg className="w-12 h-12 transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-zinc-800"
                      strokeWidth="3"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      stroke={card.accent}
                      strokeDasharray={`${card.progress}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-[9px] font-mono font-bold text-zinc-300">
                    {card.progress}%
                  </span>
                </div>
              )}

              {/* Dotted ECG / Waveform */}
              {card.type === 'ecg' && (
                <div className="w-16 h-8 flex items-center">
                  <svg viewBox="0 0 100 40" className="w-full h-full" fill="none">
                    <path
                      d="M0 20 L25 20 L35 5 L45 35 L55 15 L65 25 L75 20 L100 20"
                      stroke="#ff4522"
                      strokeWidth="2"
                      strokeDasharray="2 2"
                    />
                  </svg>
                </div>
              )}

              {/* 3x3 Dot Matrix */}
              {(card.type === 'dots' || card.type === 'matrix') && (
                <div className="grid grid-cols-3 gap-1">
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1.5 h-1.5 rounded-full ${
                        i < 5 ? 'bg-white' : 'bg-zinc-800'
                      }`}
                    />
                  ))}
                </div>
              )}

              {/* Smooth mini wave */}
              {card.type === 'waveform' && (
                <div className="w-16 h-8 flex items-center">
                  <svg viewBox="0 0 100 40" className="w-full h-full" fill="none">
                    <path
                      d="M0 20 Q 25 5, 50 20 T 100 20"
                      stroke="#ffffff"
                      strokeWidth="2"
                      strokeDasharray="3 3"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Bottom Progress Track */}
            <div className="w-full pt-2 border-t border-white/5 flex items-center justify-between text-[9px] font-mono text-zinc-500">
              <span>ACTIVE STATUS</span>
              <span className="text-zinc-400 font-semibold">{card.progress}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Notion Block Customizer Section */}
      <NotionBlockEditor pageId="matrix" />
    </div>
  );
}

