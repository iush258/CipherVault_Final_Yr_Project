'use client';

import React, { useState } from 'react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { 
  Terminal, 
  Users, 
  ShieldAlert, 
  Database, 
  Key,
  ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export const Admin = () => {
  const [users, setUsers] = useState([
    { id: 'usr-1', name: 'Alice Crypt', email: 'alice@ciphervault.io', role: 'Admin', status: 'Active' },
    { id: 'usr-2', name: 'Bob Keys', email: 'bob@ciphervault.io', role: 'User', status: 'Active' },
    { id: 'usr-3', name: 'Charlie Node', email: 'charlie@ciphervault.io', role: 'User', status: 'Suspended' }
  ]);

  const toggleRole = (userId) => {
    setUsers(prev => prev.map(u => {
      if (u.id === userId) {
        const nextRole = u.role === 'Admin' ? 'User' : 'Admin';
        toast.success(`Role for ${u.name} rotated to ${nextRole}`);
        return { ...u, role: nextRole };
      }
      return u;
    }));
  };

  const handleAuditReset = () => {
    toast.success('Admin audit trails flushed.');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-blue-500" />
            <span>Admin Control Console</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor infrastructure usage metrics, user keys, and firewalls.
          </p>
        </div>

        {/* Top metrics grids */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-450 font-bold block uppercase">Cloud Storage Allocated</span>
              <span className="text-xl font-bold text-slate-800 dark:text-slate-150">14.8 GB / 50 GB</span>
            </div>
            <Database className="w-8 h-8 text-blue-500/20" />
          </Card>

          <Card className="flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-450 font-bold block uppercase">Total Anchored Clients</span>
              <span className="text-xl font-bold text-slate-800 dark:text-slate-150">{users.length} Nodes</span>
            </div>
            <Users className="w-8 h-8 text-indigo-500/20" />
          </Card>

          <Card className="flex justify-between items-center">
            <div>
              <span className="text-[10px] text-slate-450 font-bold block uppercase">System Security Status</span>
              <span className="text-xl font-bold text-emerald-500">OPTIMAL</span>
            </div>
            <ShieldCheck className="w-8 h-8 text-emerald-500/20" />
          </Card>
        </div>

        {/* User Management Table */}
        <Card className="space-y-4">
          <h3 className="text-xs font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <Users className="w-4.5 h-4.5 text-blue-500" />
            <span>User Directory</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800/80 text-slate-500">
                  <th className="p-3">User</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                    <td className="p-3">
                      <div className="font-semibold text-slate-800 dark:text-slate-200">{u.name}</div>
                      <span className="text-[10px] text-slate-400 block">{u.email}</span>
                    </td>
                    <td className="p-3">
                      <Badge type={u.role} />
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        u.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-500/10 text-slate-500'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => toggleRole(u.id)}>
                        Toggle Role
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

      </div>
    </DashboardLayout>
  );
};
