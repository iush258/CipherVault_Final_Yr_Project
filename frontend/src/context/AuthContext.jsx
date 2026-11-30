'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { generateSalt, deriveKeyAndHash } from '../services/crypto_service';
import { API_BASE_URL } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [keys, setKeys] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [securityScore, setSecurityScore] = useState(94);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const token = localStorage.getItem('ciphervault_token');
      if (!token) {
        setAuthReady(true);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          throw new Error(`Session validation failed (${response.status}).`);
        }

        const profile = await response.json();
        if (!profile.is_verified) {
          throw new Error('This account has not been verified.');
        }
        if (active) setUser(profile);
      } catch (error) {
        localStorage.removeItem('ciphervault_token');
        if (active) {
          setUser(null);
          setKeys(null);
        }
        console.error('Could not restore the authenticated session:', error);
      } finally {
        if (active) setAuthReady(true);
      }
    };

    restoreSession();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const saltUrl = new URL('/auth/salt', API_BASE_URL);
      saltUrl.searchParams.set('email', email);
      const saltResponse = await fetch(saltUrl);
      if (!saltResponse.ok) {
        const result = await saltResponse.json().catch(() => ({}));
        throw new Error(
          result.detail || `Could not retrieve account credentials (${saltResponse.status}).`,
        );
      }
      const { salt } = await saltResponse.json();
      const { masterKey, authHash } = await deriveKeyAndHash(password, salt, email);

      const loginResponse = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, auth_hash: authHash }),
      });
      if (!loginResponse.ok) {
        const result = await loginResponse.json().catch(() => ({}));
        throw new Error(
          result.detail || `Sign-in was rejected (${loginResponse.status}).`,
        );
      }
      const { access_token: accessToken } = await loginResponse.json();

      const profileResponse = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!profileResponse.ok) {
        const result = await profileResponse.json().catch(() => ({}));
        throw new Error(
          result.detail || `Could not load the authenticated profile (${profileResponse.status}).`,
        );
      }
      const profile = await profileResponse.json();
      if (!profile.is_verified) {
        throw new Error('This account has not been verified.');
      }

      const encryptedPrivateBits = Uint8Array.from(
        atob(profile.encrypted_private_key),
        (character) => character.charCodeAt(0),
      );
      const iv = Uint8Array.from(
        atob(profile.private_key_iv),
        (character) => character.charCodeAt(0),
      );
      let privateKey;
      try {
        const decryptedPrivateBits = await window.crypto.subtle.decrypt(
          { name: 'AES-GCM', iv },
          masterKey,
          encryptedPrivateBits,
        );
        privateKey = await window.crypto.subtle.importKey(
          'pkcs8',
          decryptedPrivateBits,
          { name: 'ECDH', namedCurve: 'P-256' },
          true,
          ['deriveKey', 'deriveBits'],
        );
      } catch {
        throw new Error(
          'The server accepted the sign-in, but this password could not decrypt the saved private key. The account key data may not match this password.',
        );
      }

      localStorage.setItem('ciphervault_token', accessToken);
      setKeys({ publicKey: profile.public_key, privateKey });
      setUser(profile);
      return profile;
    } catch (error) {
      localStorage.removeItem('ciphervault_token');
      setUser(null);
      setKeys(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const unlockKeys = async (password) => {
    if (!user) {
      throw new Error('You must be signed in to unlock your private key.');
    }

    const { masterKey } = await deriveKeyAndHash(
      password,
      user.salt,
      user.email,
    );
    const encryptedPrivateBits = Uint8Array.from(
      atob(user.encrypted_private_key),
      (character) => character.charCodeAt(0),
    );
    const iv = Uint8Array.from(
      atob(user.private_key_iv),
      (character) => character.charCodeAt(0),
    );
    const decryptedPrivateBits = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      masterKey,
      encryptedPrivateBits,
    );
    const privateKey = await window.crypto.subtle.importKey(
      'pkcs8',
      decryptedPrivateBits,
      { name: 'ECDH', namedCurve: 'P-256' },
      true,
      ['deriveKey', 'deriveBits'],
    );

    setKeys({ publicKey: user.public_key, privateKey });
    return privateKey;
  };

  const register = async (name, email, password) => {
    setLoading(true);

    try {
      const salt = generateSalt();
      const { masterKey, authHash } = await deriveKeyAndHash(password, salt, email);
      const keyPair = await window.crypto.subtle.generateKey(
        { name: 'ECDH', namedCurve: 'P-256' },
        true,
        ['deriveKey', 'deriveBits'],
      );
      const exportedPublic = await window.crypto.subtle.exportKey('spki', keyPair.publicKey);
      const publicKey = btoa(String.fromCharCode(...new Uint8Array(exportedPublic)));
      const exportedPrivate = await window.crypto.subtle.exportKey('pkcs8', keyPair.privateKey);
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const encryptedPrivateKey = await window.crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        masterKey,
        exportedPrivate,
      );

      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          auth_hash: authHash,
          public_key: publicKey,
          encrypted_private_key: btoa(
            String.fromCharCode(...new Uint8Array(encryptedPrivateKey)),
          ),
          salt,
          private_key_iv: btoa(String.fromCharCode(...iv)),
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.detail || 'Registration failed.');
      }
      return result;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setKeys(null);
    localStorage.removeItem('ciphervault_token');
    localStorage.removeItem('ciphervault_user');
  };

  const updateProfile = (updatedDetails) => {
    setUser((prev) => ({ ...prev, ...updatedDetails }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        keys,
        authReady,
        loading,
        securityScore,
        login,
        unlockKeys,
        register,
        logout,
        updateProfile,
        setSecurityScore,
        isAuthenticated: Boolean(user?.is_verified),
        isAdmin: user?.role === 'Admin'
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
