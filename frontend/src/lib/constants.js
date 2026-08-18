/**
 * App-wide constants for CipherVault
 */

export const STORAGE_LIMIT_BYTES = 500 * 1024 * 1024; // 500 MB

export const ENCRYPTION_ALGORITHM = 'AES-256-GCM';

export const ECC_CURVE = 'Secp256k1';

export const SESSION_KEY_PREFIX = 'vault_';

export const LOCAL_USER_KEY = 'ciphervault_user';

export const THEME_KEY = 'theme';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
