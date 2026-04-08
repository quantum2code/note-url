import {
  decodeJson,
  encodeJson,
  HASH_PREFIX,
  HASH_PREFIX_WITH_HASH,
  HASH_VERSION,
} from "./codec";

type CryptoPayload = {
  alg: string;
  kdf: string;
  salt: string;
  iv: string;
  ciphertext: string;
};

export type HashPayload =
  | { isEncrypted: false; content: string }
  | { isEncrypted: true; crypto: CryptoPayload };

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const requireString = (value: unknown, label: string): string => {
  if (typeof value !== "string") {
    throw new Error(`Invalid hash payload: ${label} must be a string`);
  }
  return value;
};

const validateCrypto = (value: unknown): CryptoPayload => {
  if (!isRecord(value)) {
    throw new Error("Invalid hash payload: crypto must be an object");
  }

  return {
    alg: requireString(value.alg, "crypto.alg"),
    kdf: requireString(value.kdf, "crypto.kdf"),
    salt: requireString(value.salt, "crypto.salt"),
    iv: requireString(value.iv, "crypto.iv"),
    ciphertext: requireString(value.ciphertext, "crypto.ciphertext"),
  };
};

const validatePayload = (value: unknown): HashPayload => {
  if (!isRecord(value)) {
    throw new Error("Invalid hash payload: must be an object");
  }

  if (typeof value.isEncrypted !== "boolean") {
    throw new Error("Invalid hash payload: isEncrypted must be a boolean");
  }

  if (value.isEncrypted) {
    if ("content" in value) {
      throw new Error(
        "Invalid hash payload: content must be omitted when encrypted",
      );
    }

    return {
      isEncrypted: true,
      crypto: validateCrypto(value.crypto),
    };
  }

  if ("crypto" in value) {
    throw new Error(
      "Invalid hash payload: crypto must be omitted when not encrypted",
    );
  }

  return {
    isEncrypted: false,
    content: requireString(value.content, "content"),
  };
};

export const parseHash = (hash: string): HashPayload => {
  if (!hash) {
    throw new Error("Hash is empty");
  }

  const trimmed = hash.startsWith("#") ? hash.slice(1) : hash;
  if (!trimmed.startsWith(HASH_PREFIX)) {
    throw new Error(`Unknown hash version (expected ${HASH_VERSION})`);
  }

  const payload = trimmed.slice(HASH_PREFIX.length);
  if (!payload) {
    throw new Error("Hash payload is empty");
  }

  return validatePayload(decodeJson<HashPayload>(payload));
};

export const serializeHash = (payload: HashPayload): string => {
  const normalized = validatePayload(payload);
  return `${HASH_PREFIX_WITH_HASH}${encodeJson(normalized)}`;
};
