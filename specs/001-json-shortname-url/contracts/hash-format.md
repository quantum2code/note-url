# Contract: URL Hash Format (v1)

## Overview
The URL hash stores the full note state in a versioned, base64url-encoded payload.

## Format

```
#v1:<base64url(json)>
```

## JSON Payload

```json
{
  "isEncrypted": true,
  "content": "<plain-text note>",
  "crypto": {
    "alg": "AES-GCM",
    "kdf": "PBKDF2",
    "salt": "<base64url>",
    "iv": "<base64url>",
    "ciphertext": "<base64url>"
  }
}
```

## Notes
- If `isEncrypted` is false, `content` is present and `crypto` is omitted.
- If `isEncrypted` is true, `content` is omitted and `crypto` is required.
- The passphrase is supplied by the user at runtime and is never stored in the hash.
- Implementations must reject unknown versions and show a user-facing error for invalid hashes.
