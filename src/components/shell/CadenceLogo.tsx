import React from 'react';

interface CadenceLogoProps {
  className?: string;
  size?: number | string;
  inverted?: boolean;
}

export const CadenceLogo: React.FC<CadenceLogoProps> = ({
  className = 'w-6 h-6',
  size,
  inverted = false,
}) => {
  const strokeColor = inverted ? '#070709' : '#ffffff';
  const gridColor = inverted ? 'rgba(0, 0, 0, 0.16)' : 'rgba(255, 255, 255, 0.16)';

  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      style={size ? { width: size, height: size } : undefined}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* 0 / 45 / 90 degree architectural hair-thin construction lines */}
      <line x1="100" y1="0" x2="100" y2="200" stroke={gridColor} strokeWidth="1" />
      <line x1="0" y1="100" x2="200" y2="100" stroke={gridColor} strokeWidth="1" />
      <line x1="0" y1="0" x2="200" y2="200" stroke={gridColor} strokeWidth="1" />
      <line x1="0" y1="200" x2="200" y2="0" stroke={gridColor} strokeWidth="1" />

      {/* 4 Cardinal Rays (N, S, W, E) */}
      <line x1="100" y1="34" x2="100" y2="82" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />
      <line x1="100" y1="118" x2="100" y2="166" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />
      <line x1="34" y1="100" x2="82" y2="100" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />
      <line x1="118" y1="100" x2="166" y2="100" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />

      {/* 3 Shorter Diagonal Rays (NW, SW, SE) */}
      <line x1="62" y1="62" x2="86" y2="86" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />
      <line x1="62" y1="138" x2="86" y2="114" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />
      <line x1="138" y1="138" x2="114" y2="114" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />

      {/* Top-Right (NE) Diagonal Ray Extending Directly into Center Point like a Watch Hand */}
      <line x1="138" y1="62" x2="98" y2="102" stroke={strokeColor} strokeWidth="6.5" strokeLinecap="round" />
    </svg>
  );
};

