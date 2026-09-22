'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { generateSalt, deriveKeyAndHash } from '../services/crypto_service';

const AuthContext = createContext();

// Simple ECC helper to generate mock key pair
const generateMockECCKeys = () => {
  const chars = '0123456789abcdef';
  let pub = '04'; // uncompressed format indicator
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
    if (saved) setUser(JSON.parse(saved));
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

    // iush here 1. fetch user salt from python backend
    const saltRes = await fetch(`http://localhost:8000/auth/salt?email=${email}`);
    if (!saltRes.ok) throw new Error("User Does Not Exist");
    const {salt} = await saltRes.json();

    // iush 2. Derive Auth Hash and Master AES Key using password entered
    const {masterKey,authHash} = await deriveKeyAndHash(password, salt , email);

    // iush 3. Authenticate with python backend using auth_hash
    const loginRes = await fetch("http://localhost:8000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, auth_hash: authHash })
    });

    if (!loginRes.ok) throw new Error ("Incorrect Credentials");
    const {access_token} = await loginRes.json();
    localStorage.setItem("ciphervault_token",access_token);


  // Iush  4. Load full profile (with encrypted private key)
  const profileRes = await fetch("http://localhost:8000/auth/me", {
    headers: { "Authorization": `Bearer ${access_token}` }
  });
  const user = await profileRes.json();

  //Iush 5. Decrypt the Private Key locally using the derived masterKey
  const encryptedPrivateBits = Uint8Array.from(atob(user.encrypted_private_key), c => c.charCodeAt(0));
  const iv = Uint8Array.from(atob(user.private_key_iv), c => c.charCodeAt(0));
  
  const decryptedPrivateBits = await window.crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv },
    masterKey,
    encryptedPrivateBits
  );
  
  const privateKey = await window.crypto.subtle.importKey(
    "pkcs8",
    decryptedPrivateBits,
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey", "deriveBits"]
  );

  setKeys({ publicKey: user.public_key, privateKey: privateKey });
  localStorage.setItem("ciphervault_user", JSON.stringify(user));
  setUser(user);
  setLoading(false);
  return user;
};


// Pehle ka Code
  //   // Simulate API delay
  //   await new Promise((resolve) => setTimeout(resolve, 800));
  //   const generatedKeys = generateMockECCKeys();
  //   const mockUser = {
  //     id: 'usr-8742',
  //     name: email.split('@')[0].toUpperCase(),
  //     email,
  //     role: email.includes('admin') ? 'Admin' : 'User',
  //     publicKey: generatedKeys.publicKey,
  //     privateKeyStatus: 'Encrypted & Saved In SessionStorage',
  //     joinedAt: '2026-04-12',
  //     avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop'
  //   };
  //   setUser(mockUser);
  //   setKeys(generatedKeys);
  //   localStorage.setItem('ciphervault_user', JSON.stringify(mockUser));
  //   setLoading(false);
  //   return mockUser;
  // };

  
// Iush Code
const register = async (name, email, password) => {
  setLoading(true);
  
  // Iush 1. Generate a brand new unique salt for the user
  const salt = generateSalt();
  
  // Iush 2. Derive Auth Hash and Master AES Key
  const { masterKey, authHash } = await deriveKeyAndHash(password, salt, email);
  
  // Iush 3. Generate asymmetric Key Pair (e.g. ECDH/RSA)
  const keyPair = await window.crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveKey", "deriveBits"]
  );
  
  // Iush 4. Export Public Key as plaintext
  const exportedPublic = await window.crypto.subtle.exportKey("spki", keyPair.publicKey);
  const publicKeyStr = btoa(String.fromCharCode(...new Uint8Array(exportedPublic)));
  
  // Iush 5. Encrypt Private Key with Master Key
  const exportedPrivate = await window.crypto.subtle.exportKey("pkcs8", keyPair.privateKey);
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encryptedPrivateBits = await window.crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv },
    masterKey,
    exportedPrivate
  );
  
  const encryptedPrivateStr = btoa(String.fromCharCode(...new Uint8Array(encryptedPrivateBits)));
  const ivStr = btoa(String.fromCharCode(...iv));

  // Iush 6. Register on Python backend
  const response = await fetch("http://localhost:8000/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      email,
      auth_hash: authHash,
      public_key: publicKeyStr,
      encrypted_private_key: encryptedPrivateStr,
      salt: salt,
      private_key_iv: ivStr
    })
  });
  
  const user = await response.json();
  
  // Iush Store the decryped Master Key securely in React state / session storage (never local storage)
  setKeys({ publicKey: publicKeyStr, privateKey: keyPair.privateKey });
  localStorage.setItem("ciphervault_user", JSON.stringify(user));
  setUser(user);
  setLoading(false);
  return user;
};


  // pehle ka code
  // const register = async (name, email, password) => {
  //   setLoading(true);
  //   await new Promise((resolve) => setTimeout(resolve, 1000));
  //   const generatedKeys = generateMockECCKeys();
  //   const mockUser = {
  //     id: `usr-${Math.floor(1000 + Math.random() * 9000)}`,
  //     name,
  //     email,
  //     role: 'User',
  //     publicKey: generatedKeys.publicKey,
  //     privateKeyStatus: 'Encrypted & Saved In SessionStorage',
  //     joinedAt: new Date().toISOString().split('T')[0],
  //     avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=256&auto=format&fit=crop'
  //   };
  //   setUser(mockUser);
  //   setKeys(generatedKeys);
  //   localStorage.setItem('ciphervault_user', JSON.stringify(mockUser));
  //   setLoading(false);
  //   return mockUser;
  // };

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
