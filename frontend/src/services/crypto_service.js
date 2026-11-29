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


function shareKeyContext(fileId, recipientId){
  const label = `CipherVault:file-share:v1:${fileId}:${recipientId}`;
  const encoder = new TextEncoder();
return {
  hkdfInfo: encoder.encode(`${label}:hkdf`),
  additionalData: encoder.encode(`${label}:aad`),
};
}


export async function wrapFileKeyForRecipient(
  fileKeyB64,
  recipientPublicKeyB64,
  fileId,
  recipientId
){
  const recipientPublicKey = await crypto.subtle.importKey('spki',
    base64ToBuffer(recipientPublicKeyB64),
    {name: 'ECDH' , namedCurve:'P-256'},
    false,
    [],
  );

  const ephemeralKeyPair = await crypto.subtle.generateKey(
    {name:'ECDH' , namedCurve: 'P-256'},
    true,['deriveBits'],
  );

  const sharedSecret = await crypto.subtle.deriveBits(
    {name:'ECDH', public: recipientPublicKey },
    ephemeralKeyPair.privateKey,
    256
  );


  const hkdfMaterial = await crypto.subtle.importKey(
    'raw',
    sharedSecret,
    'HKDF',
    false,
    ['deriveKey'],
  );

  const salt = crypto.getRandomValues(new Uint8Array(32));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const { hkdfInfo, additionalData } = shareKeyContext(fileId, recipientId);

  const wrappingKey = await crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt,
      info: hkdfInfo,
    },
    hkdfMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );

  const rawFileKey = base64ToBuffer(fileKeyB64);
  if (rawFileKey.byteLength !== 32) {
    throw new Error('Expected a 256-bit file key.');
  }

  const wrappedKey = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData, tagLength: 128 },
    wrappingKey,
    rawFileKey,
  );

  const ephemeralPublicKey = await crypto.subtle.exportKey(
    'spki',
    ephemeralKeyPair.publicKey,
  );

  return {
    wrapped_file_key: bufferToBase64(wrappedKey),
    ephemeral_public_key: bufferToBase64(ephemeralPublicKey),
    wrapping_salt: bufferToBase64(salt.buffer),
    wrapping_iv: bufferToBase64(iv.buffer),
  };
}

export async function unwrapSharedFileKey(
  packet,
  recipientPrivateKey,
  fileId,
  recipientId,
) {
  const ephemeralPublicKey = await crypto.subtle.importKey(
    'spki',
    base64ToBuffer(packet.ephemeral_public_key),
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );

  const sharedSecret = await crypto.subtle.deriveBits(
    { name: 'ECDH', public: ephemeralPublicKey },
    recipientPrivateKey,
    256,
  );

  const hkdfMaterial = await crypto.subtle.importKey(
    'raw',
    sharedSecret,
    'HKDF',
    false,
    ['deriveKey'],
  );

  const salt = new Uint8Array(base64ToBuffer(packet.wrapping_salt));
  const iv = new Uint8Array(base64ToBuffer(packet.wrapping_iv));
  const { hkdfInfo, additionalData } = shareKeyContext(fileId, recipientId);

  const wrappingKey = await crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt,
      info: hkdfInfo,
    },
    hkdfMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );

  const rawFileKey = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv, additionalData, tagLength: 128 },
    wrappingKey,
    base64ToBuffer(packet.wrapped_file_key),
  );

  return crypto.subtle.importKey(
    'raw',
    rawFileKey,
    { name: 'AES-GCM', length: 256 },
    true,
    ['encrypt', 'decrypt'],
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
  setTimeout(() => URL.revokeObjectURL(url), 1000);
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
