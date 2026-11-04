# Cadence

A calm, all-in-one workspace for planning your days: tasks, study timetable, habits, workouts, meals, groceries, skills, reading, ideas, budget, wishlist, watchlist and goals.

## Features

- **Tasks**: list and board views, statuses, due dates and overdue tracking.
- **Habits**: colour-coded habit cards with monthly check-in grids and streaks.
- **Study**: weekly timetable and subject progress boards.
- **Workouts, Meals and Groceries**: log sessions, plan meals and send ingredients to your shopping list.
- **Budget and Wishlist**: categories, accounts, transactions and savings targets, in your chosen currency.
- **Reading, Skills, Ideas, Watchlist and Goals**: lightweight trackers for everything else.
- **Accounts**: email and password sign up / log in. Each user's workspace is saved to their account and restored on any device.
- **Command palette** (`Cmd/Ctrl + K`) and one-click JSON backup export.

## Tech stack

Next.js 15 (App Router), React 19, Tailwind CSS, Prisma (SQLite by default), lucide-react icons.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000 and create an account. A local SQLite database is created automatically on install.

## Production

Set `DATABASE_URL` (or `POSTGRES_PRISMA_URL`) to a PostgreSQL database; the schema is pushed automatically at build time. SQLite on serverless hosts is not persistent, so use Postgres for real users. Sessions are httpOnly cookies, and passwords are hashed with scrypt.
