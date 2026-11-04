'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AuthShell, buttonClass, errorClass, inputClass } from '@/components/auth/AuthShell';

function ResetForm() {
  const token = useSearchParams().get('token') || '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) return setError("Passwords don't match.");
    setLoading(true);
    const res = await fetch('/api/auth/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    }).catch(() => null);
    if (!res) {
      setLoading(false);
      return setError('Could not reach the server. Check your connection.');
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setLoading(false);
      return setError(data.error || 'Something went wrong. Please try again.');
    }
    window.location.href = '/app';
  };

  if (!token) {
    return (
      <AuthShell title="Link missing" subtitle="Open the reset link from your email, or request a new one.">
        <p className="mt-6 text-sm text-center">
          <Link href="/forgot-password" className="text-white hover:underline">Request a new link</Link>
        </p>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Choose a new password" subtitle="You'll be logged in once it's saved.">
      <form onSubmit={submit} className="mt-8 space-y-3">
        <label className="block">
          <span className="text-xs font-medium text-zinc-400">New password</span>
          <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" className={inputClass} />
        </label>
        <label className="block">
          <span className="text-xs font-medium text-zinc-400">Confirm password</span>
          <input type="password" required minLength={8} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Type it again" className={inputClass} />
        </label>
        {error && <div role="alert" className={errorClass}>{error}</div>}
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? 'Saving…' : 'Save password'}
        </button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
