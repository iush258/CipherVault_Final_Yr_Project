'use client';

import React from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useFiles } from '../../context/FileContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { 
  FileText, 
  Share2, 
  UploadCloud, 
  ShieldAlert, 
  ArrowUpRight, 
  ShieldCheck, 
  HardDrive, 
  Activity,
  ChevronRight,
  Database,
  Lock
} from 'lucide-react';

export const Dashboard = () => {
  const { user, securityScore } = useAuth();
  const { files, activities } = useFiles();

  const totalStorageLimit = 500 * 1024 * 1024; // 500MB
  const totalUsed = files.reduce((acc, f) => acc + (f.size || 0), 0);
  const percentage = Math.min(100, Math.round((totalUsed / totalStorageLimit) * 100));

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf': return '📄';
      case 'presentation': return '📊';
      case 'database': return '💾';
      case 'key': return '🔑';
      default: return '📁';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Welcome Grid Banner */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight">Welcome to your secure enclave, {user?.name || 'Operator'}</h1>
            <p className="text-xs text-blue-100">
              Session is encrypted. Local ECC Keys are loaded and validated.
            </p>
          </div>
          <div className="flex gap-2">
            <Link href="/upload">
              <Button size="sm" variant="secondary" icon={UploadCloud} className="bg-white hover:bg-blue-50 text-blue-600">
                Upload File
              </Button>
            </Link>
            <Link href="/security">
              <Button size="sm" variant="outline" className="border-blue-300 hover:bg-blue-700 text-white">
                Audits
              </Button>
            </Link>
          </div>
        </div>

        {/* Top 3 metrics cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Storage Limit */}
          <Card className="flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Vault Capacity</span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {formatSize(totalUsed)}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                <HardDrive className="w-5 h-5" />
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full bg-blue-600 transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] text-slate-400 font-semibold">
                <span>{percentage}% Used</span>
                <span>{formatSize(totalStorageLimit)} Max</span>
              </div>
            </div>
          </Card>

          {/* Card 2: Security score */}
          <Card className="flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Security Index</span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {securityScore}/100
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Badge type="safe" />
              <Link href="/ids" className="text-[10px] font-semibold text-blue-500 hover:underline flex items-center gap-0.5">
                Check Threat Log <ArrowUpRight className="w-3 h-3" />
              </Link>
            </div>
          </Card>

          {/* Card 3: Encrypted Anchors count */}
          <Card className="flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">Active Encrypted Files</span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {files.length} Files
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                <Lock className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              // ✅ New Version (Safe)
              <span>{files.filter(f => f.sharedWith?.length > 0).length} Shared Vaults</span>              <Link href="/files" className="text-blue-500 font-bold hover:underline">
                View Explorer
              </Link>
            </div>
          </Card>

        </div>

        {/* Explorer preview and Live activities split */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Recent Files Table */}
          <Card className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Database className="w-4.5 h-4.5 text-blue-500" />
                <span>Recently Cryptographed Files</span>
              </h3>
              <Link href="/files" className="text-xs text-blue-500 font-semibold hover:underline flex items-center gap-0.5">
                View all <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-400 font-semibold">
                    <th className="pb-2.5">Name</th>
                    <th className="pb-2.5">Status</th>
                    <th className="pb-2.5">Provider</th>
                    <th className="pb-2.5 text-right">Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {files.slice(0, 4).map((file) => (
                    <tr key={file.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="py-3 font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2 max-w-[200px] truncate">
                        <span>{getFileIcon(file.type)}</span>
                        <span className="truncate">{file.name}</span>
                      </td>
                      <td className="py-3">
                        <Badge type={file.status} />
                      </td>
                      <td className="py-3 text-slate-500 dark:text-slate-400">{file.cloudProvider}</td>
                      <td className="py-3 text-right text-slate-500 dark:text-slate-400">
                        {formatSize(file.size)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Activity Logs widget */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Activity className="w-4.5 h-4.5 text-blue-500" />
              <span>Real-Time Audit Logs</span>
            </h3>

            <div className="space-y-3.5">
              {activities.slice(0, 4).map((act) => (
                <div key={act.id} className="flex gap-2.5 items-start">
                  <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 text-xs ${
                    act.type === 'upload' ? 'bg-blue-500/10 text-blue-500' :
                    act.type === 'share' ? 'bg-purple-500/10 text-purple-500' :
                    act.type === 'revoke' ? 'bg-amber-500/10 text-amber-500' :
                    'bg-slate-500/10 text-slate-500'
                  }`}>
                    {act.type === 'upload' ? 'U' : act.type === 'share' ? 'S' : act.type === 'revoke' ? 'R' : 'D'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {act.type === 'upload' ? 'Encrypted file uploaded' : 
                       act.type === 'share' ? 'Granted re-encryption access' :
                       act.type === 'revoke' ? 'Revoked credentials' : 'Downloaded file'}
                    </p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 block truncate">{act.fileName}</span>
                    <div className="flex gap-2 text-[9px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium">
                      <span>{act.time}</span>
                      <span>•</span>
                      <span>IP {act.ip}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

        </div>

      </div>
    </DashboardLayout>
  );
};

