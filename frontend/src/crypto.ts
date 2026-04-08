import {
  decodeBase64Url,
  decodeText,
  encodeBase64Url,
  encodeText,
} from "./hash/codec";

export type CryptoPayload = {
  alg: "AES-GCM";
  kdf: "PBKDF2";
  salt: string;
  iv: string;
  ciphertext: string;
};

export const AES_GCM_ALG = "AES-GCM" as const;
export const PBKDF2_KDF = "PBKDF2" as const;
export const PBKDF2_ITERATIONS = 100000;
export const PBKDF2_HASH = "SHA-256" as const;
export const AES_GCM_KEY_LENGTH = 256;
export const SALT_LENGTH_BYTES = 16;
export const IV_LENGTH_BYTES = 12;

const toBytes = (buffer: ArrayBuffer): Uint8Array => new Uint8Array(buffer);

const deriveKey = async (
  passphrase: string,
  salt: Uint8Array,
): Promise<CryptoKey> => {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    encodeText(passphrase),
    PBKDF2_KDF,
    false,
    ["deriveKey"],
  );

  return crypto.subtle.deriveKey(
    {
      name: PBKDF2_KDF,
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: PBKDF2_HASH,
    },
    baseKey,
    { name: AES_GCM_ALG, length: AES_GCM_KEY_LENGTH },
    false,
    ["encrypt", "decrypt"],
  );
};

const randomBytes = (length: number): Uint8Array => {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
};

export const encryptContent = async (
  content: string,
  passphrase: string,
): Promise<CryptoPayload> => {
  const salt = randomBytes(SALT_LENGTH_BYTES);
  const iv = randomBytes(IV_LENGTH_BYTES);
  const key = await deriveKey(passphrase, salt);
  const ciphertext = await crypto.subtle.encrypt(
    { name: AES_GCM_ALG, iv },
    key,
    encodeText(content),
  );

  return {
    alg: AES_GCM_ALG,
    kdf: PBKDF2_KDF,
    salt: encodeBase64Url(salt),
    iv: encodeBase64Url(iv),
    ciphertext: encodeBase64Url(toBytes(ciphertext)),
  };
};

export const decryptContent = async (
  payload: CryptoPayload,
  passphrase: string,
): Promise<string> => {
  if (payload.alg !== AES_GCM_ALG || payload.kdf !== PBKDF2_KDF) {
    throw new Error("Unsupported crypto parameters");
  }

  const salt = decodeBase64Url(payload.salt);
  const iv = decodeBase64Url(payload.iv);
  const ciphertext = decodeBase64Url(payload.ciphertext);
  const key = await deriveKey(passphrase, salt);
  const plaintext = await crypto.subtle.decrypt(
    { name: AES_GCM_ALG, iv },
    key,
    ciphertext,
  );

  return decodeText(toBytes(plaintext));
};
