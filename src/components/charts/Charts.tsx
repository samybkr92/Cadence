'use client';

import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, Legend } from 'recharts';

export const CHART_COLORS = ['#34d399', '#60a5fa', '#a78bfa', '#fb7185', '#fb923c', '#facc15', '#2dd4bf', '#f472b6'];

const tooltipStyle = {
  background: '#111114',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 12,
  fontSize: 12,
  color: '#fff',
};

export function ChartCard({ title, subtitle, color = '#60a5fa', children }: { title: string; subtitle?: string; color?: string; children: React.ReactNode }) {
  return (
    <section
      className="cad-card p-5 flex flex-col gap-3"
      style={{ background: `linear-gradient(160deg, ${color}1f, ${color}06 60%, rgba(255,255,255,0.015))`, borderColor: `${color}2a` }}
    >
      <div>
        <h3 className="text-[15px] font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

export function GroupedBars({
  data,
  series,
  format = (v: number) => String(v),
  height = 220,
}: {
  data: Record<string, any>[];
  series: { key: string; label: string; color: string }[];
  format?: (v: number) => string;
  height?: number;
}) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barGap={4}>
          <XAxis dataKey="label" tick={{ fill: '#71717a', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#52525b', fontSize: 10 }} axisLine={false} tickLine={false} width={44} tickFormatter={(v) => format(Number(v))} />
          <Tooltip cursor={{ fill: 'rgba(255,255,255,0.04)' }} contentStyle={tooltipStyle} formatter={(v: any, name: any) => [format(Number(v)), name]} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: '#a1a1aa' }} />
          {series.map((s) => (
            <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[6, 6, 2, 2]} maxBarSize={28} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function Donut({
  data,
  format = (v: number) => String(v),
  centerLabel,
  centerValue,
  size = 180,
}: {
  data: { name: string; value: number }[];
  format?: (v: number) => string;
  centerLabel?: string;
  centerValue?: string;
  size?: number;
}) {
  const empty = !data.length || data.every((d) => !d.value);
  const rows = empty ? [{ name: 'None', value: 1 }] : data;
  return (
    <div className="flex flex-col sm:flex-row items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={rows} dataKey="value" innerRadius={size * 0.32} outerRadius={size * 0.48} paddingAngle={empty ? 0 : 3} stroke="none">
              {rows.map((_, i) => (
                <Cell key={i} fill={empty ? 'rgba(255,255,255,0.08)' : CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            {!empty && <Tooltip contentStyle={tooltipStyle} formatter={(v: any, n: any) => [format(Number(v)), n]} />}
          </PieChart>
        </ResponsiveContainer>
        {centerValue && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-lg font-semibold text-white tabular-nums">{centerValue}</span>
            {centerLabel && <span className="text-[11px] text-zinc-500">{centerLabel}</span>}
          </div>
        )}
      </div>
      <ul className="flex-1 w-full space-y-1.5">
        {empty && <li className="text-sm text-zinc-500">No data yet.</li>}
        {!empty &&
          data.map((d, i) => (
            <li key={d.name} className="flex items-center gap-2 text-sm">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} />
              <span className="flex-1 truncate text-zinc-300">{d.name}</span>
              <span className="text-zinc-400 tabular-nums">{format(d.value)}</span>
            </li>
          ))}
      </ul>
    </div>
  );
}

export function ProgressRing({ pct, color, size = 72, stroke = 8, children }: { pct: number; color: string; size?: number; stroke?: number; children?: React.ReactNode }) {
  const r = size / 2 - stroke;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={circ} strokeDashoffset={circ * (1 - Math.max(0, Math.min(1, pct / 100)))} style={{ transition: 'stroke-dashoffset .6s ease' }} />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}
