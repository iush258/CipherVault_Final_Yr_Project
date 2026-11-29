'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  Clock,
  Download,
  Eye,
  Lock,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { useAuth } from '../../context/AuthContext';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import {
  base64ToBuffer,
  decryptFile,
  downloadDecryptedFile,
  unwrapSharedFileKey,
} from '../../services/crypto_service';
import { authenticatedFetch } from '../../services/api';

const previewMimeByExtension = {
  '.txt': 'text/plain',
  '.md': 'text/markdown',
  '.csv': 'text/csv',
  '.json': 'application/json',
  '.xml': 'application/xml',
  '.html': 'text/html',
  '.htm': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.log': 'text/plain',
  '.pdf': 'application/pdf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.bmp': 'image/bmp',
};

const rasterImageTypes = new Set([
  'image/png',
  'image/jpeg',
  'image/gif',
  'image/webp',
  'image/bmp',
]);

function resolveMimeType(mimeType, filename) {
  const normalizedType = (mimeType || '')
    .split(';')[0]
    .trim()
    .toLowerCase();
  if (normalizedType && normalizedType !== 'application/octet-stream') {
    return normalizedType;
  }

  const extension = filename.match(/\.[^.\\/]+$/)?.[0]?.toLowerCase();
  return previewMimeByExtension[extension] || 'application/octet-stream';
}

function hasExpectedSignature(bytes, mimeType) {
  const startsWith = (...signature) =>
    signature.every((byte, index) => bytes[index] === byte);

  switch (mimeType) {
    case 'application/pdf': {
      const headerLength = Math.min(bytes.length, 1024);
      for (let index = 0; index <= headerLength - 5; index += 1) {
        if (
          bytes[index] === 0x25 &&
          bytes[index + 1] === 0x50 &&
          bytes[index + 2] === 0x44 &&
          bytes[index + 3] === 0x46 &&
          bytes[index + 4] === 0x2d
        ) {
          return true;
        }
      }
      return false;
    }
    case 'image/png':
      return startsWith(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a);
    case 'image/jpeg':
      return startsWith(0xff, 0xd8, 0xff);
    case 'image/gif':
      return (
        startsWith(0x47, 0x49, 0x46, 0x38, 0x37, 0x61) ||
        startsWith(0x47, 0x49, 0x46, 0x38, 0x39, 0x61)
      );
    case 'image/webp':
      return (
        startsWith(0x52, 0x49, 0x46, 0x46) &&
        bytes[8] === 0x57 &&
        bytes[9] === 0x45 &&
        bytes[10] === 0x42 &&
        bytes[11] === 0x50
      );
    case 'image/bmp':
      return startsWith(0x42, 0x4d);
    default:
      return false;
  }
}

function decodePreviewText(bytes) {
  if (bytes.includes(0)) {
    throw new Error('This file contains binary data and cannot be previewed as text.');
  }
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('This file is not valid UTF-8 text and cannot be previewed.');
  }
}

function formatExpiry(expiresAt) {
  if (!expiresAt) return 'Expiry unavailable';
  const date = new Date(expiresAt);
  return Number.isNaN(date.getTime())
    ? 'Expiry unavailable'
    : date.toLocaleString();
}

function isExpired(expiresAt) {
  return Boolean(expiresAt && new Date(expiresAt).getTime() <= Date.now());
}

async function readJsonResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : `Request failed (${response.status}).`,
    );
  }
  return data;
}

export const SharedFiles = () => {
  const { authReady, isAuthenticated, keys, unlockKeys, user } = useAuth();
  const [activeTab, setActiveTab] = useState('incoming');
  const [incomingFiles, setIncomingFiles] = useState([]);
  const [outgoingFiles, setOutgoingFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingShareId, setDownloadingShareId] = useState(null);
  const [previewingShareId, setPreviewingShareId] = useState(null);
  const [revokingShareId, setRevokingShareId] = useState(null);
  const [pendingDecrypt, setPendingDecrypt] = useState(null);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    if (!preview?.url) return undefined;
    const objectUrl = preview.url;
    return () => URL.revokeObjectURL(objectUrl);
  }, [preview?.url]);

  useEffect(() => {
    if (!authReady) return undefined;

    if (!isAuthenticated) {
      setIncomingFiles([]);
      setOutgoingFiles([]);
      setLoading(false);
      return undefined;
    }

    let active = true;

    async function loadShares() {
      setIncomingFiles([]);
      setOutgoingFiles([]);
      setLoading(true);
      try {
        const [incomingResponse, outgoingResponse] = await Promise.all([
          authenticatedFetch('/shares/incoming'),
          authenticatedFetch('/shares/outgoing'),
        ]);
        const [incomingData, outgoingData] = await Promise.all([
          readJsonResponse(incomingResponse),
          readJsonResponse(outgoingResponse),
        ]);

        const incoming = incomingData.map((share) => ({
          shareId: share.share_id,
          fileId: share.file_id,
          name: share.filename,
          owner: share.owner_email,
          permission: share.permission,
          sharedOn: new Date(share.created_at).toLocaleDateString(),
          expiresAt: share.expires_at,
        }));

        const groupedOutgoing = new Map();
        for (const share of outgoingData) {
          if (!groupedOutgoing.has(share.file_id)) {
            groupedOutgoing.set(share.file_id, {
              fileId: share.file_id,
              name: share.filename,
              sharedWith: [],
            });
          }

          groupedOutgoing.get(share.file_id).sharedWith.push({
            shareId: share.share_id,
            email: share.recipient_email,
            permission: share.permission,
            sharedOn: new Date(share.created_at).toLocaleDateString(),
            expiresAt: share.expires_at,
          });
        }

        if (active) {
          setIncomingFiles(incoming);
          setOutgoingFiles([...groupedOutgoing.values()]);
        }
      } catch (error) {
        if (active) {
          toast.error(error.message || 'Could not load shared files.');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadShares();
    return () => {
      active = false;
    };
  }, [authReady, isAuthenticated, user?.id]);

  const handleDownload = async (share) => {
    if (share.permission !== 'download') {
      toast.error('This share does not permit downloading.');
      return;
    }

    if (!keys?.privateKey) {
      setPendingDecrypt({ action: 'download', share });
      setUnlockPassword('');
      return;
    }

    await downloadSharedFile(share, keys.privateKey);
  };

  const handlePreview = async (share) => {
    if (!keys?.privateKey) {
      setPendingDecrypt({ action: 'preview', share });
      setUnlockPassword('');
      return;
    }

    await previewSharedFile(share, keys.privateKey);
  };

  const downloadSharedFile = async (share, privateKey) => {
    const toastId = `shared-download-${share.shareId}`;
    setDownloadingShareId(share.shareId);
    toast.loading(`Decrypting ${share.name}...`, { id: toastId });

    try {
      const infoResponse = await authenticatedFetch(
        `/shares/${share.shareId}/download-info`,
      );
      const info = await readJsonResponse(infoResponse);
      const mimeType = resolveMimeType(info.mime_type, info.filename);

      const fileResponse = await authenticatedFetch(
        `/shares/${share.shareId}/download`,
      );
      if (!fileResponse.ok) {
        const errorBody = await fileResponse.json();
        throw new Error(
          typeof errorBody.detail === 'string'
            ? errorBody.detail
            : `Download failed (${fileResponse.status}).`,
        );
      }

      const ciphertext = await fileResponse.arrayBuffer();
      const fileKey = await unwrapSharedFileKey(
        info,
        privateKey,
        info.file_id,
        user.id,
      );
      const plaintext = await decryptFile(
        ciphertext,
        new Uint8Array(base64ToBuffer(info.file_encryption_iv)),
        fileKey,
      );

      downloadDecryptedFile(plaintext, info.filename, mimeType);
      toast.success(`Decrypted and downloaded ${info.filename}.`, {
        id: toastId,
      });
    } catch (error) {
      toast.error(error.message || 'Could not decrypt the shared file.', {
        id: toastId,
      });
    } finally {
      setDownloadingShareId(null);
    }
  };

  const previewSharedFile = async (share, privateKey) => {
    setPreviewingShareId(share.shareId);

    try {
      const infoResponse = await authenticatedFetch(
        `/shares/${share.shareId}/preview-info`,
      );
      const info = await readJsonResponse(infoResponse);
      const mimeType = resolveMimeType(info.mime_type, info.filename);
      const isText = mimeType.startsWith('text/')
        || mimeType === 'application/json'
        || mimeType === 'application/xml';
      const isImage = rasterImageTypes.has(mimeType);

      if (!isText && !isImage && mimeType !== 'application/pdf') {
        throw new Error(`Preview is not supported for ${mimeType || 'this file type'}.`);
      }

      const fileResponse = await authenticatedFetch(
        `/shares/${share.shareId}/preview`,
      );
      if (!fileResponse.ok) {
        const errorBody = await fileResponse.json();
        throw new Error(
          typeof errorBody.detail === 'string'
            ? errorBody.detail
            : `Preview failed (${fileResponse.status}).`,
        );
      }

      const ciphertext = await fileResponse.arrayBuffer();
      const fileKey = await unwrapSharedFileKey(
        info,
        privateKey,
        info.file_id,
        user.id,
      );
      const plaintext = await decryptFile(
        ciphertext,
        new Uint8Array(base64ToBuffer(info.file_encryption_iv)),
        fileKey,
      );
      const plaintextBytes = new Uint8Array(plaintext);

      if (isText) {
        setPreview({
          filename: info.filename,
          kind: 'text',
          text: decodePreviewText(plaintextBytes),
        });
      } else {
        if (!hasExpectedSignature(plaintextBytes, mimeType)) {
          throw new Error(
            `The decrypted file does not match its declared ${mimeType} type.`,
          );
        }
        const objectUrl = URL.createObjectURL(
          new Blob([plaintextBytes], { type: mimeType }),
        );
        setPreview({
          filename: info.filename,
          kind: isImage ? 'image' : 'pdf',
          url: objectUrl,
        });
      }
    } catch (error) {
      toast.error(error.message || 'Could not preview the shared file.');
    } finally {
      setPreviewingShareId(null);
    }
  };

  const handleUnlockAndContinue = async (event) => {
    event.preventDefault();
    if (!pendingDecrypt || !unlockPassword || unlocking) return;

    setUnlocking(true);
    try {
      const privateKey = await unlockKeys(unlockPassword);
      const request = pendingDecrypt;
      setPendingDecrypt(null);
      setUnlockPassword('');
      if (request.action === 'preview') {
        await previewSharedFile(request.share, privateKey);
      } else {
        await downloadSharedFile(request.share, privateKey);
      }
    } catch {
      toast.error('Could not unlock your private key. Check your password.');
    } finally {
      setUnlocking(false);
    }
  };

  const handleRevoke = async (shareId, email) => {
    if (revokingShareId !== null) return;

    setRevokingShareId(shareId);
    try {
      const response = await authenticatedFetch(`/shares/${shareId}`, {
        method: 'DELETE',
      });
      await readJsonResponse(response);

      setOutgoingFiles((current) =>
        current
          .map((file) => ({
            ...file,
            sharedWith: file.sharedWith.filter(
              (share) => share.shareId !== shareId,
            ),
          }))
          .filter((file) => file.sharedWith.length > 0),
      );
      toast.success(`Revoked access for ${email}.`);
    } catch (error) {
      toast.error(error.message || 'Could not revoke this share.');
    } finally {
      setRevokingShareId(null);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="space-y-1">
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Shared Files
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            File keys are wrapped for recipients in the browser using ECDH.
            Revocation blocks future access but cannot erase files already saved.
          </p>
        </div>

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

        {loading ? (
          <Card className="py-12 text-center text-slate-400 text-xs">
            Loading shares...
          </Card>
        ) : activeTab === 'incoming' ? (
          incomingFiles.length === 0 ? (
            <Card className="py-12 text-center text-slate-400 text-xs">
              No files have been shared with you.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {incomingFiles.map((share) => (
                <Card
                  key={share.shareId}
                  className="p-4 flex flex-col justify-between min-h-40"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1 min-w-0">
                      <span className="text-[10px] text-slate-400 font-bold uppercase block">
                        Shared by: {share.owner}
                      </span>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {share.name}
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        {share.permission} access · {share.sharedOn}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {isExpired(share.expiresAt)
                          ? 'Expired'
                          : 'Expires'}: {formatExpiry(share.expiresAt)}
                      </p>
                    </div>
                    <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500 shrink-0">
                      <Lock className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-slate-100 dark:border-slate-800/80 mt-4">
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                      <Clock className="w-3.5 h-3.5 text-blue-500" />
                      <span>Encrypted at rest</span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={Eye}
                        disabled={
                          isExpired(share.expiresAt) ||
                          previewingShareId === share.shareId ||
                          downloadingShareId === share.shareId
                        }
                        onClick={() => handlePreview(share)}
                      >
                        {previewingShareId === share.shareId
                          ? 'Preparing...'
                          : 'Preview'}
                      </Button>
                      {share.permission === 'download' && (
                        <Button
                          size="sm"
                          variant="outline"
                          icon={Download}
                          disabled={
                            isExpired(share.expiresAt) ||
                            downloadingShareId === share.shareId ||
                            previewingShareId === share.shareId
                          }
                          onClick={() => handleDownload(share)}
                        >
                          {downloadingShareId === share.shareId
                            ? 'Decrypting...'
                            : 'Download'}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )
        ) : outgoingFiles.length === 0 ? (
          <Card className="py-12 text-center text-slate-400 text-xs">
            You haven’t shared any files yet.
          </Card>
        ) : (
          <div className="space-y-4">
            {outgoingFiles.map((file) => (
              <Card key={file.fileId} className="p-4 space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-150">
                      {file.name}
                    </h4>
                    <span className="text-[10px] text-slate-400">
                      Total shares: {file.sharedWith.length}
                    </span>
                  </div>
                  <span className="text-[10px] text-blue-500 font-semibold">
                    Shared
                  </span>
                </div>

                <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-3 text-xs">
                  {file.sharedWith.map((share) => (
                    <div
                      key={share.shareId}
                      className="flex flex-col sm:flex-row justify-between sm:items-center bg-slate-50 dark:bg-slate-900/30 p-2.5 rounded border border-slate-100 dark:border-slate-850 gap-2"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 dark:text-slate-350">
                          {share.email}
                        </span>
                        <div className="flex gap-2 text-[9px] text-slate-400 mt-0.5">
                          <span>Shared: {share.sharedOn}</span>
                          <span>·</span>
                          <span>Permission: {share.permission}</span>
                          <span>·</span>
                          <span>
                            {isExpired(share.expiresAt)
                              ? 'Expired'
                              : 'Expires'}: {formatExpiry(share.expiresAt)}
                          </span>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={Ban}
                        disabled={revokingShareId === share.shareId}
                        onClick={() => handleRevoke(share.shareId, share.email)}
                      >
                        {revokingShareId === share.shareId
                          ? 'Revoking...'
                          : 'Revoke'}
                      </Button>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        )}

        {pendingDecrypt && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
            <Card className="w-full max-w-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                  Unlock your private key
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Your key was not retained after session restoration. Enter
                  your password to unlock it locally for this action.
                </p>
              </div>
              <form onSubmit={handleUnlockAndContinue} className="space-y-4">
                <Input
                  label="Account password"
                  type="password"
                  autoComplete="current-password"
                  value={unlockPassword}
                  onChange={(event) => setUnlockPassword(event.target.value)}
                  required
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={unlocking}
                    onClick={() => setPendingDecrypt(null)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" disabled={unlocking}>
                    {unlocking ? 'Unlocking...' : 'Unlock and continue'}
                  </Button>
                </div>
              </form>
            </Card>
          </div>
        )}

        {preview && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4">
            <Card className="flex max-h-[90vh] w-full max-w-5xl flex-col gap-4 overflow-hidden p-4">
              <div className="flex items-center justify-between gap-4">
                <h2 className="truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                  Preview: {preview.filename}
                </h2>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="rounded p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-auto rounded bg-slate-50 p-3 dark:bg-slate-950">
                {preview.kind === 'text' && (
                  <pre className="whitespace-pre-wrap break-words text-xs text-slate-800 dark:text-slate-200">
                    {preview.text}
                  </pre>
                )}
                {preview.kind === 'image' && (
                  <img
                    src={preview.url}
                    alt={preview.filename}
                    className="mx-auto max-h-[75vh] max-w-full object-contain"
                  />
                )}
                {preview.kind === 'pdf' && (
                  <iframe
                    title={`Preview of ${preview.filename}`}
                    src={preview.url}
                    sandbox=""
                    className="h-[75vh] w-full border-0"
                  />
                )}
              </div>
              <div className="flex justify-end">
                <Button size="sm" variant="outline" onClick={() => setPreview(null)}>
                  Close preview
                </Button>
              </div>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};
