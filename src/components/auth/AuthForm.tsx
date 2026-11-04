'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CadenceLogo } from '@/components/shell/CadenceLogo';

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const params = useSearchParams();
  const next = params.get('next');
  const safeNext = next && next.startsWith('/app') ? next : '/app';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isSignup = mode === 'signup';

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isSignup ? { name, email, password } : { email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        setLoading(false);
        return;
      }
      window.location.href = safeNext;
    } catch {
      setError('Could not reach the server. Check your connection.');
      setLoading(false);
    }
  };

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
          <h1 className="text-3xl font-semibold tracking-tight text-center">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-sm text-zinc-400 text-center">
            {isSignup ? 'Your workspace is saved to your account, on every device.' : 'Log in to pick up where you left off.'}
          </p>

          <form onSubmit={submit} className="mt-8 space-y-3">
            {isSignup && (
              <label className="block">
                <span className="text-xs font-medium text-zinc-400">First name</span>
                <input
                  type="text"
                  required
                  maxLength={40}
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Samy"
                  className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition"
                />
              </label>
            )}
            <label className="block">
              <span className="text-xs font-medium text-zinc-400">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition"
              />
            </label>
            <label className="block">
              <span className="flex items-center justify-between text-xs font-medium text-zinc-400">
                Password
                {!isSignup && (
                  <Link href="/forgot-password" className="text-zinc-400 hover:text-white">
                    Forgot password?
                  </Link>
                )}
              </span>
              <input
                type="password"
                required
                minLength={isSignup ? 8 : undefined}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSignup ? 'At least 8 characters' : 'Your password'}
                className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-white/[0.05] border border-white/[0.08] text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-white/30 transition"
              />
            </label>

            {error && (
              <div role="alert" className="px-4 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-sm text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-full bg-white text-black text-sm font-semibold hover:bg-zinc-200 disabled:opacity-60 transition"
            >
              {loading ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-sm text-zinc-500 text-center">
            {isSignup ? 'Already have an account? ' : 'New to Cadence? '}
            <Link
              href={`${isSignup ? '/login' : '/signup'}${next ? `?next=${encodeURIComponent(next)}` : ''}`}
              className="text-white hover:underline"
            >
              {isSignup ? 'Log in' : 'Create an account'}
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
