import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '@/services/api';
import type { User, AuthResponse } from '@/types';

interface AuthCtx {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: any) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  hasRole: (...roles: string[]) => boolean;
  can: (perm: string) => boolean;
}

const Ctx = createContext<AuthCtx>(null as any);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('altar_token'));
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    const t = localStorage.getItem('altar_token');
    if (!t) { setToken(null); setUser(null); setLoading(false); return; }
    try {
      const me = await api.get<{ user: User }>('/auth/me');
      if (localStorage.getItem('altar_token') === t) {
        setToken(t);
        setUser(me.user);
      }
    } catch (error) {
      if (localStorage.getItem('altar_token') !== t) return;
      if (typeof error === 'object' && error !== null && 'status' in error && error.status === 401) {
        localStorage.removeItem('altar_token');
        setToken(null);
        setUser(null);
      } else {
        throw error;
      }
    } finally { setLoading(false); }
  };

  useEffect(() => {
    refresh().catch(error => console.error('Unable to verify the saved sign-in session.', error));
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post<AuthResponse>('/auth/login', { email, password });
    localStorage.setItem('altar_token', res.token);
    setToken(res.token); setUser(res.user); return res.user;
  };
  const register = async (payload: any) => {
    const res = await api.post<AuthResponse>('/auth/register', payload);
    localStorage.setItem('altar_token', res.token);
    setToken(res.token); setUser(res.user); return res.user;
  };
  const logout = async () => {
    try { await api.post('/auth/logout', {}); } catch {}
    localStorage.removeItem('altar_token'); setToken(null); setUser(null);
  };
  const hasRole = (...roles: string[]) => !!user && user.roles.some(r => roles.includes(r) || r === 'super_admin');
  const can = (perm: string) => !!user && (user.roles.includes('super_admin') || user.permissions?.includes(perm));

  return <Ctx.Provider value={{ user, token, loading, login, register, logout, refresh, hasRole, can }}>{children}</Ctx.Provider>;
}
