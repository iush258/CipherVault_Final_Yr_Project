'use client';

import React, { useState } from 'react';
import { useFiles } from '../../context/FileContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { 
  Share2, 
  Download, 
  Trash2, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  Ban,
  Lock,
  Globe
} from 'lucide-react';
import toast from 'react-hot-toast';

export const SharedFiles = () => {
  const { files, revokeShare } = useFiles();
  const [activeTab, setActiveTab] = useState('incoming'); // incoming or outgoing

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  // Files shared WITH you (owner !== ME)
  const incomingFiles = files.filter(f => f.owner !== 'ME');

  // Files you shared with OTHERS (owner === ME and sharedWith.length > 0)
  const outgoingFiles = files.filter(f => f.owner === 'ME' && f.sharedWith.length > 0);

  const handleDownload = (file) => {
    toast.loading('Decrypting re-encrypted payload...', { id: 'down' });
    setTimeout(() => {
      toast.success(`Success! Decrypted with your private key: ${file.name}`, { id: 'down' });
    }, 1000);
  };

  const handleRevoke = (fileId, email) => {
    revokeShare(fileId, email);
    toast.success(`Revoked all sharing keys for: ${email}`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Title */}
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Cryptographic Key Shares</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Control sharing rings via asymmetric Proxy Re-Encryption (PRE) parameters.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex border-b border-slate-200 dark:border-slate-850 gap-4">
          <button
            onClick={() => setActiveTab('incoming')}
            className={`py-2 px-1 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'incoming'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
            }`}
          >
            <ArrowDownLeft className="w-3.5 h-3.5" />
            <span>Shared With Me ({incomingFiles.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('outgoing')}
            className={`py-2 px-1 text-xs font-bold transition-all border-b-2 flex items-center gap-1.5 ${
              activeTab === 'outgoing'
                ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-350'
            }`}
          >
            <ArrowUpRight className="w-3.5 h-3.5" />
            <span>Shared By Me ({outgoingFiles.length})</span>
          </button>
        </div>

        {/* List Content */}
        {activeTab === 'incoming' ? (
          
          /* Incoming Shares */
          incomingFiles.length === 0 ? (
            <Card className="py-12 text-center text-slate-400 text-xs">
              No files shared with your cryptographic identity keys yet.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incomingFiles.map(file => (
                <Card key={file.id} className="p-4 flex flex-col justify-between h-40">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">Owner: {file.owner}</span>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{file.name}</h4>
                      <p className="text-[10px] text-slate-400">{formatSize(file.size)} • {file.uploadDate}</p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500 shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800/80 mt-auto">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-blue-500" />
                      <span>Re-encrypted Decryptable</span>
                    </div>
                    <Button size="sm" variant="outline" icon={Download} onClick={() => handleDownload(file)}>
                      Download
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )

        ) : (
          
          /* Outgoing Shares */
          outgoingFiles.length === 0 ? (
            <Card className="py-12 text-center text-slate-400 text-xs">
              You haven't shared access to any local encrypted files yet.
            </Card>
          ) : (
            <div className="space-y-4">
              {outgoingFiles.map(file => (
                <Card key={file.id} className="p-4 space-y-4">
                  
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-150">{file.name}</h4>
                      <span className="text-[10px] text-slate-400">Total Shares: {file.sharedWith.length}</span>
                    </div>
                    <Badge type={file.status} />
                  </div>

                  <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-3 text-xs">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase block">Authorized Cryptographic Recipients</span>
                    <div className="space-y-2">
                      {file.sharedWith.map(share => (
                        <div key={share.email} className="flex flex-col sm:flex-row justify-between sm:items-center bg-slate-50 dark:bg-slate-900/30 p-2.5 rounded border border-slate-100 dark:border-slate-850 gap-2 sm:gap-0">
                          <div>
                            <span className="font-semibold text-slate-850 dark:text-slate-350">{share.email}</span>
                            <div className="flex gap-2 text-[9px] text-slate-400 mt-0.5">
                              <span>Shared: {share.sharedOn}</span>
                              <span>•</span>
                              <span>Policy: {share.permission}</span>
                            </div>
                          </div>
                          <button
                            onClick={() => handleRevoke(file.id, share.email)}
                            className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1.5 font-bold self-end sm:self-auto bg-transparent border-0 outline-none"
                          >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Revoke Access</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </Card>
              ))}
            </div>
          )
        )}

      </div>
    </DashboardLayout>
  );
};
