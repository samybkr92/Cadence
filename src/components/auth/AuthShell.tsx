import Link from 'next/link';
import { CadenceLogo } from '@/components/shell/CadenceLogo';

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-0 h-[500px]"
        style={{ background: 'radial-gradient(50% 60% at 50% 0%, rgba(96,165,250,0.14), transparent 70%)' }}
      />
      <nav className="relative z-10 px-6 h-20 flex items-center">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-white/[0.08] flex items-center justify-center">
            <CadenceLogo className="w-5 h-5 text-white" />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">Cadence</span>
        </Link>
      </nav>
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 pb-20">
        <div className="w-full max-w-sm">
          <h1 className="text-3xl font-semibold tracking-tight text-center">{title}</h1>
          <p className="mt-2 text-sm text-zinc-400 text-center">{subtitle}</p>
          {children}
        </div>
      </div>
    </main>
  );
}

export const inputClass =
  'mt-1.5 w-full px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition';
export const buttonClass =
  'w-full mt-2 py-3 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 disabled:opacity-60 transition';
export const errorClass = 'px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-sm text-rose-300';
