import type { Metadata } from 'next';
import { Inter, Syne, JetBrains_Mono, Space_Grotesk, Plus_Jakarta_Sans } from 'next/font/google';
import { AppearanceBootstrap } from '@/components/shell/AppearanceBootstrap';
import './globals.css';

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' });
const syne = Syne({ subsets: ['latin'], display: 'swap', variable: '--font-syne' });
const mono = JetBrains_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-mono' });
const grotesk = Space_Grotesk({ subsets: ['latin'], display: 'swap', variable: '--font-grotesk' });
const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-jakarta' });

export const metadata: Metadata = {
  title: 'Cadence',
  description: 'Plan your days, track habits and goals, and manage your money in one calm workspace.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`dark ${inter.variable} ${syne.variable} ${mono.variable} ${grotesk.variable} ${jakarta.variable}`}
    >
      <body className={`${inter.className} min-h-screen bg-black text-[#f4f4f6]`}>
        <AppearanceBootstrap />
        {children}
      </body>
    </html>
  );
}
