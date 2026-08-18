/**
 * Shared utility functions for CipherVault
 */

export function formatSize(bytes) {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

export function getFileIcon(type) {
  switch (type) {
    case 'pdf': return '📄';
    case 'presentation': return '📊';
    case 'database': return '💾';
    case 'key': return '🔑';
    default: return '📁';
  }
}

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
