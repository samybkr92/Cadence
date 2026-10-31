# CADENCE — Personal Operating System & Life Planner

A production-grade, minimalist Personal Operating System and Life Planner web application built with Next.js 15, TypeScript, Tailwind CSS, Prisma ORM, SQLite, and Framer Motion.

---

## Architecture & Specifications

### 1. Strict Design & Product Rules
- **Strictly Zero Emojis**: Crisp monochrome Lucide React vector icons (`lucide-react` with `strokeWidth={1.75}`) and custom geometric SVGs throughout.
- **Zero Fake Pre-Filled Data**: Every table initializes with `0` rows. Clean, minimal empty states with inline creation (`+ New row` or `Cmd+K` quick-add modal).
- **No 3D WebGL / Stock Photos**: Tactile, typographic, and geometric aesthetic inspired by Linear, Notion Dark, and Nothing OS.
- **8-Ray Geometric Star Logo**: Official Cadence emblem rendered as a precision SVG with 4 cardinal rays (N, S, E, W), 3 shorter diagonal rays, and a top-right diagonal ray extending directly into the center point like a watch hand, set over hair-thin architectural construction lines.

---

## 4 Signature Views

### 1. Interactive Landing Page (`/`)
- Full-screen HTML5 `<canvas id="pixel-grid-canvas">` rendering a matrix of 22px square pixel buttons with 3px gaps.
- Cursor interaction with 5-cell radius exponential decay (`0.94` per frame) and 9-cell outward ripple wave on click.
- Polarity toggle: Black BG mode vs. White BG mode.
- Monumental CADENCE typography (Syne font) and clean *Enter Workspace* CTA.

### 2. View 1: Notion Dark Life Planner (`/app`)
- **Top Header**: Centered Cadence emblem, active status badge, and 4-column directory (Daily Ops, Health & Fuel, Knowledge, Fin & Goals) with live item counts.
- **Middle Left (8 Cols)**: 15-module horizontal multi-tab database table with inline Notion rows, priority badges, progress bars, inline `+ Add new row` creator, and slide-over **Side Peek Drawer** for editing full notes and sub-milestones.
- **Middle Right (4 Cols)**: Play Now / Lofi & Pomodoro Focus Player with live countdown timer (25m, 50m, 5m), 528 Hz Web Audio sine chime, session logger, and 7-track focus audio queue.
- **Bottom Left (8 Cols)**: 7-column (Mon–Sun) monthly calendar grid displaying scheduled items per day cell with click-to-add on any date.
- **Bottom Right (4 Cols)**: Upcoming Accordion queue grouped for Today, Tomorrow, and Next 7 Days.

### 3. View 2: Athletic Gym Hub (`/app/gym`)
- **Workout Hero Card**: Today session label, dashed-border split selector (Push, Pull, Legs, Upper, Lower), and full-width *Start Workout* button.
- **3 KPI Cards**: Hours, reps, and peak lift (max lbs) computed dynamically from logged movements.
- **Last 30 Days Discipline Matrix**: Interactive 3x10 grid of capsule pills (done = solid white, rest = dashed outline, missed = dark zinc, today = blue border).
- **Analytics Cards**: Volume (8-week trend) smooth monochrome area chart, weekly daily reps bar chart, and interactive working sets logger (S1, S2, S3, S4 capsules).

### 4. View 3: Dot-Matrix Telemetry Bento (`/app/matrix`)
- **12 Numbered Matte-Black Bento Cards (01 to 12)**:
  - `01` FOCUS STATUS
  - `02` STUDIES & EXAMS
  - `03` WEEKLY TO-DO
  - `04` GYM PROGRAM
  - `05` MEAL PLANNER
  - `06` MONEY ORGANIZER
  - `07` GROCERY SUPPLY
  - `08` CERTIFICATIONS
  - `09` MONTHLY GOALS
  - `10` BOOKS & CINEMA
  - `11` IDEAS & FUTURE
  - `12` TROPHY VAULT
- Visual language: Uppercase dot-matrix typography, circular dotted SVG gauges, dotted ECG/cashflow waveforms, and glowing `#ff4522` status dots.

---

## Outer Workspace Shell & 50-Wallpaper Engine

- **Black-Bezel Glass Shell**: `.cadence-shell` container (`border: 8px solid #050507, border-radius: 30px, backdrop-filter: blur(20px)`).
- **Left Vertical Icon Rail**: `w-16 bg-[#050507]` dock housing Lucide monochrome icons for view switching, `Cmd+K` command palette, wallpaper studio modal, and JSON backup export/restore.
- **50 Wallpaper Presets with Bayer 4x4 Dithering Shader**:
  - `#01–#14` Dithered Pixel Clouds (Golden Hour, Classic Cream, Rose Quartz, Matcha Horizon, Midnight Moon, Peach Sunrise, Nordic Slate, Kyoto Violet, Amber Desert, Ocean Breeze, Crimson Afterglow, Lavender Dream, Monochrome Silver, Pistachio Mint)
  - `#15–#26` Pixel Landscapes & Motifs (Alpine Peaks, Fuji Sunset, Kanagawa Sea, Dunes, Auroras, Cyber Sun)
  - `#27–#36` Technical Grids (Nothing-OS Ember Dots, Blueprints, CAD Grids, Halftones, Topo Elevation, Micro Weaves)
  - `#37–#50` Solid Matte Colors (Pitch Black, Notion Dark, Graphite Slate, Warm Espresso, Pine, Burgundy, etc.)

---

## Cross-Module Automations

1. **Meal Planner -> Groceries**: Click *Send to Groceries* to parse active meals and insert ingredients into pantry list.
2. **Groceries -> Money Organizer**: Click *Checkout Checked Items* to sum purchased items, log a categorized expense in finance transactions, and clear basket.
3. **Wishlist -> Money Organizer & Achievements**: Click *Mark Purchased* on any wishlist item to log expense and unlock `+500 XP` milestone in the Trophy Vault.
4. **Pomodoro -> Studies & To-Dos**: Completing a focus session saves record and automatically increments logged hours on linked study subjects or pomodoros on to-do tasks.

---

## Getting Started

```bash
# Install dependencies
npm install

# Initialize SQLite database
npx prisma db push

# Start local dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

