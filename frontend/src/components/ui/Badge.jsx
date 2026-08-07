import React from 'react';
import { Shield, ShieldAlert, ShieldCheck, Share2, Ban, Eye } from 'lucide-react';

export const Badge = ({ type }) => {
  const getBadgeConfig = () => {
    switch (type.toLowerCase()) {
      case 'encrypted':
        return {
          label: 'Encrypted',
          color: 'bg-blue-500/10 text-blue-500 border-blue-500/20 dark:bg-blue-500/20 dark:text-blue-400 dark:border-blue-500/30',
          icon: ShieldCheck
        };
      case 'verified':
        return {
          label: 'Verified',
          color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30',
          icon: Shield
        };
      case 'protected':
        return {
          label: 'Protected',
          color: 'bg-sky-500/10 text-sky-500 border-sky-500/20 dark:bg-sky-500/20 dark:text-sky-400 dark:border-sky-500/30',
          icon: ShieldCheck
        };
      case 'shared':
        return {
          label: 'Shared',
          color: 'bg-purple-500/10 text-purple-500 border-purple-500/20 dark:bg-purple-500/20 dark:text-purple-400 dark:border-purple-500/30',
          icon: Share2
        };
      case 'revoked':
        return {
          label: 'Access Revoked',
          color: 'bg-amber-500/10 text-amber-500 border-amber-500/20 dark:bg-amber-500/20 dark:text-amber-400 dark:border-amber-500/30',
          icon: Ban
        };
      case 'threat detected':
      case 'threat':
        return {
          label: 'Threat Detected',
          color: 'bg-red-500/10 text-red-500 border-red-500/20 dark:bg-red-500/20 dark:text-red-400 dark:border-red-500/30 animate-pulse',
          icon: ShieldAlert
        };
      case 'safe':
        return {
          label: 'System Safe',
          color: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 dark:bg-emerald-500/20 dark:text-emerald-400 dark:border-emerald-500/30',
          icon: ShieldCheck
        };
      default:
        return {
          label: type,
          color: 'bg-slate-500/10 text-slate-500 border-slate-500/20 dark:bg-slate-500/20 dark:text-slate-400 dark:border-slate-500/30',
          icon: Eye
        };
    }
  };

  const config = getBadgeConfig();
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${config.color}`}>
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
};
