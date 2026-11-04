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

/** First name only, for greetings. Empty when the user has not set one. */
export function displayName(u: AppUser) {
  return (u.name || '').trim().split(/\s+/)[0] || '';
}
