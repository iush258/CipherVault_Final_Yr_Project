'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { useFiles } from '../../context/FileContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { authenticatedFetch } from '../../services/api';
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
  const { user } = useAuth();
  const { files, activities } = useFiles();
  const [idsDashboard, setIdsDashboard] = useState(null);
  const [idsLoading, setIdsLoading] = useState(true);
  const [idsError, setIdsError] = useState('');

  useEffect(() => {
    let active = true;

    const loadIdsDashboard = async () => {
      try {
        const response = await authenticatedFetch('/ids/me');
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
          throw new Error(result.detail || `Could not load security activity (${response.status}).`);
        }
        if (active) setIdsDashboard(result);
      } catch (error) {
        if (active) setIdsError(error.message || 'Could not load security activity.');
      } finally {
        if (active) setIdsLoading(false);
      }
    };

    loadIdsDashboard();
    return () => {
      active = false;
    };
  }, []);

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
            <Link href="/ids">
              <Button size="sm" variant="outline" className="border-blue-300 hover:bg-blue-700 text-white">
                IDS Monitor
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

          {/* Card 2: Account-specific IDS status */}
          <Card className="flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">High-Severity IDS Events</span>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                  {idsLoading ? '…' : idsDashboard?.metrics?.highSeverityEvents ?? 0}
                </h3>
              </div>
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                <ShieldCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <Link href="/ids" className="text-[10px] font-semibold text-blue-500 hover:underline flex items-center gap-0.5">
                Review IDS events <ArrowUpRight className="w-3 h-3" />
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

        {/* Account-scoped IDS activity */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-blue-500" />
                My Security Activity
              </h2>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1">
                Account-related IDS events from the last {idsDashboard?.periodDays || 30} days
              </p>
            </div>
            <Link href="/ids" className="text-[10px] font-semibold text-blue-500 hover:underline">
              Open IDS Monitor
            </Link>
          </div>

          {idsLoading ? (
            <Card className="p-5 text-xs text-slate-500">Loading your security activity…</Card>
          ) : idsError ? (
            <Card className="p-5 text-xs text-amber-600 dark:text-amber-400">{idsError}</Card>
          ) : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
                {[
                  ['Events', idsDashboard?.metrics?.securityEvents ?? 0],
                  ['Failed logins', idsDashboard?.metrics?.failedLogins ?? 0],
                  ['OTP events', idsDashboard?.metrics?.otpEvents ?? 0],
                  ['Share denials', idsDashboard?.metrics?.shareDenials ?? 0],
                  ['Integrity alerts', idsDashboard?.metrics?.integrityAlerts ?? 0],
                  ['High severity', idsDashboard?.metrics?.highSeverityEvents ?? 0],
                ].map(([label, value]) => (
                  <Card key={label} className="p-3 space-y-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">{label}</span>
                    <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{value}</div>
                  </Card>
                ))}
              </div>

              <Card className="p-4 space-y-3">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100">Recent account events</h3>
                {idsDashboard?.events?.length ? (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {idsDashboard.events.map((event) => (
                      <div key={event.id} className="py-2.5 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-slate-800 dark:text-slate-200">
                              {event.eventType.replaceAll('_', ' ')}
                            </span>
                            <span className={`text-[9px] uppercase font-bold ${
                              event.severity === 'critical' || event.severity === 'high'
                                ? 'text-red-500'
                                : event.severity === 'medium'
                                  ? 'text-amber-500'
                                  : 'text-slate-400'
                            }`}>
                              {event.severity}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate">{event.details}</p>
                        </div>
                        <time className="shrink-0 text-[9px] text-slate-400">
                          {event.createdAt ? new Date(event.createdAt).toLocaleString() : ''}
                        </time>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[10px] text-slate-500">No account-related IDS events in this period.</p>
                )}
              </Card>
            </>
          )}
        </section>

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

