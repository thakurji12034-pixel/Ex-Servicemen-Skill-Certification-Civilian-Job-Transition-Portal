import { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/endpoints.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('veersetu_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('veersetu_token')));

  const hydrate = async () => {
    const token = localStorage.getItem('veersetu_token');
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const data = await authApi.me();
      setUser(data.user);
      setProfile(data.profile || null);
      localStorage.setItem('veersetu_user', JSON.stringify(data.user));
    } catch {
      localStorage.removeItem('veersetu_token');
      localStorage.removeItem('veersetu_user');
      setUser(null);
      setProfile(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    hydrate();
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    localStorage.setItem('veersetu_token', data.token);
    localStorage.setItem('veersetu_user', JSON.stringify(data.user));
    setUser(data.user);
    setProfile(data.profile || null);
    return data;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    localStorage.setItem('veersetu_token', data.token);
    localStorage.setItem('veersetu_user', JSON.stringify(data.user));
    setUser(data.user);
    setProfile(data.profile || null);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('veersetu_token');
    localStorage.removeItem('veersetu_user');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider value={{ user, profile, setProfile, loading, login, register, logout, hydrate }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
