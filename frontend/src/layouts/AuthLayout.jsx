'use client';

import React from 'react';
import { ShieldCheck, Cpu, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-[#070b13] flex flex-col lg:flex-row">

      {/* Branding Panel */}
      <div className="lg:w-1/2 bg-slate-900 dark:bg-[#080d1a] text-white flex flex-col justify-between p-5 sm:p-8 lg:p-12 relative overflow-hidden border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none"></div>
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sky-500/5 rounded-full blur-3xl animate-pulse pointer-events-none"></div>

        <div className="flex items-center gap-2.5 z-10">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-sky-400 flex items-center justify-center text-white">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
            CipherVault
          </span>
        </div>

        <div className="hidden lg:block my-auto py-12 max-w-md relative z-10 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-4"
          >
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-blue-500/10 border border-blue-500/30 text-sky-400">
              Zero-Knowledge Architecture
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Secure your cloud data at the cryptographic edge.
            </h1>
            <p className="text-slate-400 text-sm leading-relaxed">
              Files are encrypted locally on your device with AES-256 before upload. We store only raw, encrypted chunks and your public metadata. Your private keys never leave your custody.
            </p>
          </motion.div>

          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-blue-500" />
              <span>Edge Security Pipeline</span>
            </div>
            <div className="space-y-2">
              {[
                'Generate asymmetric ECC Secp256k1 Key Pair',
                'Symmetric AES-256-GCM authenticated file encryption',
                'Proxy Re-Encryption keys for zero-knowledge sharing'
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3 text-xs text-slate-300">
                  <div className="w-5 h-5 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 font-bold shrink-0">
                    {i + 1}
                  </div>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="hidden sm:flex text-xs text-slate-500 z-10 items-center gap-1.5 justify-between">
          <span>© 2026 CipherVault Inc.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:underline">Privacy Policy</a>
            <a href="#" className="hover:underline flex items-center gap-1">
              <HelpCircle className="w-3 h-3" /> Security Audits
            </a>
          </div>
        </div>
      </div>

      {/* Form Panel */}
      <div className="lg:w-1/2 flex flex-1 items-center justify-center p-4 sm:p-8 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          className="w-full max-w-md space-y-6"
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
};
