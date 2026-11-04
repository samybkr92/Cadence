import React from 'react';

interface CadenceLogoProps {
  className?: string;
  size?: number | string;
  inverted?: boolean;
  /** Draw the hand in the brand gradient (default) or in plain ink. */
  mono?: boolean;
}

const r2 = (n: number) => Math.round(n * 100) / 100;
const TICKS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6;
  const major = i % 3 === 0;
  const r1 = major ? 58 : 70;
  return { major, x1: r2(100 + Math.sin(a) * r1), y1: r2(100 - Math.cos(a) * r1), x2: r2(100 + Math.sin(a) * 88), y2: r2(100 - Math.cos(a) * 88) };
});

/** Cadence mark: twelve rhythm ticks around a dial, with one hand moving forward. */
export const CadenceLogo: React.FC<CadenceLogoProps> = ({ className = 'w-6 h-6', size, inverted = false, mono = false }) => {
  const ink = inverted ? '#070709' : '#ffffff';
  const id = mono ? 'm' : 'g';
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
    >
      <defs>
        <linearGradient id={`cad-h-${id}`} x1="100" y1="100" x2="150" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#60a5fa" />
          <stop offset="1" stopColor="#c084fc" />
        </linearGradient>
      </defs>
      {TICKS.map((t, i) => (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={ink} strokeOpacity={t.major ? 1 : 0.55} strokeWidth={t.major ? 13 : 9} strokeLinecap="round" />
      ))}
      <line x1="100" y1="100" x2="136" y2="64" stroke={mono ? ink : `url(#cad-h-${id})`} strokeWidth="14" strokeLinecap="round" />
      <circle cx="100" cy="100" r="12" fill={ink} />
    </svg>
  );
};
