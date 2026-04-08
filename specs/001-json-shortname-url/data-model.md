# Data Model: URL Hash Notes

## Entity: Note
- **Description**: The user-authored plain-text content shown in the editor.
- **Fields**:
  - `content` (string): Note body text.
  - `updatedAt` (ISO-8601 string): Last edit timestamp (optional, for display only).

## Entity: NoteState
- **Description**: The encoded representation stored in the URL hash.
- **Fields**:
  - `version` (string): Hash format version (e.g., "v1").
  - `payload` (string): Encoded data (plain or encrypted).
  - `isEncrypted` (boolean): Whether the payload requires a passphrase.

## Entity: CryptoParams
- **Description**: Parameters needed to decrypt encrypted payloads.
- **Fields**:
  - `alg` (string): Encryption algorithm identifier (e.g., "AES-GCM").
  - `kdf` (string): Key derivation function (e.g., "PBKDF2").
  - `salt` (string): Base64url-encoded salt.
  - `iv` (string): Base64url-encoded initialization vector.

## Entity: SessionSecrets
- **Description**: User-provided secrets kept only in memory.
- **Fields**:
  - `passphrase` (string | null): Optional password set by the user; not stored in the URL hash.

## Entity: NoteAccess
- **Description**: UI access state for the current note.
- **Fields**:
  - `isLocked` (boolean): Whether the note is locked pending passphrase entry.
  - `lockedReason` (string | null): Human-readable reason shown to the user.
