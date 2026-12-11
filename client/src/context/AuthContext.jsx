import { createContext, useContext, useState } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem('rokit_user');
      return u ? JSON.parse(u) : null;
    } catch { return null; }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      if (data?.mfaPending) {
        return { mfaPending: true, mfaToken: data.mfaToken };
      }
      if (!data?.token) throw new Error('Invalid response from server');
      localStorage.setItem('rokit_token', data.token);
      localStorage.setItem('rokit_user', JSON.stringify(data));
      setUser(data);
      return { success: true, data };
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyMfa = async (mfaToken, code) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/verify-mfa', { mfaToken, code });
      if (!data?.token) throw new Error('Invalid response from server');
      localStorage.setItem('rokit_token', data.token);
      localStorage.setItem('rokit_user', JSON.stringify(data));
      setUser(data);
      return { success: true, data };
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, phone, extra = {}) => {
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', {
        name,
        email,
        password,
        phone,
        ...extra,
      });
      localStorage.setItem('rokit_token', data.token);
      localStorage.setItem('rokit_user', JSON.stringify(data));
      setUser(data);
      return { success: true, data };
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateUser = (updatedFields) => {
    setUser((prev) => {
      const merged = { ...(prev || {}), ...updatedFields };
      localStorage.setItem('rokit_user', JSON.stringify(merged));
      return merged;
    });
  };

  const logout = () => {
    localStorage.removeItem('rokit_token');
    localStorage.removeItem('rokit_user');
    setUser(null);
  };

  const isAdmin = () => user?.role === 'admin';
  const isLoggedIn = () => !!user;

  return (
    <AuthContext.Provider
      value={{ user, loading, login, verifyMfa, register, updateUser, logout, isAdmin, isLoggedIn }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
