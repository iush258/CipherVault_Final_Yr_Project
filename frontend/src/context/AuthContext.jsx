'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

const generateMockECCKeys = () => {
  const chars = '0123456789abcdef';
  let pub = '04';
  let priv = '';
  for (let i = 0; i < 64; i++) {
    pub += chars[Math.floor(Math.random() * 16)];
    priv += chars[Math.floor(Math.random() * 16)];
  }
  return {
    publicKey: `ecc-pub-${pub.substring(0, 16)}...${pub.substring(48, 64)}`,
    privateKeyHash: `ecc-priv-${priv.substring(0, 16)}...`
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('ciphervault_user');
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch {
        localStorage.removeItem('ciphervault_user');
      }
    }
  }, []);

  const [keys, setKeys] = useState(null);
  const [securityScore, setSecurityScore] = useState(94);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user && !keys) {
      setKeys(generateMockECCKeys());
    }
  }, [user, keys]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const backendUser = response.data.user;
      const authUser = {
        ...backendUser,
        token: response.data.access_token,
        publicKey: generateMockECCKeys().publicKey,
        privateKeyStatus: 'Encrypted & Saved In SessionStorage',
        joinedAt: new Date().toISOString().split('T')[0],
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop'
      };

      setUser(authUser);
      setKeys(generateMockECCKeys());
      localStorage.setItem('ciphervault_user', JSON.stringify(authUser));
      return authUser;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { name, email, password });
      const backendUser = response.data.user;
      const authUser = {
        ...backendUser,
        token: response.data.access_token,
        publicKey: generateMockECCKeys().publicKey,
        privateKeyStatus: 'Encrypted & Saved In SessionStorage',
        joinedAt: new Date().toISOString().split('T')[0],
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&auto=format&fit=crop'
      };

      setUser(authUser);
      setKeys(generateMockECCKeys());
      localStorage.setItem('ciphervault_user', JSON.stringify(authUser));
      return authUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setKeys(null);
    localStorage.removeItem('ciphervault_user');
  };

  const updateProfile = (updatedDetails) => {
    setUser((prev) => {
      const newUser = { ...prev, ...updatedDetails };
      localStorage.setItem('ciphervault_user', JSON.stringify(newUser));
      return newUser;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        keys,
        loading,
        securityScore,
        login,
        register,
        logout,
        updateProfile,
        setSecurityScore,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'Admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
