# Cadence — Antigravity IDE Master Prompt & Handoff Guide (For Gemini 3.8 Flash)

## ROLE & OBJECTIVE

You are maintaining and expanding CADENCE, a minimalist, high-craft Personal Operating System and Life Planner. The complete working baseline is in `index.html`. Your job is to follow the strict design, UX, and architectural rules below without introducing visual clutter or breaking any existing functionality.

---

## HARD CONSTRAINTS (NEVER VIOLATE)

1. **STRICTLY ZERO EMOJIS**: Never use emojis anywhere in the HTML, UI labels, placeholders, toast messages, or code comments. Use only monochrome Lucide vector icons (`data-lucide="..."`) or crisp inline geometric SVGs.
2. **ZERO FAKE PRE-FILLED DATA**: Every user database (`todos`, `habits`, `gym.exercises`, `meals`, `groceries`, `studies`, `skills`, `books`, `money.transactions`, `wishlist`, `goals`, `futureplans`, `ideas`, `movies`, `achievements`) must initialize as an empty array `[]` on a fresh state. Never pre-populate fake tasks, fake transactions, or placeholder books.
3. **NO 3D WEBGL / THREE.JS**: Do not add Three.js or 3D spinning objects. Keep the UI crisp, fast, and 2D/canvas-driven.
4. **NO EXTERNAL PEOPLE PHOTOS**: Do not add stock photos or the two-persons point-cloud image. Keep the visual identity strictly typographic and geometric.
5. **CLEAN UI WITH MINIMAL BUTTONS**: Every card must have a clear visual hierarchy, generous spacing, and only essential controls (one compact input bar at the bottom of each card and a clean status/step action per row).

---

## CORE VISUAL & ARCHITECTURAL SPECIFICATION

| Component | Exact Requirement |
| :--- | :--- |
| **Brand & Logo** | App name is **CADENCE**. The logo is an 8-ray geometric star on a black square (4 long cardinal rays + 4 shorter diagonal rays where the top-right diagonal ray extends into the center like a watch hand, over faint hair-thin 0/45/90 degree construction lines). |
| **Landing Page (`#landing-page`)** | Full-viewport HTML5 `<canvas id="pixel-grid-canvas">` rendering a grid of small square pixel buttons (22px squares, 3px gap). Moving the cursor illuminates nearby pixel squares in shades of grey with a smooth exponential decay (0.94 per frame). Includes a polarity toggle (Black / Grey vs. White / Grey), the 8-ray geometric logo, monumental CADENCE title (Syne font), and a single *Launch Cadence Workspace* button. |
| **Workspace Shell (`#workspace-page`)** | Matches the black-bezel glass frame layout: a full-bleed background `<canvas id="wallpaper-bg-canvas">` behind a rounded black outer frame (`border: 8px solid #050507, border-radius: 30px`), a left vertical black icon rail (`w-16 bg-[#050507]`) with monochrome Lucide icons, and frosted-glass Bento cards (`backdrop-filter: blur(20px), rgba(20, 21, 25, 0.84)`). |
| **50 Wallpapers & Basic Colors** | Built-in `WALLPAPERS` registry with 50 selectable backgrounds rendered via a 4x4 Bayer ordered-dithering shader on `#wallpaper-bg-canvas`: #01–#14 Dithered Pixel Cloud Skies (Golden Hour, Cream Cumulus, Rose Quartz, Matcha Horizon, Midnight Moon, Peach Sunrise, Nordic Slate, Kyoto Violet, Amber Desert, Ocean Breeze, Crimson Afterglow, Lavender Dream, Monochrome Silver, Pistachio Mint); #15–#26 Pixel Mountains, Kanagawa Waves, Desert Dunes, Aurora Curtains, and Retro Sunsets; #27–#36 Nothing-OS Dot-Matrix, Blueprints, Halftones, and Topo Grids; #37–#50 Basic Solid Matte Colors. |

---

## ALL 15 USER-DRIVEN MODULES TO PRESERVE & EXPAND

| Module ID | Module Name | Core Interactive Features |
| :---: | :--- | :--- |
| **01** | **Weekly To-Do List** | Task title, day selector (Mon–Sun), priority tag (High, Med, Low), completion checkbox, and delete button. |
| **02** | **Pomodoro Timer** | Countdown display (25m, 50m, 5m), Start / Pause, Reset, +Log Session counter, and Web Audio API sine chime (528 Hz). |
| **03** | **7-Day Habit Tracker** | Habit name + 7 interactive day buttons (M T W T F S S) that toggle white/active per day. |
| **04** | **Gym Program & 30-Day Split** | Editable split title (Push, Pull, Legs) inside a dashed pill border, Start Workout button that marks today complete on the Last 30 Days 3x10 capsule matrix, and an exercise list with clickable working-set capsules (S1, S2, S3, S4), reps, and weight. |
| **05** | **Meal Planner** | Slot selector (Breakfast, Lunch, Dinner, Snack), meal name, calories, protein (g), live daily macro totals in the header, and ingredient push to Groceries. |
| **06** | **Groceries** | Item name, estimated price ($), completion checkbox, live basket total in the header, and one-click checkout to log expenses into Money Organizer. |
| **07** | **Studies Tracker** | Subject/course name, target hours, +1h quick-log button, and visual completion progress bar. |
| **08** | **Skills & Certifications** | Future skill or certification title, target completion date, +10% readiness button, and visual progress bar. |
| **09** | **Bookshelf** | Book title, total pages, +10p reading progress button, and visual page progress bar. |
| **10** | **Money Organizer** | Live summary cards for Income, Expenses, and Net Cashflow, plus a transaction logger (Expense (-) / Income (+)). |
| **11** | **Wish List** | Item name, target price ($), +$25 saved increment button, and visual savings progress bar. |
| **12** | **Monthly Goals** | Goal title, target number, +1 increment button, and visual progress bar. |
| **13** | **Future Plans** | Plan title, time horizon badge (6 Months, 1 Year, 3-5 Years), +10% milestone button, and progress bar. |
| **14** | **Ideas Vault** | Quick brainstorm capture input and list with delete/promote controls. |
| **15** | **Movies & Achievements** | Watchlist with clickable status pill (Watchlist -> Watching -> Watched) and Achievements vault logging +500 XP milestones toward the top Completion & Discipline Alignment bar. |

---

## EXECUTION INSTRUCTIONS FOR GEMINI 3.8 FLASH

When asked to add a feature, split `index.html` into a modular Vite/React/TypeScript project, or refine a module:
1. Read `index.html` first so you preserve the exact CSS variables, `.cadence-shell`, `.cadence-card`, the `WALLPAPERS` 50-item Bayer dithering engine, and the `#pixel-grid-canvas` cursor trail math.
2. Make surgical edits in small, verifiable steps.
3. Verify after every edit that zero emojis exist anywhere in the codebase.
4. Keep the storage key and state contract backwards-compatible (`localStorage.getItem('cadence_user_clean_v8')`).

