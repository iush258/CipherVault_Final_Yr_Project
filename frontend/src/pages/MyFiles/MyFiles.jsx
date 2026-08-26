"use client";

import React, { useState, useEffect } from 'react'; // Added useEffect
import { useFiles } from '../../context/FileContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { 
  Grid, 
  List, 
  Search, 
  Trash2, 
  Download, 
  Edit3, 
  Info,
  X,
  Lock,
  Database,
  Folder,
  FolderPlus,
  RefreshCw
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  decryptFile,
  importKeyFromBase64,
  base64ToBuffer,
  computeDigest,
  downloadDecryptedFile,
} from '../../services/crypto_service';
import { vaultApi } from '../../services/api';

export const MyFiles = () => {
  // 1. Get setFiles from context to update the global list
  const { files, setFiles, isGridView, setIsGridView } = useFiles();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortField, setSortField] = useState('uploadDate');
  const [sortOrder, setSortOrder] = useState('desc');
  
  const [activeFile, setActiveFile] = useState(null);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [showDetailDrawer, setShowDetailDrawer] = useState(false);
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [folderName, setFolderName] = useState('');
  const [creatingFolder, setCreatingFolder] = useState(false);

  const types = ['all', 'pdf', 'presentation', 'database', 'key'];

  // ─── NEW: FETCH FILES FROM BACKEND ───────────────────────────────────────
 const mapBackendFile = (file) => ({
    id: file.id,
    name: file.filename,
    size: file.size,
    type: file.filename.split('.').pop()?.toLowerCase() || 'bin',
    uploadDate: new Date(file.created_at).toISOString().split('T')[0],
    algorithm: 'AES-256-GCM',
    hash: file.checksum,
    mimeType: file.mime_type,
    cloudProvider: `${file.bucket} (MinIO)`,
    status: 'Encrypted',
    sharedWith: [],
  });

 const fetchRealFiles = async (folderId = selectedFolder?.id) => {
  try {
    const data = folderId === null || folderId === undefined
      ? await vaultApi.listFiles()
      : await vaultApi.listFilesInFolder(folderId);
    setFiles(data.map(mapBackendFile));
  } catch (err) {
    console.error("Error loading files:", err);
    toast.error("Failed to sync with secure vault.");
  }
};
  const fetchFolders = async () => {
    try {
      setFolders(await vaultApi.listFolders());
    } catch (err) {
      console.error('Error loading folders:', err);
      toast.error('Failed to load folders.');
    }
  };
  useEffect(() => {
    fetchRealFiles();
    fetchFolders();
  }, []);
  // ─────────────────────────────────────────────────────────────────────────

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

  const filteredFiles = files
    .filter(f => f.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .filter(f => filterType === 'all' ? true : f.type === filterType)
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'name') comparison = a.name.localeCompare(b.name);
      if (sortField === 'size') comparison = a.size - b.size;
      if (sortField === 'uploadDate') comparison = new Date(a.uploadDate) - new Date(b.uploadDate);
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleDownload = async (file) => {
    // Keys remain client-side for zero-knowledge storage. sessionStorage is
    // retained for older uploads; localStorage survives a browser restart.
    const sessionKey = `key_${file.id}`;
    const persistentKey = `ciphervault_key_${file.id}`;
    const vaultRaw = sessionStorage.getItem(sessionKey) || localStorage.getItem(persistentKey);
    
    if (!vaultRaw) {
      toast.error("Decryption key is not available on this device. Files uploaded before this update must be uploaded again or restored from their original key backup.");
      return;
    }

    // Migrate a key created by an earlier version while that tab is still open.
    if (!localStorage.getItem(persistentKey)) localStorage.setItem(persistentKey, vaultRaw);

    try {
      toast.loading('Initializing Decryption...', { id: 'down' });
      
      // 1. Fetch encrypted bytes from MinIO (via Backend)
      // Note: You might need to create a GET /files/{id}/download endpoint on backend
      const response = await vaultApi.downloadFile(file.id);
      const encryptedBuffer = response.data;

      const { ivB64, keyB64 } = JSON.parse(vaultRaw);
      const key = await importKeyFromBase64(keyB64);
      const iv = new Uint8Array(base64ToBuffer(ivB64));
      
      // 2. Decrypt locally
      const plaintext = await decryptFile(encryptedBuffer, iv, key);
      
      downloadDecryptedFile(plaintext, file.name, file.mimeType);
      toast.success(`Integrity Verified. Downloaded: ${file.name}`, { id: 'down' });
    } catch (err) {
      toast.error(`Decryption failed: ${err.message}`, { id: 'down' });
    }
  };

  // NEW: Updated Delete to talk to Backend
 const handleDelete = async (id) => {
    // 1. Ask for confirmation (Safety first!)
    if (!confirm("Are you sure you want to purge this resource from the vault?")) return;

    try {
      // 2. Call the Backend DELETE endpoint
      await vaultApi.deleteFile(id);
        // 3. Update the UI immediately without refreshing the page
        // We filter out the deleted file from the local 'files' state
        setFiles(files.filter(f => f.id !== id));
        
      toast.success('Resource successfully purged.');
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Network error: Could not reach the vault.");
    }
  };

  const triggerRename = (file) => {
    setActiveFile(file);
    setNewName(file.name.substring(0, file.name.lastIndexOf('.')) || file.name);
    setShowRenameModal(true);
  };

  const saveRename = async () => {
    if (!activeFile || !newName.trim()) return;
    try {
      // The backend update endpoint replaces the encrypted blob and metadata.
      // Reusing the encrypted bytes lets us safely rename without decrypting.
      const downloaded = await vaultApi.downloadFile(activeFile.id);
      const extension = activeFile.name.includes('.') ? activeFile.name.slice(activeFile.name.lastIndexOf('.')) : '';
      const filename = newName.trim().endsWith(extension) ? newName.trim() : `${newName.trim()}${extension}`;
      const formData = new FormData();
      formData.append('file', new Blob([downloaded.data], { type: 'application/octet-stream' }), filename);
      const updated = await vaultApi.replaceFile(activeFile.id, formData);
      setFiles((current) => current.map((file) => file.id === activeFile.id ? mapBackendFile(updated) : file));
      setActiveFile(mapBackendFile(updated));
      setShowRenameModal(false);
      toast.success('File name updated.');
    } catch (err) {
      console.error('Rename error:', err);
      toast.error('Could not update the file name.');
    }
  };

  const handleVerify = async (file) => {
    if (!file.hash) {
      toast.error('This file has no server checksum to verify.');
      return;
    }
    try {
      toast.loading('Verifying ciphertext checksum...', { id: 'verify' });
      const response = await vaultApi.downloadFile(file.id);
      const digest = await computeDigest(response.data);
      if (digest !== file.hash) {
        toast.error('Integrity check failed: the encrypted file has changed.', { id: 'verify' });
        return;
      }
      toast.success('Integrity verified: SHA-256 checksum matches.', { id: 'verify' });
    } catch (err) {
      console.error('Integrity verification error:', err);
      toast.error('Could not verify this file.', { id: 'verify' });
    }
  };

  const selectFolder = async (folder) => {
    try {
      // Fetching the folder validates its current state before browsing it.
      if (folder) await vaultApi.getFolder(folder.id);
      setSelectedFolder(folder);
      await fetchRealFiles(folder?.id);
    } catch (err) {
      console.error('Folder selection error:', err);
      toast.error('That folder is no longer available.');
      fetchFolders();
    }
  };

  const createFolder = async () => {
    if (!folderName.trim()) return;
    setCreatingFolder(true);
    try {
      const folder = await vaultApi.createFolder({ name: folderName.trim(), parent_id: selectedFolder?.id ?? null });
      setFolderName('');
      await fetchFolders();
      await selectFolder(folder);
      toast.success('Folder created.');
    } catch (err) {
      console.error('Folder creation error:', err);
      toast.error('Could not create the folder.');
    } finally {
      setCreatingFolder(false);
    }
  };

  const removeFolder = async (folder, event) => {
    event.stopPropagation();
    if (!confirm(`Delete folder "${folder.name}" and its contents?`)) return;
    try {
      await vaultApi.deleteFolder(folder.id);
      if (selectedFolder?.id === folder.id) await selectFolder(null);
      await fetchFolders();
      toast.success('Folder deleted.');
    } catch (err) {
      console.error('Folder delete error:', err);
      toast.error('Could not delete the folder.');
    }
  };

  const openDetails = (file) => {
    setActiveFile(file);
    setShowDetailDrawer(true);
  };


  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Header Title controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Storage Vault Explorer</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage cryptographic files and credentials stored within CipherVault.
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setIsGridView(false)}
              className={`p-2 rounded-lg border transition-colors ${!isGridView ? 'bg-slate-200 border-slate-300 dark:bg-slate-800 dark:border-slate-700 text-blue-500' : 'border-slate-200 dark:border-slate-800 text-slate-400'}`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setIsGridView(true)}
              className={`p-2 rounded-lg border transition-colors ${isGridView ? 'bg-slate-200 border-slate-300 dark:bg-slate-800 dark:border-slate-700 text-blue-500' : 'border-slate-200 dark:border-slate-800 text-slate-400'}`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Folder API controls */}
        <Card className="p-4 space-y-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xs font-bold text-slate-800 dark:text-slate-100">Vault folders</h2>
              <p className="text-[10px] text-slate-400">{selectedFolder ? `Browsing ${selectedFolder.name}` : 'Browsing all files'}</p>
            </div>
            <div className="flex gap-2">
              <Input
                aria-label="Folder name"
                placeholder="New folder name"
                value={folderName}
                onChange={(event) => setFolderName(event.target.value)}
                onKeyDown={(event) => event.key === 'Enter' && createFolder()}
              />
              <Button size="sm" icon={FolderPlus} onClick={createFolder} disabled={creatingFolder || !folderName.trim()}>
                Create
              </Button>
              <button onClick={() => { fetchFolders(); fetchRealFiles(); }} className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-blue-500" title="Refresh vault">
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => selectFolder(null)} className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold ${!selectedFolder ? 'bg-blue-600 text-white border-blue-600' : 'border-slate-200 dark:border-slate-800 text-slate-500'}`}>
              All files
            </button>
            {folders.map((folder) => (
              <div key={folder.id} className={`flex items-center rounded-lg border text-[11px] ${selectedFolder?.id === folder.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30' : 'border-slate-200 dark:border-slate-800'}`}>
                <button onClick={() => selectFolder(folder)} className="flex items-center gap-1.5 px-3 py-1.5 font-bold text-slate-600 dark:text-slate-300">
                  <Folder className="w-3.5 h-3.5 text-amber-500" /> {folder.name}
                </button>
                <button onClick={(event) => removeFolder(folder, event)} className="px-2 py-1.5 text-slate-400 hover:text-red-500" title={`Delete ${folder.name}`}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Filters and Search Bar */}
        <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white dark:bg-[#0c121e] p-4 rounded-xl border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          
          {/* Search Input */}
          <div className="relative flex items-center w-full md:max-w-xs">
            <Search className="absolute left-3 w-4 h-4 text-slate-400 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 dark:border-slate-800/85 rounded-lg py-1.5 pl-9 pr-4 text-xs outline-none focus:bg-white focus:border-blue-500 dark:bg-slate-900/60 dark:text-slate-200 dark:focus:bg-slate-950 dark:focus:border-blue-500 transition-all"
            />
          </div>

          {/* Type filters pills */}
          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            {types.map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                className={`px-3 py-1.5 text-[11px] font-bold rounded-lg uppercase tracking-wider transition-all border ${
                  filterType === t 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
                    : 'bg-slate-50 border-slate-200 dark:bg-slate-900/40 dark:border-slate-800/80 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-850'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

        </div>

        {/* File Renders Grid/List */}
        {filteredFiles.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
              <Info className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">No cryptographic files matches</h3>
              <p className="text-xs text-slate-400">Try adjusting your filters or upload a new file.</p>
            </div>
          </Card>
        ) : isGridView ? (
          
          /* Grid View Layout */
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredFiles.map(file => (
              <Card key={file.id} hoverEffect className="flex flex-col justify-between h-44 p-4 relative group">
                <div className="flex justify-between items-start">
                  <span className="text-2xl">{getFileIcon(file.type)}</span>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => openDetails(file)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
                      title="Metadata"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => triggerRename(file)}
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600"
                      title="Rename"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(file.id)}
                      className="p-1 rounded hover:bg-red-500/10 text-slate-400 hover:text-red-500"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate" title={file.name}>
                    {file.name}
                  </h4>
                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <span>{formatSize(file.size)}</span>
                    <span>{file.uploadDate}</span>
                  </div>
                </div>

                <div className="mt-3.5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex justify-between items-center">
                  <Badge type={file.status} />
                  <button 
                    onClick={() => handleDownload(file)}
                    className="p-1 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>

        ) : (

          /* List View Layout */
          <Card className="p-0 overflow-hidden border-slate-200/80 dark:border-slate-800/80">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-slate-800/60 text-slate-500 font-bold bg-slate-50/50 dark:bg-slate-900/10">
                    <th className="p-3">File Name</th>
                    <th className="p-3">Security Level</th>
                    <th className="p-3">Enc Algo</th>
                    <th className="p-3">Upload Date</th>
                    <th className="p-3 text-right">Size</th>
                    <th className="p-3 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40">
                  {filteredFiles.map((file) => (
                    <tr key={file.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/10">
                      <td className="p-3 font-semibold text-slate-800 dark:text-slate-250 flex items-center gap-2 max-w-[240px] truncate">
                        <span className="text-base">{getFileIcon(file.type)}</span>
                        <span className="truncate" title={file.name}>{file.name}</span>
                      </td>
                      <td className="p-3">
                        <Badge type={file.status} />
                      </td>
                      <td className="p-3 text-slate-500 dark:text-slate-400 font-mono text-[10px]">{file.algorithm}</td>
                      <td className="p-3 text-slate-500 dark:text-slate-400">{file.uploadDate}</td>
                      <td className="p-3 text-right text-slate-500 dark:text-slate-400 font-medium">
                        {formatSize(file.size)}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-1">
                          <button 
                            onClick={() => openDetails(file)}
                            className="p-1 rounded text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700"
                            title="Metadata Details"
                          >
                            <Info className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => triggerRename(file)}
                            className="p-1 rounded text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700"
                            title="Rename Reference"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDownload(file)}
                            className="p-1 rounded text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                            title="Decrypt Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDelete(file.id)}
                            className="p-1 rounded text-slate-400 hover:bg-red-500/10 hover:text-red-500"
                            title="Delete Node"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Rename Modal */}
        {showRenameModal && activeFile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <Card className="w-full max-w-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Rename Encrypted Reference</h3>
              <Input
                label="New File Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <div className="flex gap-2 justify-end">
                <Button size="sm" variant="outline" onClick={() => setShowRenameModal(false)}>Cancel</Button>
                <Button size="sm" onClick={saveRename}>Save</Button>
              </div>
            </Card>
          </div>
        )}

        {/* Sliding Details Drawer */}
        {showDetailDrawer && activeFile && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs" onClick={() => setShowDetailDrawer(false)}></div>
            <div className="absolute inset-y-0 right-0 max-w-md w-full bg-white dark:bg-[#0c121e] border-l border-slate-200 dark:border-slate-800/80 shadow-2xl flex flex-col p-6 space-y-6">
              
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800/60 pb-3">
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">File Metadata Profile</h3>
                <button onClick={() => setShowDetailDrawer(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs flex-1 overflow-y-auto pr-1">
                
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Name</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 break-all">{activeFile.name}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Size</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{formatSize(activeFile.size)}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Upload Date</span>
                    <p className="font-semibold text-slate-800 dark:text-slate-200">{activeFile.uploadDate}</p>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Encryption Algorithm</span>
                  <div className="flex items-center gap-1.5 text-blue-500 font-mono">
                    <Lock className="w-3.5 h-3.5" />
                    <span>{activeFile.algorithm}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">SHA-256 Checksum</span>
                  <p className="font-mono bg-slate-50 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 p-2 rounded text-[10px] break-all select-all text-slate-600 dark:text-slate-400">
                    {activeFile.hash}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase">Cloud Storage Provider</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-indigo-500" />
                    {activeFile.cloudProvider}
                  </p>
                </div>

                {activeFile.sharedWith && activeFile.sharedWith.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase block">Sharing Ring Keys</span>
                    <div className="space-y-1.5">
                      {activeFile.sharedWith.map(s => (
                        <div key={s.email} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/30 p-2 rounded border border-slate-100 dark:border-slate-850">
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-350">{s.email}</p>
                            <span className="text-[9px] text-slate-400">{s.sharedOn}</span>
                          </div>
                          <Badge type={s.permission} />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 flex gap-2">
                <Button variant="outline" size="sm" className="w-full" onClick={() => handleVerify(activeFile)}>
                  Verify Integrity
                </Button>
                <Button size="sm" className="w-full" onClick={() => handleDownload(activeFile)}>
                  Decrypt and Download
                </Button>
              </div>

            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};
