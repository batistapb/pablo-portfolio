// Client-side AES-256-GCM file encryption with PBKDF2 key derivation.
// The file and password never leave the browser.

import { getMessages, type Locale } from "@/lib/i18n";

const SALT_LEN = 16;
const IV_LEN = 12;
const PBKDF2_ITERATIONS = 250_000;
const MAGIC = new TextEncoder().encode("PBEC1"); // "Pablo Encryptor v1"
const MAX_NAME_CHARS = 200; // cap the embedded original filename
const MAX_NAME_BYTES = 1024; // hard structural limit when parsing a .enc

// Reduce an arbitrary (possibly hostile, from a crafted .enc) filename to a safe
// basename: drop path segments, control characters and anything over the cap.
function sanitizeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "";
  let clean = "";
  for (const ch of base) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= 0x20 && code !== 0x7f) clean += ch;
  }
  return clean.trim().slice(0, MAX_NAME_CHARS);
}

// Newer TS DOM lib types Uint8Array as generic over ArrayBufferLike, which no
// longer structurally satisfies BufferSource (which wants a concrete
// ArrayBuffer). This copies into a fresh ArrayBuffer-backed view so every
// crypto.subtle.* call below gets a type it accepts.
function toBufferSource(bytes: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy as Uint8Array<ArrayBuffer>;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    toBufferSource(new TextEncoder().encode(password)),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: toBufferSource(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

function concatBytes(...arrays: Uint8Array[]): Uint8Array {
  const total = arrays.reduce((sum, a) => sum + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const a of arrays) {
    out.set(a, offset);
    offset += a.length;
  }
  return out;
}

export interface EncryptedPayload {
  blob: Blob;
  fileName: string;
}

export async function encryptFile(file: File, password: string): Promise<EncryptedPayload> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_LEN));
  const iv = crypto.getRandomValues(new Uint8Array(IV_LEN));
  const key = await deriveKey(password, salt);
  const plaintext = new Uint8Array(await file.arrayBuffer());

  const nameBytes = new TextEncoder().encode(sanitizeFileName(file.name)).slice(0, MAX_NAME_BYTES);
  const nameLen = new Uint8Array(2);
  new DataView(nameLen.buffer).setUint16(0, nameBytes.length, false);

  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: toBufferSource(iv) },
      key,
      toBufferSource(concatBytes(nameLen, nameBytes, plaintext))
    )
  );

  const payload = concatBytes(MAGIC, salt, iv, ciphertext);
  return {
    blob: new Blob([payload as unknown as BlobPart], { type: "application/octet-stream" }),
    fileName: `${sanitizeFileName(file.name) || "file"}.enc`,
  };
}

export async function decryptFile(
  file: File,
  password: string,
  locale: Locale = "pt"
): Promise<EncryptedPayload> {
  const m = getMessages(locale).cryptoFile;
  const raw = new Uint8Array(await file.arrayBuffer());
  if (raw.length < MAGIC.length + SALT_LEN + IV_LEN) {
    throw new Error(m.invalidFile);
  }
  const magic = raw.slice(0, MAGIC.length);
  if (!magic.every((b, i) => b === MAGIC[i])) {
    throw new Error(m.notOurFormat);
  }
  let offset = MAGIC.length;
  const salt = raw.slice(offset, offset + SALT_LEN);
  offset += SALT_LEN;
  const iv = raw.slice(offset, offset + IV_LEN);
  offset += IV_LEN;
  const ciphertext = raw.slice(offset);

  const key = await deriveKey(password, salt);
  let decrypted: Uint8Array;
  try {
    decrypted = new Uint8Array(
      await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: toBufferSource(iv) },
        key,
        toBufferSource(ciphertext)
      )
    );
  } catch {
    throw new Error(m.decryptFail);
  }

  if (decrypted.length < 2) throw new Error(m.invalidFile);
  const nameLen = new DataView(decrypted.buffer, decrypted.byteOffset, 2).getUint16(0, false);
  if (nameLen > MAX_NAME_BYTES || 2 + nameLen > decrypted.length) {
    throw new Error(m.invalidFile);
  }
  const nameBytes = decrypted.slice(2, 2 + nameLen);
  const originalName = sanitizeFileName(new TextDecoder().decode(nameBytes));
  const content = decrypted.slice(2 + nameLen);

  return {
    blob: new Blob([content as unknown as BlobPart]),
    fileName: originalName || file.name.replace(/\.enc$/, "") || "decrypted",
  };
}
