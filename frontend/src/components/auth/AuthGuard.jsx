'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';

export function AuthGuard({ children, adminOnly = false }) {
  const { user, authReady } = useAuth();
  const router = useRouter();
  const isAllowed = Boolean(
    user?.is_verified && (!adminOnly || user.role === 'Admin'),
  );

  useEffect(() => {
    if (!authReady) return;
    if (!user?.is_verified) {
      router.replace('/login');
    } else if (adminOnly && user.role !== 'Admin') {
      router.replace('/dashboard');
    }
  }, [adminOnly, authReady, router, user]);

  if (!authReady || !isAllowed) {
    return (
      <main className="flex min-h-screen items-center justify-center text-sm text-slate-500">
        Verifying your session...
      </main>
    );
  }

  return children;
}
