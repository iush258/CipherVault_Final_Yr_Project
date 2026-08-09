'use client';

import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { 
  User, 
  Key, 
  HardDrive, 
  ShieldCheck, 
  Copy, 
  DownloadCloud, 
  History
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Profile = () => {
  const { user, keys, securityScore } = useAuth();

  const handleCopyKey = (keyString) => {
    navigator.clipboard.writeText(keyString);
    toast.success('ECC Public Key copied to clipboard.');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Identity Profile</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Audit your local device binding configuration and session credentials.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Profile Card Summary */}
          <Card className="flex flex-col items-center justify-between text-center p-6 space-y-4">
            <div className="space-y-3">
              <img 
                src={user?.avatarUrl} 
                alt={user?.name} 
                className="w-24 h-24 rounded-full mx-auto object-cover ring-4 ring-blue-500/20"
              />
              <div className="space-y-0.5">
                <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">{user?.name}</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
              </div>
              <Badge type={user?.role || 'User'} />
            </div>

            <div className="w-full pt-4 border-t border-slate-100 dark:border-slate-800/80 flex justify-around text-xs">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 block uppercase">Security score</span>
                <span className="font-bold text-emerald-500">{securityScore}/100</span>
              </div>
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 block uppercase">Joined</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{user?.joinedAt}</span>
              </div>
            </div>
          </Card>

          {/* Cryptographic Keyrings Config */}
          <div className="lg:col-span-2 space-y-6">
            
            <Card className="p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Key className="w-4 h-4 text-blue-500" />
                <span>Client Asymmetric Keyrings</span>
              </h3>

              <div className="space-y-3.5 text-xs">
                
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">ECC Public Key (Secp256k1)</span>
                  <div className="flex gap-2">
                    <p className="font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-850 p-2 rounded text-[10px] break-all select-all flex-1 text-slate-650 dark:text-slate-400">
                      {user?.publicKey || 'Loading keys...'}
                    </p>
                    <button 
                      onClick={() => handleCopyKey(user?.publicKey)}
                      className="p-2 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-350"
                      title="Copy Key"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">ECC Private Key Status</span>
                  <p className="font-semibold text-emerald-500 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {user?.privateKeyStatus}
                  </p>
                </div>

              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-500" />
                <span>Recent Identity Events</span>
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between items-center text-slate-500 pb-1.5 border-b border-slate-100 dark:border-slate-800/60">
                  <span>Sign-in from Firefox 125 (Windows)</span>
                  <span>10 mins ago</span>
                </div>
                <div className="flex justify-between items-center text-slate-500 pb-1.5 border-b border-slate-100 dark:border-slate-800/60">
                  <span>ECC Key Pair refreshed</span>
                  <span>1 hour ago</span>
                </div>
                <div className="flex justify-between items-center text-slate-500">
                  <span>Verification cryptomail dispatched</span>
                  <span>2 hours ago</span>
                </div>
              </div>
            </Card>

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};
