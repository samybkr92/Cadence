import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'CADENCE — Personal Operating System & Life Planner',
  description:
    'Minimalist, high-craft Personal Operating System and Life Planner with full-stack SQLite/Postgres persistence, 50 Bayer dithered wallpapers, and zero fake data.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#070709] text-[#f4f4f6] selection:bg-white selection:text-black">
        {children}
      </body>
    </html>
  );
}

