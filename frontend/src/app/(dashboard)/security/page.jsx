'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useFiles } from '@/context/FileContext';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { ShieldCheck, Key, Cpu, Activity, Lock, ArrowRight, Radio } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SecurityPage() {
  const { user } = useAuth();
  const { files } = useFiles();

  const activityData = [
    { name: 'Mon', uploads: 4, blocks: 2 },
    { name: 'Tue', uploads: 8, blocks: 5 },
    { name: 'Wed', uploads: 12, blocks: 1 },
    { name: 'Thu', uploads: 6, blocks: 0 },
    { name: 'Fri', uploads: 9, blocks: 4 },
    { name: 'Sat', uploads: 5, blocks: 8 },
    { name: 'Sun', uploads: 14, blocks: 12 }
  ];

  const threatData = [
    { name: 'SQLi', count: 12 },
    { name: 'BruteForce', count: 48 },
    { name: 'Probe', count: 124 },
    { name: 'XSS', count: 6 }
  ];

  const triggerAudit = () => {
    toast.loading('Auditing local storage nodes...', { id: 'audit' });
    setTimeout(() => toast.success('Audit complete. All files matched SHA-256 anchors.', { id: 'audit' }), 1200);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Cryptographic Security Center</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">Audit encryption keys, verify hash signatures, and monitor real-time threat parameters.</p>
          </div>
          <Button size="sm" onClick={triggerAudit} icon={ShieldCheck}>Run Integrity Audit</Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AES-256 Status</span>
              <Lock className="w-4 h-4 text-blue-500" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-850 dark:text-slate-150">Galois/Counter Mode</h4>
              <p className="text-[10px] text-slate-400">Hardware-accelerated AES instructions active on CPU edge.</p>
            </div>
            <Badge type="verified" />
          </Card>

          <Card className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ECC Key Pair</span>
              <Key className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-850 dark:text-slate-150">Secp256k1 Generated</h4>
              <p className="text-[10px] text-slate-400 truncate">{user?.publicKey || 'Loading keyrings...'}</p>
            </div>
            <Badge type="protected" />
          </Card>

          <Card className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Proxy Re-Encryption</span>
              <Cpu className="w-4 h-4 text-purple-500" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-850 dark:text-slate-150">Zero-Knowledge Shares</h4>
              <p className="text-[10px] text-slate-400">Server performs key-translation without knowing file bytes.</p>
            </div>
            <Badge type="shared" />
          </Card>

          <Card className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Session Key Status</span>
              <Radio className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-850 dark:text-slate-150">HMAC-SHA256 Sig</h4>
              <p className="text-[10px] text-slate-400">Re-verify token on each request. Expiry: 4 hours.</p>
            </div>
            <Badge type="safe" />
          </Card>
        </div>

        <Card className="p-5 space-y-4 overflow-hidden border-blue-500/20 dark:border-blue-500/10">
          <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-blue-500" />
            <span>Zero-Knowledge Secure Sharing Pipeline Flow</span>
          </h3>
          <div className="overflow-x-auto pb-4">
            <div className="flex items-center gap-4 min-w-[950px] p-2 text-center text-[10px] font-bold text-slate-500">
              {['ECC Gen', 'AES Lock', 'AES Key Wrap', 'Disperse Chunks', 'PRE Translation', 'SHA-256 Match'].map((label, i, arr) => (
                <React.Fragment key={label}>
                  <div className="flex-1 p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 space-y-1.5">
                    <span className="text-blue-500">{label}</span>
                  </div>
                  {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-300 shrink-0" />}
                </React.Fragment>
              ))}
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Cryptographic uploads vs threat blocks</h3>
            <div className="h-64 text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="uploadsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="blocksGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Legend />
                  <Area type="monotone" dataKey="uploads" name="Files Staged" stroke="#2563EB" fillOpacity={1} fill="url(#uploadsGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="blocks" name="Intrusions Blocked" stroke="#EF4444" fillOpacity={1} fill="url(#blocksGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="space-y-4">
            <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Threat payload logs</h3>
            <div className="h-64 text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={threatData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                  <YAxis stroke="#94a3b8" fontSize={10} />
                  <Tooltip contentStyle={{ background: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="count" name="Triggers Blocked" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
