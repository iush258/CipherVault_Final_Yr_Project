'use client';
import React, { createContext, useContext, useState } from 'react';

const FileContext = createContext();

const initialFiles = [
  {
    id: 'file-1',
    name: 'Tax_Return_2025_Encrypted.pdf',
    size: 2450000, // 2.45 MB
    type: 'pdf',
    uploadDate: '2026-07-28',
    algorithm: 'AES-256-GCM',
    hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    cloudProvider: 'AWS S3 (KMS Secured)',
    owner: 'ME',
    sharedWith: [{ email: 'finance@startup.co', permission: 'Read Only', sharedOn: '2026-07-29' }],
    status: 'Shared'
  },
  {
    id: 'file-2',
    name: 'Product_Roadmap_Q3.key',
    size: 15400000, // 15.4 MB
    type: 'presentation',
    uploadDate: '2026-08-01',
    algorithm: 'ChaCha20-Poly1305',
    hash: '8f92d4b29c9ef8152c7e0c44298fc1c149afbf4c8996fb92427ae41e4649b934',
    cloudProvider: 'Proton Encrypted Vault',
    owner: 'ME',
    sharedWith: [],
    status: 'Encrypted'
  },
  {
    id: 'file-3',
    name: 'Database_Backup_Production.sql.gpg',
    size: 124500000, // 124.5 MB
    type: 'database',
    uploadDate: '2026-08-03',
    algorithm: 'AES-256-GCM',
    hash: '5991b7852b855e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495',
    cloudProvider: 'Storj Decentralized Storage',
    owner: 'ME',
    sharedWith: [],
    status: 'Protected'
  },
  {
    id: 'file-4',
    name: 'private_ecc_signing_keys.pem',
    size: 1024, // 1 KB
    type: 'key',
    uploadDate: '2026-08-04',
    algorithm: 'ECC-Secp256k1',
    hash: 'ca495991b7852b855e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934',
    cloudProvider: 'Local Only (Zero-Knowledge)',
    owner: 'ME',
    sharedWith: [],
    status: 'Protected'
  },
  {
    id: 'file-5',
    name: 'Pitch_Deck_V3_Final.pdf',
    size: 4800000,
    type: 'pdf',
    uploadDate: '2026-07-15',
    algorithm: 'AES-256-GCM',
    hash: '27ae41e4649b934ca495991b7852b855e3b0c44298fc1c149afbf4c8996fb924',
    cloudProvider: 'Cloudflare R2 + KMS',
    owner: 'investor@sequoia.com',
    sharedWith: [{ email: 'ME', permission: 'Download', sharedOn: '2026-07-20' }],
    status: 'Shared'
  }
];

const initialActivities = [
  { id: 'act-1', type: 'upload', fileName: 'Database_Backup_Production.sql.gpg', user: 'You', time: '2 hours ago', ip: '185.220.101.4' },
  { id: 'act-2', type: 'share', fileName: 'Tax_Return_2025_Encrypted.pdf', user: 'You', time: '1 day ago', ip: '185.220.101.4', details: 'Shared with finance@startup.co' },
  { id: 'act-3', type: 'download', fileName: 'Pitch_Deck_V3_Final.pdf', user: 'You', time: '2 days ago', ip: '109.123.4.92' },
  { id: 'act-4', type: 'revoke', fileName: 'API_Keys_Prod.json', user: 'You', time: '3 days ago', ip: '185.220.101.4', details: 'Revoked access for demo-user@ciphervault.io' }
];

export const FileProvider = ({ children }) => {
  const [files, setFiles] = useState(initialFiles);
  const [activities, setActivities] = useState(initialActivities);
  const [isGridView, setIsGridView] = useState(false);

  const addFile = (newFile) => {
    setFiles((prev) => [newFile, ...prev]);
    // Log activity
    const newAct = {
      id: `act-${Date.now()}`,
      type: 'upload',
      fileName: newFile.name,
      user: 'You',
      time: 'Just now',
      ip: '185.220.101.4'
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  const deleteFile = (id) => {
    const fileToDelete = files.find(f => f.id === id);
    if (!fileToDelete) return;
    
    setFiles((prev) => prev.filter((f) => f.id !== id));
    // Log activity
    const newAct = {
      id: `act-${Date.now()}`,
      type: 'delete',
      fileName: fileToDelete.name,
      user: 'You',
      time: 'Just now',
      ip: '185.220.101.4'
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  const renameFile = (id, newName) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const oldName = f.name;
          // preserve extension
          const ext = oldName.includes('.') ? oldName.substring(oldName.lastIndexOf('.')) : '';
          const nameWithExt = newName.endsWith(ext) ? newName : `${newName}${ext}`;
          return { ...f, name: nameWithExt };
        }
        return f;
      })
    );
  };

  const shareFile = (id, recipientEmail, permission) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const alreadyShared = f.sharedWith.some((s) => s.email === recipientEmail);
          const sharedList = alreadyShared
            ? f.sharedWith.map(s => s.email === recipientEmail ? { ...s, permission } : s)
            : [...f.sharedWith, { email: recipientEmail, permission, sharedOn: new Date().toISOString().split('T')[0] }];
          return { ...f, sharedWith: sharedList, status: 'Shared' };
        }
        return f;
      })
    );

    const targetFile = files.find(f => f.id === id);
    const newAct = {
      id: `act-${Date.now()}`,
      type: 'share',
      fileName: targetFile?.name || 'File',
      user: 'You',
      time: 'Just now',
      ip: '185.220.101.4',
      details: `Shared with ${recipientEmail} (${permission})`
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  const revokeShare = (id, recipientEmail) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id === id) {
          const sharedList = f.sharedWith.filter((s) => s.email !== recipientEmail);
          return { ...f, sharedWith: sharedList, status: sharedList.length > 0 ? 'Shared' : 'Encrypted' };
        }
        return f;
      })
    );

    const targetFile = files.find(f => f.id === id);
    const newAct = {
      id: `act-${Date.now()}`,
      type: 'revoke',
      fileName: targetFile?.name || 'File',
      user: 'You',
      time: 'Just now',
      ip: '185.220.101.4',
      details: `Revoked access for ${recipientEmail}`
    };
    setActivities((prev) => [newAct, ...prev]);
  };

  return (
    <FileContext.Provider
      value={{
        files,
        setFiles,
        activities,
        isGridView,
        setIsGridView,
        addFile,
        deleteFile,
        renameFile,
        shareFile,
        revokeShare
      }}
    >
      {children}
    </FileContext.Provider>
  );
};

export const useFiles = () => useContext(FileContext);
