import { parseHash, serializeHash, type HashPayload } from "./hash/format";

export type SessionSecrets = {
  passphrase: string | null;
};

export type NoteState = {
  content: string;
  payload: HashPayload | null;
  hash: string;
  secrets: SessionSecrets;
};

type Listener = (state: NoteState) => void;

type HashSyncOptions = {
  onError?: (error: Error) => void;
};

const listeners = new Set<Listener>();

const state: NoteState = {
  content: "",
  payload: null,
  hash: "",
  secrets: {
    passphrase: null,
  },
};

const emit = (): void => {
  const snapshot: NoteState = {
    content: state.content,
    payload: state.payload,
    hash: state.hash,
    secrets: { ...state.secrets },
  };

  listeners.forEach((listener) => listener(snapshot));
};

const normalizeHash = (hash: string): string =>
  hash ? (hash.startsWith("#") ? hash : `#${hash}`) : "";

const writeLocationHash = (hash: string): void => {
  if (window.location.hash === hash) {
    return;
  }

  window.location.hash = hash;
};

export const subscribe = (listener: Listener): (() => void) => {
  listeners.add(listener);
  listener({
    content: state.content,
    payload: state.payload,
    hash: state.hash,
    secrets: { ...state.secrets },
  });

  return () => listeners.delete(listener);
};

export const getState = (): NoteState => ({
  content: state.content,
  payload: state.payload,
  hash: state.hash,
  secrets: { ...state.secrets },
});

export const setContent = (content: string): void => {
  state.content = content;
  emit();
};

export const setPassphrase = (value: string | null): void => {
  const trimmed = value?.trim() ?? "";
  state.secrets.passphrase = trimmed.length > 0 ? trimmed : null;
  emit();
};

export const clearPassphrase = (): void => {
  state.secrets.passphrase = null;
  const payload: HashPayload | null =
    state.content.length > 0
      ? { isEncrypted: false, content: state.content }
      : null;
  setHashPayload(payload);
};

export const getPassphrase = (): string | null => state.secrets.passphrase;

export const setHashPayload = (payload: HashPayload | null): void => {
  state.payload = payload;
  state.hash = payload ? serializeHash(payload) : "";
  writeLocationHash(state.hash);
  emit();
};

export const restoreFromLocation = (): HashPayload | null => {
  const hash = window.location.hash;
  if (!hash) {
    state.hash = "";
    state.payload = null;
    state.content = "";
    emit();
    return null;
  }

  const payload = parseHash(hash);
  state.hash = hash;
  state.payload = payload;
  state.content = payload.isEncrypted ? "" : payload.content;
  emit();
  return payload;
};

export const clearNote = (): void => {
  state.content = "";
  setHashPayload(null);
};

export const readHashFromLocation = (): HashPayload | null => {
  const hash = window.location.hash;
  if (!hash) {
    return null;
  }

  return parseHash(hash);
};

export const syncHashFromLocation = (): HashPayload | null => {
  const hash = window.location.hash;
  if (!hash) {
    state.hash = "";
    state.payload = null;
    emit();
    return null;
  }

  const payload = parseHash(hash);
  state.hash = hash;
  state.payload = payload;
  emit();
  return payload;
};

export const setHashString = (hash: string): HashPayload | null => {
  const normalized = normalizeHash(hash);
  if (!normalized) {
    state.hash = "";
    state.payload = null;
    writeLocationHash("");
    emit();
    return null;
  }

  const payload = parseHash(normalized);
  state.hash = normalized;
  state.payload = payload;
  writeLocationHash(normalized);
  emit();
  return payload;
};

export const startHashSync = (options: HashSyncOptions = {}): (() => void) => {
  const handler = (): void => {
    const hash = window.location.hash;
    if (!hash) {
      state.hash = "";
      state.payload = null;
      emit();
      return;
    }

    try {
      const payload = parseHash(hash);
      state.hash = hash;
      state.payload = payload;
      emit();
    } catch (error) {
      state.hash = hash;
      state.payload = null;
      emit();
      if (error instanceof Error) {
        options.onError?.(error);
      } else {
        options.onError?.(new Error("Failed to parse hash"));
      }
    }
  };

  window.addEventListener("hashchange", handler);
  return () => window.removeEventListener("hashchange", handler);
};
