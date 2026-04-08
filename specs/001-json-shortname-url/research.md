# Research: URL Hash Notes

## Decision: No backend policy enforcement
- **Decision**: Build a static, client-only app with no network calls and no server-side storage.
- **Rationale**: The feature explicitly requires URL-only state with no backend.
- **Alternatives considered**: Local storage or remote persistence (rejected to preserve shareable, backend-free state).

## Decision: Optional passphrase encryption
- **Decision**: Treat the secret as a user-supplied passphrase. If a passphrase is provided, encrypt the note in the browser (Web Crypto API); otherwise store the note as public plain text in the hash.
- **Rationale**: A server-side secret is not possible in a backend-free app. A user-supplied passphrase enables privacy when needed, while keeping friction low for public notes.
- **Alternatives considered**: Hardcoded client secret (not secure), always-encrypted notes (adds friction for public sharing), external key server (violates no-backend policy).

## Decision: URL hash format and length handling
- **Decision**: Encode a versioned payload in the hash using base64url; warn users when the URL exceeds a safe length threshold and do not truncate.
- **Rationale**: Versioning supports forward compatibility. Base64url avoids unsafe characters. Explicit warnings align with spec FR-005.
- **Alternatives considered**: Query string storage (requires reload), silent truncation (rejected), compression dependencies (rejected for minimal dependencies).

## Decision: Locked encrypted notes
- **Decision**: When a shared link is encrypted, keep the editor locked until the user enters the passphrase or chooses to start a fresh note.
- **Rationale**: Prevents accidental edits to unreadable content and clarifies that encryption must be unlocked before editing.
- **Alternatives considered**: Allowing edits before unlock (confusing), auto-clearing the note without confirmation (data loss risk).
