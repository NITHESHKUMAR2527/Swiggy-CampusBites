import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api/client';
import type { Student } from '../types';

interface AuthContextValue {
  student: Student | null;
  loading: boolean;
  isDemoAuth: boolean;
  activeGroupId: number | null;
  setActiveGroupId: (id: number | null) => void;
  login: (email: string, password: string) => Promise<void>;
  demoLogin: (email: string) => Promise<void>;
  register: (payload: {
    name: string; email: string; password: string; collegeId: number; department: string; yearOfStudy: string;
  }) => Promise<void>;
  refreshProfile: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [student, setStudent] = useState<Student | null>(null);
  const [isDemoAuth, setIsDemoAuth] = useState(true);
  const [loading, setLoading] = useState(true);
  const [activeGroupId, setActiveGroupIdState] = useState<number | null>(() => {
    const saved = localStorage.getItem('campusbites_active_group');
    return saved ? Number(saved) : null;
  });

  const setActiveGroupId = useCallback((id: number | null) => {
    setActiveGroupIdState(id);
    if (id) localStorage.setItem('campusbites_active_group', String(id));
    else localStorage.removeItem('campusbites_active_group');
  }, []);

  const refreshProfile = useCallback(async () => {
    try {
      const profile = await api.getProfile();
      setStudent(profile);
      setIsDemoAuth(profile.isDemoAccount);
    } catch {
      setStudent(null);
      setToken(null);
    }
  }, []);

  useEffect(() => {
    (async () => {
      if (getToken()) {
        await refreshProfile();
      } else {
        // Check if backend is up and do NOT force login on landing page
        setStudent(null);
      }
      setLoading(false);
    })();
  }, [refreshProfile]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setToken(res.token);
    setStudent(res.student);
    setIsDemoAuth(res.isDemoAuth);
  }, []);

  const demoLogin = useCallback(async (email: string) => {
    const res = await api.demoLogin(email);
    setToken(res.token);
    setStudent(res.student);
    setIsDemoAuth(true);
  }, []);

  const register = useCallback(async (payload: {
    name: string; email: string; password: string; collegeId: number; department: string; yearOfStudy: string;
  }) => {
    const res = await api.register(payload);
    setToken(res.token);
    setStudent(res.student);
    setIsDemoAuth(false);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setStudent(null);
    setActiveGroupId(null);
  }, [setActiveGroupId]);

  return (
    <AuthContext.Provider
      value={{
        student, loading, isDemoAuth, activeGroupId, setActiveGroupId,
        login, demoLogin, register, refreshProfile, logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
