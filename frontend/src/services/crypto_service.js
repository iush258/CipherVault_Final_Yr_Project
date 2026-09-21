/**
 * CipherVault — Real AES-256-GCM Encryption Service
 * Uses the browser's built-in Web Crypto API (zero dependencies).
 *
 * Flow:
 *  1. generateAESKey()        → creates a fresh 256-bit AES-GCM key
 *  2. encryptFile(file, key)  → encrypts raw file bytes, returns { iv, ciphertext, tag (embedded in ciphertext by GCM) }
 *  3. decryptFile(...)        → decrypts back to original bytes
 *  4. exportKey / importKey   → serialize key for storage / sharing
 */


// import argon2 from 'argon2-browser';
import { argon2id } from 'hash-wasm';

// ─── Argon2id Key Management ─────────────────────────────────────────────────

/**
 * Generate a cryptographically secure random salt.
 * Salt is NOT secret and can be stored in PostgreSQL.
 */
export function generateArgon2Salt() {
  return crypto.getRandomValues(new Uint8Array(16));
}


/**
 * Derive a 256-bit Key Encryption Key (KEK) from
 * the user's password using Argon2id.
 *
 * Password → Argon2id → 256-bit KEK

*/

export async function deriveKEK(password, salt) {
  const hash = await argon2id({
    password,
    salt,
    parallelism: 2,
    iterations: 3,
    memorySize: 65536,
    hashLength: 32,
    outputType: 'binary',
  });

  return crypto.subtle.importKey(
    'raw',
    hash,
    {
      name: 'AES-GCM',
      length: 256,
    },
    false,
    ['encrypt', 'decrypt']
  );
}

// export async function deriveKEK(password, salt) {
//   const result = await argon2id.hash({
//     pass: password,
//     salt: salt,

//     type: argon2.ArgonType.Argon2id,

//     // Initial parameters.
//     // We can benchmark/tune these later.
//     time: 3,
//     mem: 65536,
//     parallelism: 2,

//     hashLen: 32,
//   });

//   return crypto.subtle.importKey(
//     'raw',
//     result.hash,
//     {
//       name: 'AES-GCM',
//       length: 256,
//     },
//     false,
//     ['encrypt', 'decrypt']
//   );
// }


/**
 * Encrypt/wrap a file's AES DEK using the user's KEK.
 *
 * DEK remains random.
 * KEK protects the DEK.
 */
export async function wrapFileKey(fileKey, kek) {
  const keyWrapIV = crypto.getRandomValues(
    new Uint8Array(12)
  );

  const rawDEK = await crypto.subtle.exportKey(
    'raw',
    fileKey
  );

  const encryptedDEK = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: keyWrapIV,
    },
    kek,
    rawDEK
  );

  return {
    encryptedDEK,
    keyWrapIV,
  };
}

/**
 * Recover the original AES file key using the KEK.
 */
export async function unwrapFileKey(
  encryptedDEK,
  keyWrapIV,
  kek
) {
  const rawDEK = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: keyWrapIV,
    },
    kek,
    encryptedDEK
  );

  return crypto.subtle.importKey(
    'raw',
    rawDEK,
    {
      name: 'AES-GCM',
      length: 256,
    },
    true,
    ['encrypt', 'decrypt']
  );
}


export function uint8ArrayToBase64(array) {
  return btoa(
    String.fromCharCode(...array)
  );
}

export function base64ToUint8Array(base64) {
  return Uint8Array.from(
    atob(base64),
    c => c.charCodeAt(0)
  );
}



// ─── Key Generation ───────────────────────────────────────────────────────────
/**
 * Generate a fresh AES-256-GCM CryptoKey.
 * @returns {Promise<CryptoKey>}
 */
export async function generateAESKey() {
  return crypto.subtle.generateKey(
    { name: 'AES-GCM', length: 256 },
    true,        // extractable — so we can export/store it
    ['encrypt', 'decrypt']
  );
}

// ─── Encrypt ──────────────────────────────────────────────────────────────────

/**
 * Encrypt a File or Blob with AES-256-GCM.
 *
 * @param {File|Blob} file
 * @param {CryptoKey} key
 * @returns {Promise<{ iv: Uint8Array, ciphertext: ArrayBuffer, originalName: string, originalType: string, originalSize: number }>}
 */
export async function encryptFile(file, key) {
  const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV — recommended for GCM
  const plaintext = await file.arrayBuffer();

  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    plaintext
  );

  return {
    iv,
    ciphertext,           // includes the 128-bit GCM auth tag appended by SubtleCrypto
    originalName: file.name,
    originalType: file.type,
    originalSize: file.size,
  };
}

// ─── Decrypt ──────────────────────────────────────────────────────────────────

/**
 * Decrypt AES-256-GCM ciphertext back to original bytes.
 * GCM automatically verifies the auth tag — throws if tampered.
 *
 * @param {ArrayBuffer} ciphertext
 * @param {Uint8Array}  iv
 * @param {CryptoKey}   key
 * @returns {Promise<ArrayBuffer>}
 */
export async function decryptFile(ciphertext, iv, key) {
  return crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    ciphertext
  );
}

// ─── Key Export / Import ──────────────────────────────────────────────────────

/**
 * Export a CryptoKey to a Base64 string for storage.
 * @param {CryptoKey} key
 * @returns {Promise<string>} base64-encoded raw key bytes
 */
export async function exportKeyToBase64(key) {
  const raw = await crypto.subtle.exportKey('raw', key);
  return btoa(String.fromCharCode(...new Uint8Array(raw)));
}

/**
 * Import a Base64 key string back into a CryptoKey.
 * @param {string} base64
 * @returns {Promise<CryptoKey>}
 */
export async function importKeyFromBase64(base64) {
  const raw = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  return crypto.subtle.importKey(
    'raw',
    raw,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt']
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Convert ArrayBuffer → Base64 string (for storing ciphertext).
 * @param {ArrayBuffer} buffer
 * @returns {string}
 */
// ✅ FIXED WAY (Memory Efficient)
export const bufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
};

/**
 * Convert Base64 string → ArrayBuffer.
 * @param {string} base64
 * @returns {ArrayBuffer}
 */
export function base64ToBuffer(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

/**
 * Compute a SHA-256-like hex fingerprint of an ArrayBuffer
 * using the GCM auth tag concept — we use SubtleCrypto digest for display only.
 * @param {ArrayBuffer} buffer
 * @returns {Promise<string>} hex string
 */
export async function computeDigest(buffer) {
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Trigger a browser download of decrypted bytes.
 * @param {ArrayBuffer} buffer
 * @param {string} fileName
 * @param {string} mimeType
 */
export function downloadDecryptedFile(buffer, fileName, mimeType = 'application/octet-stream') {
  const blob = new Blob([buffer], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  URL.revokeObjectURL(url);
}



// Auth 1. Generating salt Locally Iush Coding 

export function generateSalt(){
  const array = new Uint8Array(16);
  window.crypto.getRandomValues(array);
  return btoa(String.fromCharCode(...array));
}

// Auth 2 . Derive Auth Hash for login and MasterAES Key to enc and decr local keys

export async function deriveKeyAndHash(masterphrase , salt , email){
  const encoder = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    "raw",
    encoder.encode(masterphrase),
    "PBKDF2",
    false,
    ["deriveBits","deriveKey"]
  );

  // Auth 3. derive AES masterkey to enc or decr private keys and file keys
  const masterkey = await window.crypto.subtle.deriveKey(
    {
      name : "PBKDF2",
      salt:encoder.encode(salt + email),
      iterations:100000,
      hash:"SHA-256"
    },
    baseKey,
    { name : "AES-GCM", length:256},
    true,
    ["encrypt","decrypt"]
  );


  // Auth 4. derive auth hash -> sent to python backend for login and register
  const authBits = await window.crypto.subtle.deriveBits(
    {
      name:"PBKDF2",
      salt: encoder.encode(salt + email + "-auth-purpose"),
      iterations:100000,
      hash:"SHA-256"
    },
    baseKey,
    256
  );

  const authHash = btoa(String.fromCharCode(... new Uint8Array(authBits)));
  return { masterKey:masterkey , authHash};
}
