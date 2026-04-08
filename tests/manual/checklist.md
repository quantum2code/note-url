# Manual QA Checklist: URL Hash Notes

## Setup

- [ ] Open the app in a modern browser (Chrome, Firefox, or Safari).
- [ ] Confirm the page loads without errors.

## Editor + Hash Sync

- [ ] Type a short note and confirm the URL hash updates.
- [ ] Edit the note and confirm the hash updates again.
- [ ] Click "Clear note" and confirm the editor is empty and the hash clears.

## Encryption + Locking

- [ ] Enable passphrase, set a passphrase, and confirm the hash switches to encrypted.
- [ ] Copy the URL and open it in a new tab.
- [ ] Confirm the editor is locked and the unlock prompt is visible.
- [ ] Enter the correct passphrase and confirm the note is restored.
- [ ] Click "Start fresh note" and confirm the hash clears and editing is enabled.

## Error + Edge Cases

- [ ] Paste a malformed hash and confirm an error banner appears.
- [ ] Create a long note and confirm the URL length warning appears.

## Share

- [ ] Click "Copy" and confirm the clipboard contains the share URL.
