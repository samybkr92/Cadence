'use client';

import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { useTheme } from '@/context/ThemeContext';
import { TrendingUp, Activity, BarChart2 } from 'lucide-react';

interface TelemetryChartsProps {
  activityData?: Array<{ name: string; value: number }>;
  categoryData?: Array<{ category: string; amount: number }>;
  weeklyData?: Array<{ day: string; tasks: number; habits: number }>;
}

const DEFAULT_WEEKLY_ACTIVITY = [
  { day: 'Mon', tasks: 0, habits: 0 },
  { day: 'Tue', tasks: 0, habits: 0 },
  { day: 'Wed', tasks: 0, habits: 0 },
  { day: 'Thu', tasks: 0, habits: 0 },
  { day: 'Fri', tasks: 0, habits: 0 },
  { day: 'Sat', tasks: 0, habits: 0 },
  { day: 'Sun', tasks: 0, habits: 0 },
];

export const TelemetryCharts: React.FC<TelemetryChartsProps> = ({
  weeklyData = DEFAULT_WEEKLY_ACTIVITY,
  categoryData,
}) => {
  const { theme } = useTheme();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
      {/* 1. Velocity & Consistency Chart */}
      <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
              <Activity className="w-4 h-4 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Execution Velocity</h3>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Completed Ops & Habits (Last 7 Days)
              </p>
            </div>
          </div>
          <span
            className="text-[10px] font-mono px-2 py-0.5 rounded border"
            style={{
              borderColor: theme.glow,
              backgroundColor: theme.badgeBg,
              color: theme.hex,
            }}
          >
            Telemetry Live
          </span>
        </div>

        <div className="w-full h-48 select-none">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="telemetryGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={theme.hex} stopOpacity={0.35} />
                  <stop offset="95%" stopColor={theme.hex} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
              <XAxis
                dataKey="day"
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0c0d12',
                  borderColor: 'rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                }}
              />
              <Area
                type="monotone"
                dataKey="tasks"
                stroke={theme.hex}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#telemetryGrad)"
                name="Tasks Done"
              />
              <Area
                type="monotone"
                dataKey="habits"
                stroke="#71717a"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fillOpacity={0}
                name="Habit Checkins"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Volume & Allocation Bar Chart */}
      <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.08] flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-white" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Daily Operations Balance</h3>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
                Throughput Ratio across modules
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-zinc-400">7-Day Rolling</span>
        </div>

        <div className="w-full h-48 select-none">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklyData}
              margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.05)" />
              <XAxis
                dataKey="day"
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 10, fontFamily: 'monospace' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0c0d12',
                  borderColor: 'rgba(255, 255, 255, 0.12)',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                }}
              />
              <Bar dataKey="tasks" fill={theme.hex} radius={[4, 4, 0, 0]} name="Operations" />
              <Bar dataKey="habits" fill="rgba(255, 255, 255, 0.2)" radius={[4, 4, 0, 0]} name="Habits" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
