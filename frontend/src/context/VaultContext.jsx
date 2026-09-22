"use client";

import React, {
  createContext,
  useContext,
  useState,
} from "react";

import {
  deriveKEK,
  base64ToUint8Array,
  deriveKeyAndHash,
} from "@/services/crypto_service";

const VaultContext = createContext(null);

export function VaultProvider({ children }) {
  const [vaultKey, setVaultKey] = useState(null);
  const [unlockRequested, setUnlockRequested] = useState(false);
  const [unlockPromise, setUnlockPromise] = useState(null);

  const unlockVault = async (email, password) => {
    // Validate the password against the authenticated login credential before
    // deriving or storing the in-memory vault key.
    const authSaltResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/salt?email=${encodeURIComponent(email)}`,
    );

    if (!authSaltResponse.ok) {
      throw new Error("Unable to verify vault password");
    }

    const { salt: authSalt } = await authSaltResponse.json();
    const { authHash } = await deriveKeyAndHash(password, authSalt, email);
    const loginResponse = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/auth/login`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, auth_hash: authHash }),
      },
    );

    if (!loginResponse.ok) {
      throw new Error("Incorrect vault password");
    }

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
    setUnlockRequested(false);

    return key;
  };

  const requestVaultUnlock = () => {
    if (vaultKey) return Promise.resolve(vaultKey);
    if (unlockPromise) return unlockPromise.promise;

    let resolveRequest;
    let rejectRequest;
    const promise = new Promise((resolve, reject) => {
      resolveRequest = resolve;
      rejectRequest = reject;
    });

    setUnlockPromise({ promise, resolve: resolveRequest, reject: rejectRequest });
    setUnlockRequested(true);
    return promise;
  };

  const resolveVaultUnlock = (key) => {
    unlockPromise?.resolve(key);
    setUnlockPromise(null);
    setUnlockRequested(false);
  };

  const cancelVaultUnlock = () => {
    unlockPromise?.reject(new Error("Vault unlock cancelled"));
    setUnlockPromise(null);
    setUnlockRequested(false);
  };

  const lockVault = () => {
    setVaultKey(null);
  };

  const value = {
    vaultKey,
    vaultUnlocked: vaultKey !== null,
    unlockVault,
    unlockRequested,
    requestVaultUnlock,
    resolveVaultUnlock,
    cancelVaultUnlock,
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