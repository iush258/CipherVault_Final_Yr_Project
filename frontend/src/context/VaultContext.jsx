"use client";

import React, {
  createContext,
  useContext,
  useState,
} from "react";

import {
  deriveKEK,
  base64ToUint8Array,
} from "@/services/crypto_service";

const VaultContext = createContext(null);

export function VaultProvider({ children }) {
  const [vaultKey, setVaultKey] = useState(null);

  const unlockVault = async (email, password) => {
    // Get the user's vault salt
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/vault-salt?email=${encodeURIComponent(email)}`
    );

    if (!response.ok) {
      throw new Error("Unable to get vault salt");
    }

    const data = await response.json();

    const salt = base64ToUint8Array(data.salt);

    // Derive vault KEK
    const key = await deriveKEK(
      password,
      salt
    );

    // Keep only the derived key in memory
    setVaultKey(key);

    return true;
  };

  const lockVault = () => {
    setVaultKey(null);
  };

  const value = {
    vaultKey,
    vaultUnlocked: vaultKey !== null,
    unlockVault,
    lockVault,
  };

  return (
    <VaultContext.Provider value={value}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVault() {
  const context = useContext(VaultContext);

  if (!context) {
    throw new Error(
      "useVault must be used inside VaultProvider"
    );
  }

  return context;
}