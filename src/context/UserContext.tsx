'use client';

import React, { createContext, useContext } from 'react';

export interface AppUser {
  id: string;
  email: string;
  name: string;
}

const Ctx = createContext<{ user: AppUser; setName: (name: string) => Promise<void> } | null>(null);

export function UserProvider({ user, onChange, children }: { user: AppUser; onChange: (u: AppUser) => void; children: React.ReactNode }) {
  const setName = async (name: string) => {
    const res = await fetch('/api/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      const data = await res.json();
      onChange(data.user);
    }
  };
  return <Ctx.Provider value={{ user, setName }}>{children}</Ctx.Provider>;
}

export function useUser() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useUser must be used inside UserProvider');
  return v;
}

/** First name for greetings, falling back to the part of the email before the @. */
export function displayName(u: AppUser) {
  const n = (u.name || '').trim();
  if (n) return n.split(' ')[0];
  const local = u.email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\d+/g, '').trim();
  return local ? local.split(' ')[0].replace(/^./, (c) => c.toUpperCase()) : '';
}
