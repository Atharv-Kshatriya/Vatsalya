import { db } from './db';

let memoryCryptoKey: CryptoKey | null = null;
let lastUnlockTime = Date.now();

function bufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export async function initOrUnlockKey(passphrase: string): Promise<boolean> {
  const enc = new TextEncoder();
  const saltRecord = await db.kv.get('salt');
  let salt: Uint8Array;

  if (!saltRecord) {
    salt = crypto.getRandomValues(new Uint8Array(16));
    await db.kv.put({ key: 'salt', value: bufferToBase64(salt.buffer as ArrayBuffer) });
  } else {
    salt = new Uint8Array(base64ToBuffer(saltRecord.value));
  }

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  memoryCryptoKey = await crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as unknown as BufferSource,
      iterations: 310000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );

  lastUnlockTime = Date.now();
  return true;
}

export function isLocked(): boolean {
  if (!memoryCryptoKey) return true;
  // 5 minute background lock timeout
  if (Date.now() - lastUnlockTime > 5 * 60 * 1000) {
    memoryCryptoKey = null;
    return true;
  }
  return false;
}

export function lockDevice(): void {
  memoryCryptoKey = null;
}

export async function encryptPayload(data: unknown): Promise<string> {
  const enc = new TextEncoder();
  const rawText = JSON.stringify(data);

  if (!memoryCryptoKey) {
    // If not locked yet with a custom passphrase, use fallback device encryption key
    await initOrUnlockKey('vatsalya-device-default');
  }

  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    memoryCryptoKey!,
    enc.encode(rawText)
  );

  return JSON.stringify({
    iv: bufferToBase64(iv.buffer as ArrayBuffer),
    data: bufferToBase64(encrypted),
  });
}

export async function decryptPayload<T = Record<string, unknown>>(cipherText: string): Promise<T> {
  if (!memoryCryptoKey) {
    await initOrUnlockKey('vatsalya-device-default');
  }

  const dec = new TextDecoder();
  const parsed = JSON.parse(cipherText);
  const iv = base64ToBuffer(parsed.iv);
  const data = base64ToBuffer(parsed.data);

  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(iv) },
    memoryCryptoKey!,
    data
  );

  return JSON.parse(dec.decode(decrypted));
}
