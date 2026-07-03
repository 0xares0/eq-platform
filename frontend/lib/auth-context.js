'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import api from './axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('eq_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => localStorage.removeItem('eq_access_token'))
      .finally(() => setLoading(false));
  }, []);

  async function signup(email, password, fullName) {
    const { data } = await api.post('/auth/signup', { email, password, fullName });
    if (data.session) {
      localStorage.setItem('eq_access_token', data.session.access_token);
      setUser(data.user);
    }
    return data; // caller checks requiresEmailConfirmation
  }

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('eq_access_token', data.session.access_token);
    setUser(data.user);
    return data;
  }

  async function logout() {
    await api.post('/auth/logout').catch(() => {});
    localStorage.removeItem('eq_access_token');
    setUser(null);
    window.location.href = '/login';
  }

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
