'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { 
  Settings as SettingsIcon, 
  Lock, 
  Bell, 
  Database, 
  Moon, 
  Sun,
  ShieldCheck,
  Ban,
  Clock
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Settings = () => {
  const [mfa, setMfa] = useState(true);
  const [shareNotify, setShareNotify] = useState(true);
  const [threatNotify, setThreatNotify] = useState(true);
  
  const handleSave = () => {
    toast.success('Configuration parameters updated.');
  };

  const handleRevokeAllSessions = () => {
    toast.success('All other active browser sessions revoked.');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Vault Settings</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Configure system themes, notification triggers, and client-side encryption parameters.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left panel: Preferences & Notifications */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Preferences card */}
            <Card className="p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Bell className="w-4 h-4 text-blue-500" />
                <span>Notification preferences</span>
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-800 dark:text-slate-200">Alert on sharing requests</h4>
                    <p className="text-[10px] text-slate-400">Receive system alert when users grant you access</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={shareNotify} 
                    onChange={() => setShareNotify(!shareNotify)} 
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/60">
                  <div>
                    <h4 className="font-semibold text-slate-800 dark:text-slate-200">WAF Threat alerts</h4>
                    <p className="text-[10px] text-slate-400">Dispatch immediate notifications on SQLi blocks or honeypot triggers</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={threatNotify} 
                    onChange={() => setThreatNotify(!threatNotify)} 
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>
              </div>
            </Card>

            {/* Cloud settings */}
            <Card className="p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-500" />
                <span>Custom Cloud Storage Buckets</span>
              </h3>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="AWS S3 Bucket Reference" 
                    placeholder="secure-vault-prod" 
                  />
                  <Input 
                    label="Region Endpoint" 
                    placeholder="us-east-1" 
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button size="sm" onClick={handleSave}>Bind Bucket</Button>
                </div>
              </div>
            </Card>

          </div>

          {/* Right panel: Security operations */}
          <div className="space-y-6">
            
            {/* Rotate Keys / Password */}
            <Card className="p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Lock className="w-4 h-4 text-red-500" />
                <span>Key Rotation & Passphrase</span>
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold text-slate-800 dark:text-slate-200">Two-Factor Authentication</h4>
                    <p className="text-[10px] text-slate-400">Require MFA verification on session establishment</p>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={mfa} 
                    onChange={() => setMfa(!mfa)} 
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/60">
                  <Button size="sm" variant="danger" className="w-full" onClick={handleRevokeAllSessions}>
                    Revoke All Other Sessions
                  </Button>
                </div>
              </div>
            </Card>

            {/* Session audit logs */}
            <Card className="p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Active Vault Sessions</span>
              </h3>

              <div className="space-y-3.5 text-xs text-slate-500">
                <div className="pb-2 border-b border-slate-100 dark:border-slate-800/60 flex justify-between">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-250 block">Chrome (125.0.0) - CURRENT</span>
                    <span className="text-[10px] text-slate-400">IP: 185.220.101.4</span>
                  </div>
                  <span className="text-emerald-500 font-bold">Active</span>
                </div>
                <div className="flex justify-between">
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-250 block">Firefox (120.4.1)</span>
                    <span className="text-[10px] text-slate-400">IP: 109.123.4.92</span>
                  </div>
                  <span className="text-slate-400">1 day ago</span>
                </div>
              </div>
            </Card>

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};
