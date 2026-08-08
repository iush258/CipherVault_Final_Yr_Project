'use client';

import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import { FileProvider } from '@/context/FileContext';

export function Providers({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <FileProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              className:
                'dark:bg-slate-900 dark:text-slate-100 border dark:border-slate-800/80 rounded-xl text-xs font-semibold p-3.5 shadow-xl',
              duration: 4000,
            }}
          />
        </FileProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
