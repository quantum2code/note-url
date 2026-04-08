const BASE64_PADDING = "=";
const BASE64_URL_SAFE = /[\-_]/g;

export const HASH_VERSION = "v1";
export const HASH_PREFIX = `${HASH_VERSION}:`;
export const HASH_PREFIX_WITH_HASH = `#${HASH_PREFIX}`;

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

const bytesToBinaryString = (bytes: Uint8Array): string => {
  let result = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    result += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return result;
};

const binaryStringToBytes = (binary: string): Uint8Array => {
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

export const encodeBase64Url = (bytes: Uint8Array): string => {
  const base64 = btoa(bytesToBinaryString(bytes));
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

export const decodeBase64Url = (base64url: string): Uint8Array => {
  const normalized = base64url.replace(BASE64_URL_SAFE, (match) =>
    match === "-" ? "+" : "/",
  );
  const paddingLength = (4 - (normalized.length % 4)) % 4;
  const padded = normalized + BASE64_PADDING.repeat(paddingLength);
  return binaryStringToBytes(atob(padded));
};

export const encodeText = (text: string): Uint8Array =>
  textEncoder.encode(text);

export const decodeText = (bytes: Uint8Array): string =>
  textDecoder.decode(bytes);

export const encodeJson = <T>(value: T): string => {
  const json = JSON.stringify(value);
  return encodeBase64Url(encodeText(json));
};

export const decodeJson = <T>(payload: string): T => {
  const json = decodeText(decodeBase64Url(payload));
  return JSON.parse(json) as T;
};
