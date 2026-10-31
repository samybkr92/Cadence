export interface Wallpaper {
  id: number;
  group: 'clouds' | 'motifs' | 'grids' | 'solids';
  type: string;
  name: string;
  skyTop?: string;
  skyBot?: string;
  cloudLight?: string;
  cloudMid?: string;
  cloudShadow?: string;
  color?: string;
}

export const BAYER_4X4 = [
  [0 / 16, 8 / 16, 2 / 16, 10 / 16],
  [12 / 16, 4 / 16, 14 / 16, 6 / 16],
  [3 / 16, 11 / 16, 1 / 16, 9 / 16],
  [15 / 16, 7 / 16, 13 / 16, 5 / 16],
];

export function smoothCloudField(nx: number, ny: number, seed: number): number {
  let val = 0;
  let amp = 0.55;
  let freq = 3.2;
  for (let o = 0; o < 4; o++) {
    val += (Math.sin(nx * freq + seed + Math.cos(ny * freq * 0.8)) * 0.5 + 0.5) * amp;
    freq *= 2.1;
    amp *= 0.5;
  }
  const horizonBoost = Math.max(0, (ny - 0.18) * 1.15);
  return val * 0.65 + horizonBoost * 0.55;
}

export const WALLPAPERS: Wallpaper[] = [
  // 1-14: Dithered Pixel Clouds
  { id: 1, group: 'clouds', type: 'clouds', name: 'Golden Hour Clouds', skyTop: '#5b7285', skyBot: '#8fa3ad', cloudLight: '#f6e4ba', cloudMid: '#d5bd94', cloudShadow: '#7b8c96' },
  { id: 2, group: 'clouds', type: 'clouds', name: 'Classic Cream Cumulus', skyTop: '#3e5467', skyBot: '#738b99', cloudLight: '#fff3d6', cloudMid: '#dec8a4', cloudShadow: '#637885' },
  { id: 3, group: 'clouds', type: 'clouds', name: 'Rose Quartz Dusk', skyTop: '#4a354f', skyBot: '#8b5e73', cloudLight: '#ffd6e0', cloudMid: '#e09f9e', cloudShadow: '#6d4961' },
  { id: 4, group: 'clouds', type: 'clouds', name: 'Matcha Horizon Sky', skyTop: '#2c4c43', skyBot: '#5e8576', cloudLight: '#e9f7ca', cloudMid: '#b5d6a7', cloudShadow: '#45695e' },
  { id: 5, group: 'clouds', type: 'clouds', name: 'Midnight Moon Cloud', skyTop: '#0f172a', skyBot: '#1e293b', cloudLight: '#94a3b8', cloudMid: '#475569', cloudShadow: '#1e293b' },
  { id: 6, group: 'clouds', type: 'clouds', name: 'Peach Sunrise Drift', skyTop: '#5c3c47', skyBot: '#b56576', cloudLight: '#ffcdb2', cloudMid: '#ffb4a2', cloudShadow: '#6d597a' },
  { id: 7, group: 'clouds', type: 'clouds', name: 'Nordic Slate Mist', skyTop: '#2b3137', skyBot: '#4f5861', cloudLight: '#d8dee4', cloudMid: '#9aa4ec', cloudShadow: '#3e464f' },
  { id: 8, group: 'clouds', type: 'clouds', name: 'Kyoto Violet Twilight', skyTop: '#241b35', skyBot: '#523b70', cloudLight: '#f3c4fb', cloudMid: '#b892ff', cloudShadow: '#3c2a56' },
  { id: 9, group: 'clouds', type: 'clouds', name: 'Amber Desert Sky', skyTop: '#5f371f', skyBot: '#9c6644', cloudLight: '#ffedd8', cloudMid: '#e6b89c', cloudShadow: '#7f4f24' },
  { id: 10, group: 'clouds', type: 'clouds', name: 'Ocean Breeze Cumulus', skyTop: '#1d4e89', skyBot: '#00b4d8', cloudLight: '#caf0f8', cloudMid: '#90e0ef', cloudShadow: '#0077b6' },
  { id: 11, group: 'clouds', type: 'clouds', name: 'Crimson Afterglow', skyTop: '#370617', skyBot: '#9d0208', cloudLight: '#ffba08', cloudMid: '#f48c06', cloudShadow: '#6a040f' },
  { id: 12, group: 'clouds', type: 'clouds', name: 'Lavender Dream Cloud', skyTop: '#3b3355', skyBot: '#5d5d81', cloudLight: '#fefcfd', cloudMid: '#bfcde0', cloudShadow: '#494368' },
  { id: 13, group: 'clouds', type: 'clouds', name: 'Monochrome Silver Sky', skyTop: '#18181b', skyBot: '#3f3f46', cloudLight: '#f4f4f5', cloudMid: '#a1a1aa', cloudShadow: '#27272a' },
  { id: 14, group: 'clouds', type: 'clouds', name: 'Pistachio Mint Cloud', skyTop: '#1b4332', skyBot: '#40916c', cloudLight: '#d8f3dc', cloudMid: '#95d5b2', cloudShadow: '#2d6a4f' },

  // 15-26: Pixel Landscapes & Motifs
  { id: 15, group: 'motifs', type: 'mountains', name: 'Alpine Pixel Peaks', skyTop: '#1e293b', skyBot: '#64748b', cloudLight: '#f8fafc', cloudMid: '#475569', cloudShadow: '#0f172a' },
  { id: 16, group: 'motifs', type: 'mountains', name: 'Fuji Sunset Ridge', skyTop: '#3c1642', skyBot: '#f07167', cloudLight: '#fed9b7', cloudMid: '#6d597a', cloudShadow: '#1d1128' },
  { id: 17, group: 'motifs', type: 'mountains', name: 'Emerald Pine Valley', skyTop: '#081c15', skyBot: '#2d6a4f', cloudLight: '#b7e4c7', cloudMid: '#1b4332', cloudShadow: '#05100c' },
  { id: 18, group: 'motifs', type: 'waves', name: 'Kanagawa Pixel Sea', skyTop: '#1d3557', skyBot: '#457b9d', cloudLight: '#f1faee', cloudMid: '#a8dadc', cloudShadow: '#0f1e36' },
  { id: 19, group: 'motifs', type: 'waves', name: 'Bioluminescent Tide', skyTop: '#03045e', skyBot: '#0077b6', cloudLight: '#90e0ef', cloudMid: '#00b4d8', cloudShadow: '#02023a' },
  { id: 20, group: 'motifs', type: 'waves', name: 'Coral Reef Ripples', skyTop: '#5f0f40', skyBot: '#9a031e', cloudLight: '#fb8b24', cloudMid: '#e36414', cloudShadow: '#380428' },
  { id: 21, group: 'motifs', type: 'dunes', name: 'Sahara Pixel Dunes', skyTop: '#432818', skyBot: '#99582a', cloudLight: '#ffe6a7', cloudMid: '#bb9457', cloudShadow: '#6f1d1b' },
  { id: 22, group: 'motifs', type: 'dunes', name: 'White Sands Moonrise', skyTop: '#1b263b', skyBot: '#415a77', cloudLight: '#e0e1dd', cloudMid: '#778da9', cloudShadow: '#0d1b2a' },
  { id: 23, group: 'motifs', type: 'aurora', name: 'Borealis Pixel Curtain', skyTop: '#050814', skyBot: '#0f292f', cloudLight: '#14b8a6', cloudMid: '#6366f1', cloudShadow: '#10b981' },
  { id: 24, group: 'motifs', type: 'aurora', name: 'Solar Flare Ribbon', skyTop: '#140508', skyBot: '#2f0f18', cloudLight: '#f43f5e', cloudMid: '#f59e0b', cloudShadow: '#881337' },
  { id: 25, group: 'motifs', type: 'sunset', name: 'Cyber Retro Sun', skyTop: '#10002b', skyBot: '#5a189a', cloudLight: '#ff9e00', cloudMid: '#ff007f', cloudShadow: '#240046' },
  { id: 26, group: 'motifs', type: 'sunset', name: 'California Gold Sun', skyTop: '#2b2d42', skyBot: '#8d99ae', cloudLight: '#ef233c', cloudMid: '#edf2f4', cloudShadow: '#1a1b28' },

  // 27-36: Technical Grids
  { id: 27, group: 'grids', type: 'dotmatrix', name: 'Nothing-OS Ember Dots', skyTop: '#0d0d10', skyBot: '#18181c', cloudLight: '#ff4522', cloudMid: '#52525b', cloudShadow: '#27272a' },
  { id: 28, group: 'grids', type: 'dotmatrix', name: 'Monochrome Silver Dots', skyTop: '#09090b', skyBot: '#141417', cloudLight: '#ffffff', cloudMid: '#52525b', cloudShadow: '#27272a' },
  { id: 29, group: 'grids', type: 'dotmatrix', name: 'Emerald Radar Matrix', skyTop: '#04120e', skyBot: '#09221b', cloudLight: '#10b981', cloudMid: '#065f46', cloudShadow: '#064e3b' },
  { id: 30, group: 'grids', type: 'blueprint', name: 'Architect Blueprint', skyTop: '#0f2042', skyBot: '#173166', cloudLight: '#60a5fa', cloudMid: '#2563eb', cloudShadow: '#1e3a8a' },
  { id: 31, group: 'grids', type: 'blueprint', name: 'Graphite CAD Grid', skyTop: '#141416', skyBot: '#1c1c20', cloudLight: '#71717a', cloudMid: '#3f3f46', cloudShadow: '#27272a' },
  { id: 32, group: 'grids', type: 'halftone', name: 'Warm Paper Halftone', skyTop: '#d6cfc2', skyBot: '#bfb6a6', cloudLight: '#292524', cloudMid: '#78716c', cloudShadow: '#a8a29e' },
  { id: 33, group: 'grids', type: 'halftone', name: 'Crimson Zine Halftone', skyTop: '#1f1014', skyBot: '#33151d', cloudLight: '#fb7185', cloudMid: '#9f1239', cloudShadow: '#4c0519' },
  { id: 34, group: 'grids', type: 'topo', name: 'Topographic Elevation', skyTop: '#121614', skyBot: '#1b241f', cloudLight: '#a7f3d0', cloudMid: '#34d399', cloudShadow: '#065f46' },
  { id: 35, group: 'grids', type: 'checker', name: 'Micro Dither Weave', skyTop: '#18181b', skyBot: '#27272a', cloudLight: '#52525b', cloudMid: '#3f3f46', cloudShadow: '#09090b' },
  { id: 36, group: 'grids', type: 'checker', name: 'Warm Bronze Weave', skyTop: '#241c15', skyBot: '#382b20', cloudLight: '#d97706', cloudMid: '#78350f', cloudShadow: '#1c1510' },

  // 37-50: Basic Solid Matte Colors
  { id: 37, group: 'solids', type: 'solid', name: 'Pure Pitch Black', color: '#070709' },
  { id: 38, group: 'solids', type: 'solid', name: 'Notion Matte Dark', color: '#191919' },
  { id: 39, group: 'solids', type: 'solid', name: 'Graphite Slate', color: '#27272a' },
  { id: 40, group: 'solids', type: 'solid', name: 'Warm Espresso', color: '#231b18' },
  { id: 41, group: 'solids', type: 'solid', name: 'Deep Pine Forest', color: '#11221c' },
  { id: 42, group: 'solids', type: 'solid', name: 'Midnight Oxford', color: '#0f172a' },
  { id: 43, group: 'solids', type: 'solid', name: 'Burgundy Bordeaux', color: '#281117' },
  { id: 44, group: 'solids', type: 'solid', name: 'Plum Aubergine', color: '#21152b' },
  { id: 45, group: 'solids', type: 'solid', name: 'Warm Sand Linen', color: '#d8cfc2' },
  { id: 46, group: 'solids', type: 'solid', name: 'Matcha Sage Tint', color: '#cad8cc' },
  { id: 47, group: 'solids', type: 'solid', name: 'Dusty Rose Blush', color: '#dfc8c8' },
  { id: 48, group: 'solids', type: 'solid', name: 'Powder Sky Blue', color: '#c6d6e3' },
  { id: 49, group: 'solids', type: 'solid', name: 'Lavender Mist', color: '#d3cce3' },
  { id: 50, group: 'solids', type: 'solid', name: 'Crisp Studio White', color: '#ececeb' },
];

export function renderWallpaperToCanvas(
  canvas: HTMLCanvasElement,
  wp: Wallpaper,
  pixelScale = 6
) {
  if (!canvas || !wp) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  if (wp.type === 'solid' && wp.color) {
    ctx.fillStyle = wp.color;
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const cols = Math.ceil(w / pixelScale);
  const rows = Math.ceil(h / pixelScale);
  const seed = wp.id * 1.73;

  for (let r = 0; r < rows; r++) {
    const ny = r / rows;
    for (let c = 0; c < cols; c++) {
      const nx = c / cols;
      const bayer = BAYER_4X4[r % 4][c % 4];

      let color = wp.skyTop || '#070709';

      if (wp.type === 'clouds') {
        const skyGrad = ny + (bayer - 0.5) * 0.18;
        color = skyGrad > 0.52 ? (wp.skyBot || color) : (wp.skyTop || color);

        const density = smoothCloudField(nx * 1.6, ny * 1.3, seed);
        if (density + bayer * 0.28 > 0.78) {
          const lightFactor = smoothCloudField(nx * 1.6, (ny - 0.06) * 1.3, seed) - density;
          if (lightFactor + bayer * 0.22 < -0.02) {
            color = wp.cloudLight || color;
          } else if (density + bayer * 0.2 > 0.92) {
            color = wp.cloudMid || color;
          } else {
            color = wp.cloudShadow || color;
          }
        }
      } else if (wp.type === 'mountains') {
        color = ny + (bayer - 0.5) * 0.15 > 0.45 ? (wp.skyBot || color) : (wp.skyTop || color);
        const ridge1 = 0.42 + Math.sin(nx * 5 + seed) * 0.12 + Math.cos(nx * 13) * 0.05;
        const ridge2 = 0.62 + Math.cos(nx * 4 + seed) * 0.1 + Math.sin(nx * 11) * 0.04;
        if (ny + bayer * 0.06 > ridge2) color = wp.cloudShadow || color;
        else if (ny + bayer * 0.06 > ridge1) color = wp.cloudMid || color;
        else if (Math.abs(ny - ridge1) < 0.03 && bayer > 0.4) color = wp.cloudLight || color;
      } else if (wp.type === 'waves') {
        const wave = Math.sin(nx * 14 + ny * 8 + seed) * 0.5 + 0.5;
        if (wave + bayer * 0.35 > 0.92) color = wp.cloudLight || color;
        else if (wave + bayer * 0.3 > 0.68) color = wp.cloudMid || color;
        else if (ny > 0.5) color = wp.skyBot || color;
        else color = wp.skyTop || color;
      } else if (wp.type === 'dunes') {
        const dune = 0.48 + Math.sin(nx * 4.5 + seed) * 0.14;
        if (ny > dune) {
          color = (nx * 10 + bayer) % 1 > 0.45 ? (wp.cloudLight || color) : (wp.cloudMid || color);
        } else {
          color = ny + bayer * 0.2 > 0.3 ? (wp.skyBot || color) : (wp.skyTop || color);
        }
      } else if (wp.type === 'aurora') {
        color = wp.skyTop || color;
        const ribbon = Math.sin(nx * 6 + seed) * 0.18 + 0.45;
        const dist = Math.abs(ny - ribbon);
        if (dist + bayer * 0.15 < 0.16) color = wp.cloudLight || color;
        else if (dist + bayer * 0.18 < 0.28) color = wp.cloudMid || color;
      } else if (wp.type === 'sunset') {
        const cx = nx - 0.5;
        const cy = (ny - 0.48) * (h / w);
        const dist = Math.hypot(cx, cy);
        if (dist < 0.22 && (r % 3 !== 0 || ny < 0.45)) {
          color = ny + bayer * 0.15 < 0.48 ? (wp.cloudLight || color) : (wp.cloudMid || color);
        } else if (ny > 0.62) {
          color = r % 3 === 0 || c % 4 === 0 ? (wp.cloudMid || color) : (wp.cloudShadow || color);
        } else {
          color = ny + bayer * 0.2 > 0.35 ? (wp.skyBot || color) : (wp.skyTop || color);
        }
      } else if (wp.type === 'dotmatrix') {
        color = wp.skyTop || color;
        if (r % 2 === 0 && c % 2 === 0) {
          const pulse = Math.sin(nx * 8 + ny * 6 + seed);
          color = pulse > 0.75 ? (wp.cloudLight || color) : (wp.cloudMid || color);
        }
      } else if (wp.type === 'blueprint') {
        color = r % 6 === 0 || c % 6 === 0 ? (wp.cloudMid || color) : (wp.skyTop || color);
        if (r % 24 === 0 && c % 24 === 0) color = wp.cloudLight || color;
      } else if (wp.type === 'halftone' || wp.type === 'topo' || wp.type === 'checker') {
        const v = Math.sin(nx * 10 + seed) * Math.cos(ny * 10 + seed) * 0.5 + 0.5;
        color =
          v + bayer * 0.4 > 0.75
            ? (wp.cloudLight || color)
            : v + bayer * 0.3 > 0.45
            ? (wp.cloudMid || color)
            : (wp.skyTop || color);
      }

      ctx.fillStyle = color;
      ctx.fillRect(c * pixelScale, r * pixelScale, pixelScale, pixelScale);
    }
  }
}

