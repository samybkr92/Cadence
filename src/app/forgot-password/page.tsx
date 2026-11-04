'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AuthShell, buttonClass, errorClass, inputClass } from '@/components/auth/AuthShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    setLoading(false);
    if (!res) return setError('Could not reach the server. Check your connection.');
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return setError(data.error || 'Something went wrong. Please try again.');
    setSent(true);
  };

  return (
    <AuthShell
      title={sent ? 'Check your inbox' : 'Reset your password'}
      subtitle={sent ? `If an account exists for ${email}, we've sent a reset link. It expires in 1 hour.` : "Enter your email and we'll send you a reset link."}
    >
      {!sent && (
        <form onSubmit={submit} className="mt-8 space-y-3">
          <label className="block">
            <span className="text-xs font-medium text-zinc-400">Email</span>
            <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className={inputClass} />
          </label>
          {error && <div role="alert" className={errorClass}>{error}</div>}
          <button type="submit" disabled={loading} className={buttonClass}>
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="mt-6 text-sm text-zinc-500 text-center">
        <Link href="/login" className="text-white hover:underline">Back to log in</Link>
      </p>
    </AuthShell>
  );
}
