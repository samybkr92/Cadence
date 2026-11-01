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
import { CheckCircle2, BarChart2 } from 'lucide-react';

interface TelemetryChartsProps {
  weeklyData?: Array<{ day: string; tasks: number; habits: number }>;
}

const DEFAULT_WEEKLY_ACTIVITY = [
  { day: 'Mon', tasks: 4, habits: 5 },
  { day: 'Tue', tasks: 7, habits: 6 },
  { day: 'Wed', tasks: 5, habits: 7 },
  { day: 'Thu', tasks: 8, habits: 6 },
  { day: 'Fri', tasks: 6, habits: 8 },
  { day: 'Sat', tasks: 9, habits: 7 },
  { day: 'Sun', tasks: 5, habits: 8 },
];

export const TelemetryCharts: React.FC<TelemetryChartsProps> = ({
  weeklyData = DEFAULT_WEEKLY_ACTIVITY,
}) => {
  const { theme } = useTheme();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
      {/* 1. Productivity Trend */}
      <div className="p-5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-zinc-300" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-200">Weekly Consistency</h3>
              <p className="text-xs text-zinc-400">
                Tasks completed and habits checked over the last 7 days
              </p>
            </div>
          </div>
          <span
            className="text-xs px-2.5 py-0.5 rounded-full font-medium"
            style={{
              backgroundColor: theme.badgeBg,
              color: theme.hex,
            }}
          >
            Past 7 Days
          </span>
        </div>

        <div className="w-full h-44 select-none">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="telemetryGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={theme.hex} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={theme.hex} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" />
              <XAxis
                dataKey="day"
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '8px',
                  color: '#f4f4f5',
                  fontSize: '12px',
                }}
              />
              <Area
                type="monotone"
                dataKey="tasks"
                name="Tasks Done"
                stroke={theme.hex}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#telemetryGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Daily Distribution */}
      <div className="p-5 rounded-xl bg-zinc-900/40 border border-zinc-800/80 flex flex-col space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center">
              <BarChart2 className="w-4 h-4 text-zinc-300" strokeWidth={1.75} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-zinc-200">Daily Activity</h3>
              <p className="text-xs text-zinc-400">
                Habit streak check-ins across the week
              </p>
            </div>
          </div>
          <span className="text-xs text-zinc-400 font-medium">Daily Distribution</span>
        </div>

        <div className="w-full h-44 select-none">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.04)" />
              <XAxis
                dataKey="day"
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                stroke="#52525b"
                tick={{ fill: '#71717a', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#18181b',
                  borderColor: '#27272a',
                  borderRadius: '8px',
                  color: '#f4f4f5',
                  fontSize: '12px',
                }}
              />
              <Bar
                dataKey="habits"
                name="Habits"
                fill={theme.hex}
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
