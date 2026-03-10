import CryptoJS from 'crypto-js';

export interface SwitchTokenPayload {
  user_id: number;
  username: string;
  timestamp: number;
  access_token?: string;
  refresh_token?: string;
  user?: unknown;
}

const CIPHER_IV_BYTES = 16;
const SWITCH_SHARED_SECRET = 'my-super-secret-32-char-key!!';

function getSecret(): string {
  return SWITCH_SHARED_SECRET;
}

function getKey(): CryptoJS.lib.WordArray {
  return CryptoJS.SHA256(getSecret());
}

function toBase64Url(base64: string): string {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(base64Url: string): string {
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const padLength = (4 - (base64.length % 4)) % 4;
  return base64 + '='.repeat(padLength);
}

export function encryptSwitchPayload(payload: SwitchTokenPayload): string {
  const iv = CryptoJS.lib.WordArray.random(CIPHER_IV_BYTES);
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(payload), getKey(), {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });

  const combined = iv.clone().concat(encrypted.ciphertext);
  return toBase64Url(CryptoJS.enc.Base64.stringify(combined));
}

export function decryptSwitchPayload(token: string): SwitchTokenPayload | null {
  try {
    const combined = CryptoJS.enc.Base64.parse(fromBase64Url(token));
    if (combined.sigBytes <= CIPHER_IV_BYTES) {
      return null;
    }

    const iv = CryptoJS.lib.WordArray.create(combined.words.slice(0, CIPHER_IV_BYTES / 4), CIPHER_IV_BYTES);
    const ciphertext = CryptoJS.lib.WordArray.create(
      combined.words.slice(CIPHER_IV_BYTES / 4),
      combined.sigBytes - CIPHER_IV_BYTES,
    );

    const decrypted = CryptoJS.AES.decrypt({ ciphertext } as CryptoJS.lib.CipherParams, getKey(), {
      iv,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });

    const plaintext = decrypted.toString(CryptoJS.enc.Utf8);
    if (!plaintext) {
      return null;
    }

    const data = JSON.parse(plaintext) as SwitchTokenPayload;
    if (!data || typeof data !== 'object') {
      return null;
    }

    return data;
  } catch {
    return null;
  }
}
