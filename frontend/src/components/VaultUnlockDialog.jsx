"use client";

import { useEffect, useState } from "react";
import { useVault } from "@/context/VaultContext";
import { useAuth } from "@/context/AuthContext";

export default function VaultUnlockDialog() {
  const { user } = useAuth();

  const {
    vaultUnlocked,
    unlockVault,
    unlockRequested,
    resolveVaultUnlock,
    cancelVaultUnlock,
  } = useVault();

  const [password, setPassword] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [error, setError] = useState("");
  const [attemptsRemaining, setAttemptsRemaining] = useState(3);

  useEffect(() => {
    if (unlockRequested) {
      setAttemptsRemaining(3);
      setPassword("");
      setError("");
    }
  }, [unlockRequested]);

  if (!user || vaultUnlocked || !unlockRequested) return null;
  const handleUnlock = async () => {
    if (!password) {
      setError("Enter your vault password.");
      return;
    }

    if (!user?.email) {
      setError("User email not available.");
      return;
    }

    try {
      setUnlocking(true);
      setError("");

      const key = await unlockVault(user.email, password);
      resolveVaultUnlock(key);

      // Remove password from React state
      setPassword("");

    } catch (err) {
      const remaining = attemptsRemaining - 1;
      setAttemptsRemaining(remaining);
      setPassword("");

      if (remaining > 0) {
        setError(
          `Incorrect vault password. ${remaining} ${remaining === 1 ? "attempt" : "attempts"} left.`,
        );
      } else {
        setError("Too many failed attempts. Please try again.");
        cancelVaultUnlock();
      }
    } finally {
      setUnlocking(false);
    }
  };

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-2xl">

        <div className="mb-6 text-center">
          <div className="mb-3 text-4xl">
            🔐
          </div>

          <h2 className="text-xl font-semibold">
            Unlock CipherVault
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Enter your vault password to access your encrypted files.
          </p>
        </div>

        <input
          type="password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleUnlock();
            }
          }}
          placeholder="Vault password"
          autoFocus
          disabled={unlocking}
          className="w-full rounded-lg border bg-background px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-primary"
        />

        {error && (
          <p className="mt-2 text-sm text-red-500" role="alert">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleUnlock}
          disabled={!password || unlocking}
          className="mt-4 w-full rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          {unlocking ? "Unlocking..." : "Unlock Vault"}
        </button>

        <button
          type="button"
          onClick={cancelVaultUnlock}
          disabled={unlocking}
          className="mt-2 w-full rounded-lg px-4 py-2 text-sm text-muted-foreground hover:text-foreground disabled:opacity-50"
        >
          Cancel
        </button>

      </div>
    </div>
  );
}