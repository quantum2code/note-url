# Quickstart: URL Hash Notes

## Goal
Run the static app locally and verify that note content is stored in the URL hash.

## Steps
1. Serve the project root with any static file server.
2. Open the page in a browser and type into the note editor.
3. Confirm the URL hash updates as you type.
4. (Optional) Set a passphrase to encrypt the note.
5. Copy the URL, open it in a new tab, and confirm the note is restored.
6. For encrypted links, enter the passphrase to unlock editing or start a fresh note.

## Notes
- The app is backend-free; all state lives in the URL hash.
- If encryption is enabled, users must supply the same passphrase to decrypt.
