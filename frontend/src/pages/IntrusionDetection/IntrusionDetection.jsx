'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { authenticatedFetch } from '../../services/api';
import { 
  ShieldAlert, 
  Globe, 
  Ban, 
  Activity,
  Terminal,
  Zap,
  RotateCw
} from 'lucide-react';
import toast from 'react-hot-toast';

export const IntrusionDetection = () => {
  const [stats, setStats] = useState({
    securityEvents: 0,
    failedLogins: 0,
    otpEvents: 0,
    shareDenials: 0,
    integrityAlerts: 0,
    highSeverityEvents: 0,
  });
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [ipFilter, setIpFilter] = useState('all');

  const fetchLogs = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await authenticatedFetch('/ids/me');
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(result.detail || `Could not fetch security events (${response.status}).`);
      }
      setEvents(result.events || []);
      setStats(result.metrics || {});
    } catch (e) {
      setError(e.message || 'Could not fetch security events.');
      toast.error(e.message || 'Could not fetch security events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const eventTypes = useMemo(
    () => [...new Set(events.map((event) => event.eventType))].sort(),
    [events],
  );
  const sourceIps = useMemo(
    () => [...new Set(events.map((event) => event.sourceIp).filter(Boolean))].sort(),
    [events],
  );
  const visibleEvents = useMemo(
    () => events.filter((event) =>
      (severityFilter === 'all' || event.severity === severityFilter)
      && (typeFilter === 'all' || event.eventType === typeFilter)
      && (ipFilter === 'all' || event.sourceIp === ipFilter)
    ),
    [events, severityFilter, typeFilter, ipFilter],
  );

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
              Security events associated with your account from the last 30 days.
            </p>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" icon={RotateCw} onClick={fetchLogs} disabled={loading}>
              Refresh Logs
            </Button>
          </div>
        </div>

        {/* Personal security counters */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
          
          <Card className="p-4 space-y-1.5 border-red-500/20 bg-red-500/5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">Security Events</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.securityEvents}</span>
              <ShieldAlert className="w-4.5 h-4.5 text-red-500" />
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
            <span className="text-[9px] text-slate-500 font-bold uppercase block">OTP Events</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.otpEvents}</span>
              <Activity className="w-4.5 h-4.5 text-blue-500" />
            </div>
          </Card>

          <Card className="p-4 space-y-1.5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">Share Denials</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.shareDenials}</span>
              <Ban className="w-4.5 h-4.5 text-purple-500" />
            </div>
          </Card>

          <Card className="p-4 space-y-1.5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">Integrity Alerts</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.integrityAlerts}</span>
              <Globe className="w-4.5 h-4.5 text-sky-500" />
            </div>
          </Card>

          <Card className="p-4 space-y-1.5">
            <span className="text-[9px] text-slate-500 font-bold uppercase block">High Severity</span>
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100">{stats.highSeverityEvents}</span>
              <Activity className="w-4.5 h-4.5 text-red-500" />
            </div>
          </Card>

        </div>

        {/* Account-scoped event stream */}
        <Card className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Terminal className="w-4.5 h-4.5 text-red-500" />
              <span>Recent Account Events</span>
            </h3>
            <div className="flex flex-wrap gap-2 sm:justify-end">
              <select
                className="min-w-0 flex-1 sm:flex-none rounded border border-slate-200 bg-white px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                value={severityFilter}
                onChange={(event) => setSeverityFilter(event.target.value)}
                aria-label="Filter by severity"
              >
                <option value="all">All severities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
              <select
                className="min-w-0 flex-1 sm:flex-none sm:max-w-48 rounded border border-slate-200 bg-white px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                value={typeFilter}
                onChange={(event) => setTypeFilter(event.target.value)}
                aria-label="Filter by event type"
              >
                <option value="all">All event types</option>
                {eventTypes.map((eventType) => (
                  <option key={eventType} value={eventType}>{eventType.replaceAll('_', ' ')}</option>
                ))}
              </select>
              <select
                className="min-w-0 flex-1 sm:flex-none sm:max-w-40 rounded border border-slate-200 bg-white px-2 py-2 text-xs dark:border-slate-700 dark:bg-slate-900"
                value={ipFilter}
                onChange={(event) => setIpFilter(event.target.value)}
                aria-label="Filter by source IP"
              >
                <option value="all">All source IPs</option>
                {sourceIps.map((sourceIp) => (
                  <option key={sourceIp} value={sourceIp}>{sourceIp}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-500">
                  <th className="p-3">Severity</th>
                  <th className="p-3">Attack Vector</th>
                  <th className="p-3">Source IP</th>
                  <th className="p-3">Log Details</th>
                  <th className="p-3 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {loading ? (
                  <tr><td colSpan="5" className="p-6 text-center text-slate-500">Loading your events…</td></tr>
                ) : error ? (
                  <tr><td colSpan="5" className="p-6 text-center text-amber-600">{error}</td></tr>
                ) : visibleEvents.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="p-6 text-center text-slate-500 text-xs">
                      No matching account events were found in the last 30 days.
                    </td>
                  </tr>
                ) : (
                  visibleEvents.map(ev => (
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
                      <td className="p-3 text-slate-800 dark:text-slate-200 font-semibold">{ev.eventType.replaceAll('_', ' ')}</td>
                      <td className="p-3 text-slate-500 dark:text-slate-400">{ev.sourceIp || '—'}</td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 font-normal leading-normal">{ev.details}</td>
                      <td className="p-3 text-right text-slate-400">{ev.createdAt ? new Date(ev.createdAt).toLocaleString() : ''}</td>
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
