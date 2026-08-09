'use client';

import React, { useState, useEffect } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { mockServices } from '../../services/api';
import { 
  ShieldAlert, 
  MapPin, 
  Globe, 
  Database, 
  Ban, 
  Activity,
  Terminal,
  Server,
  Zap,
  RotateCw
} from 'lucide-react';
import toast from 'react-hot-toast';

export const IntrusionDetection = () => {
  const [stats, setStats] = useState({
    blockedIps: 184,
    failedLogins: 42,
    sqlInjections: 8,
    bruteForceAttempts: 15,
    honeypotHits: 129
  });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const logData = await mockServices.getSecurityEvents();
      const statsData = await mockServices.getIntrusionStats();
      setEvents(logData);
      setStats(statsData);
    } catch (e) {
      toast.error('Could not fetch firewall logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const clearLogs = () => {
    setEvents([]);
    toast.success('IDS Event console buffer flushed.');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-red-500" />
              <span>Intrusion Detection System (IDS)</span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live web firewall telemetry and simulated Honeypot triggers.
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" icon={RotateCw} onClick={fetchLogs} disabled={loading}>
              Refresh Logs
            </Button>
            <Button size="sm" variant="danger" icon={Ban} onClick={clearLogs}>
              Flush Log Buffer
            </Button>
          </div>
        </div>

        {/* Live Counters */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          
          <Card className="p-4 space-y-1.5 border-red-500/20 bg-red-500/5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">Blocked IPs</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.blockedIps}</span>
              <Ban className="w-4.5 h-4.5 text-red-500" />
            </div>
          </Card>

          <Card className="p-4 space-y-1.5 border-amber-500/20 bg-amber-500/5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">Failed Logins</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.failedLogins}</span>
              <Zap className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
            </div>
          </Card>

          <Card className="p-4 space-y-1.5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">SQL Injections</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.sqlInjections}</span>
              <Database className="w-4.5 h-4.5 text-blue-500" />
            </div>
          </Card>

          <Card className="p-4 space-y-1.5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">Brute Force</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.bruteForceAttempts}</span>
              <Activity className="w-4.5 h-4.5 text-purple-500" />
            </div>
          </Card>

          <Card className="p-4 space-y-1.5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">Honeypot Hits</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.honeypotHits}</span>
              <Globe className="w-4.5 h-4.5 text-sky-500" />
            </div>
          </Card>

        </div>

        {/* Timeline Log stream */}
        <Card className="space-y-4">
          <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Terminal className="w-4.5 h-4.5 text-red-500" />
            <span>IDS Event Stream (Live)</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-500">
                  <th className="p-3">Severity</th>
                  <th className="p-3">Attack Vector</th>
                  <th className="p-3">Log Details</th>
                  <th className="p-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {events.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="p-6 text-center text-slate-500 text-xs">
                      No logs captured in buffer. Web Application Firewall is reporting safe status.
                    </td>
                  </tr>
                ) : (
                  events.map(ev => (
                    <tr key={ev.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          ev.severity === 'critical' ? 'bg-red-650 text-red-100 dark:bg-red-500 dark:text-white' :
                          ev.severity === 'high' ? 'bg-red-500/10 text-red-500' :
                          ev.severity === 'medium' ? 'bg-amber-500/10 text-amber-500' :
                          'bg-slate-500/10 text-slate-500'
                        }`}>
                          {ev.severity.toUpperCase()}
                        </span>
                      </td>
                      <td className="p-3 text-slate-800 dark:text-slate-200 font-semibold">{ev.type}</td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 font-normal leading-normal">{ev.details}</td>
                      <td className="p-3 text-right text-slate-400">{ev.time}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </DashboardLayout>
  );
};
