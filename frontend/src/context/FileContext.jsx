'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { authenticatedFetch } from '../services/api';

const FileContext = createContext();

export const FileProvider = ({ children }) => {
  const { user, authReady, isAuthenticated } = useAuth();
  const [files, setFiles] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isGridView, setIsGridView] = useState(false);

  useEffect(() => {
    if (!authReady) return undefined;
    if (!isAuthenticated) {
      setFiles([]);
      setActivities([]);
      return undefined;
    }

    let active = true;
    setFiles([]);
    setActivities([]);

    const loadFiles = async () => {
      try {
        const response = await authenticatedFetch('/files/');
        if (!response.ok) {
          throw new Error(`Could not load vault files (${response.status}).`);
        }

        const data = await response.json();
        if (!Array.isArray(data)) {
          throw new Error('The vault returned an invalid file list.');
        }

        const mappedFiles = data.map((file) => ({
          id: file.id,
          name: file.filename,
          size: file.size,
          type: file.filename.split('.').pop()?.toLowerCase() || 'bin',
          uploadDate: new Date(file.created_at).toISOString().split('T')[0],
          algorithm: 'AES-256-GCM',
          hash: file.checksum,
          cloudProvider: 'MinIO',
          owner: 'ME',
          status: 'Encrypted',
          sharedWith: [],
        }));

        if (active) setFiles(mappedFiles);
      } catch (error) {
        console.error('Failed to load vault files:', error);
        if (active) toast.error('Failed to sync files from the secure vault.');
      }
    };

    loadFiles();
    return () => {
      active = false;
    };
  }, [authReady, isAuthenticated, user?.id]);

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
