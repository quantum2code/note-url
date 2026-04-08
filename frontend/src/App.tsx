import React, { useEffect, useMemo, useRef, useState } from "react";
import { decryptContent, encryptContent } from "./crypto";
import Editor from "./components/Editor";
import StatusBanner, { type StatusState } from "./components/StatusBanner";
import Share from "./ui/share";
import { buildHashErrorStatus, buildUrlLengthWarning } from "./ui/status";
import {
  clearNote,
  clearPassphrase,
  getPassphrase,
  getState,
  restoreFromLocation,
  startFreshNote,
  setContent,
  setHashPayload,
  setPassphrase,
  subscribe,
  unlockNote,
} from "./state";

type NoteSnapshot = ReturnType<typeof getState>;

type PassphraseControls = {
  enabled: boolean;
  input: string;
};

const useNoteSnapshot = (): NoteSnapshot => {
  const [snapshot, setSnapshot] = useState<NoteSnapshot>(() => getState());

  useEffect(() => {
    const unsubscribe = subscribe(setSnapshot);
    return () => unsubscribe();
  }, []);

  return snapshot;
};

const App: React.FC = () => {
  const snapshot = useNoteSnapshot();
  const [status, setStatus] = useState<StatusState>(null);
  const [lengthWarningDismissedHash, setLengthWarningDismissedHash] = useState<
    string | null
  >(null);
  const [passphraseState, setPassphraseState] = useState<PassphraseControls>({
    enabled: false,
    input: "",
  });
  const [decryptInput, setDecryptInput] = useState("");
  const [showDecryptPrompt, setShowDecryptPrompt] = useState(false);
  const passphraseInputRef = useRef<HTMLInputElement | null>(null);
  const decryptInputRef = useRef<HTMLInputElement | null>(null);
  const hashUpdateIdRef = useRef(0);
  const lastPassphraseSetRef = useRef(false);

  const updateStatus = (next: StatusState): void => setStatus(next);
  const shareUrl = useMemo(() => {
    if (!snapshot.hash) {
      return "";
    }

    if (typeof window === "undefined") {
      return snapshot.hash;
    }

    const { origin, pathname, search } = window.location;
    return `${origin}${pathname}${search}${snapshot.hash}`;
  }, [snapshot.hash]);
  const lengthWarning = useMemo(
    () => buildUrlLengthWarning(snapshot.hash, lengthWarningDismissedHash),
    [snapshot.hash, lengthWarningDismissedHash],
  );

  const handleStatusClear = (): void => {
    if (lengthWarning && activeStatus === lengthWarning) {
      setLengthWarningDismissedHash(snapshot.hash);
      return;
    }

    updateStatus(null);
  };

  useEffect(() => {
    const hasPassphrase = Boolean(snapshot.secrets.passphrase);
    setPassphraseState((current: PassphraseControls) => {
      let enabled = current.enabled;
      if (hasPassphrase) {
        enabled = true;
      } else if (lastPassphraseSetRef.current) {
        enabled = false;
      }

      lastPassphraseSetRef.current = hasPassphrase;

      return {
        enabled,
        input: hasPassphrase || enabled ? current.input : "",
      };
    });
  }, [snapshot.secrets.passphrase]);

  useEffect(() => {
    try {
      const payload = restoreFromLocation();
      if (!payload) {
        updateStatus(null);
        return;
      }

      if (!payload.isEncrypted) {
        updateStatus(null);
        return;
      }

      setShowDecryptPrompt(true);
      updateStatus(null);
    } catch (error) {
      updateStatus(buildHashErrorStatus(error));
    }
  }, []);

  const passphraseDisabled = !passphraseState.enabled;
  const canClearPassphrase = Boolean(snapshot.secrets.passphrase);

  const cancelPendingHashUpdate = (): void => {
    hashUpdateIdRef.current += 1;
  };

  const applyHashUpdate = async (
    content: string,
    passphrase: string | null,
  ): Promise<void> => {
    const requestId = (hashUpdateIdRef.current += 1);

    if (!content) {
      setHashPayload(null);
      return;
    }

    if (!passphrase) {
      setHashPayload({ isEncrypted: false, content });
      return;
    }

    try {
      const crypto = await encryptContent(content, passphrase);
      if (requestId !== hashUpdateIdRef.current) {
        return;
      }
      setHashPayload({ isEncrypted: true, crypto });
    } catch (error) {
      if (requestId !== hashUpdateIdRef.current) {
        return;
      }
      updateStatus({
        tone: "error",
        title: "Encryption failed",
        message:
          error instanceof Error ? error.message : "Unable to encrypt note.",
      });
    }
  };

  const handleEditorInput = async (value: string): Promise<void> => {
    if (!value) {
      cancelPendingHashUpdate();
      clearNote();
      return;
    }

    setContent(value);
    await applyHashUpdate(value, getPassphrase());
  };

  const handleClearNote = (): void => {
    cancelPendingHashUpdate();
    clearNote();
    updateStatus(null);
  };

  const handleClearPassphrase = (): void => {
    cancelPendingHashUpdate();
    clearPassphrase();
    updateStatus({
      tone: "info",
      title: "Encryption disabled",
      message: "Your note is now stored as public text in the URL.",
    });
  };

  const handlePassphraseApply = async (): Promise<void> => {
    const value = passphraseState.input.trim();
    if (!value) {
      updateStatus({
        tone: "warning",
        title: "Passphrase required",
        message: "Enter a passphrase before enabling encryption.",
      });
      return;
    }

    setPassphrase(value);
    if (snapshot.payload?.isEncrypted) {
      updateStatus({
        tone: "warning",
        title: "Encrypted note",
        message: "Use the decrypt prompt below to unlock this note.",
      });
      return;
    }
    if (!snapshot.content) {
      updateStatus({
        tone: "info",
        title: "Passphrase set",
        message: "Add some text to generate an encrypted hash.",
      });
      return;
    }

    await applyHashUpdate(snapshot.content, value);
    updateStatus({
      tone: "success",
      title: "Passphrase enabled",
      message: "Your note is now encrypted in the URL hash.",
    });
  };

  const handleToggleChange = (checked: boolean): void => {
    if (!checked) {
      setPassphraseState({ enabled: false, input: "" });
      handleClearPassphrase();
      return;
    }

    setPassphraseState((current: PassphraseControls) => ({
      ...current,
      enabled: true,
    }));
    passphraseInputRef.current?.focus();
  };

  const handleDecrypt = async (): Promise<void> => {
    if (!snapshot.payload?.isEncrypted) {
      setShowDecryptPrompt(false);
      return;
    }

    const value = decryptInput.trim();
    if (!value) {
      updateStatus({
        tone: "warning",
        title: "Passphrase required",
        message: "Enter the passphrase to decrypt this note.",
      });
      return;
    }

    try {
      const decrypted = await decryptContent(snapshot.payload.crypto, value);
      setContent(decrypted);
      setPassphrase(value);
      unlockNote();
      setDecryptInput("");
      setShowDecryptPrompt(false);
      updateStatus({
        tone: "success",
        title: "Note unlocked",
        message: "Your encrypted note has been restored.",
      });
    } catch (error) {
      updateStatus({
        tone: "error",
        title: "Wrong passphrase",
        message:
          error instanceof Error
            ? error.message
            : "Unable to decrypt this note.",
      });
    }
  };

  const handleUnlockPrompt = (): void => {
    setShowDecryptPrompt(true);
    updateStatus(null);
    decryptInputRef.current?.focus();
  };

  const handleStartFreshNote = (): void => {
    cancelPendingHashUpdate();
    startFreshNote();
    setShowDecryptPrompt(false);
    setDecryptInput("");
    updateStatus({
      tone: "info",
      title: "Fresh note",
      message: "The locked note was cleared. Start a new note.",
    });
  };

  const handleCopyLink = async (): Promise<void> => {
    if (!shareUrl) {
      updateStatus({
        tone: "info",
        title: "Nothing to copy",
        message: "Add some text to generate a shareable link.",
      });
      return;
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard access is not available.");
      }

      await navigator.clipboard.writeText(shareUrl);
      updateStatus({
        tone: "success",
        title: "Link copied",
        message: "The shareable URL is now in your clipboard.",
      });
    } catch (error) {
      updateStatus({
        tone: "error",
        title: "Copy failed",
        message:
          error instanceof Error
            ? `${error.message} You can still select and copy it manually.`
            : "Unable to copy the link. Select and copy it manually.",
      });
    }
  };

  const lockedStatus: StatusState = snapshot.isLocked
    ? {
        tone: "warning",
        title: "Locked note",
        message:
          snapshot.lockedReason ??
          "This note is locked. Unlock it to start editing.",
        action: {
          label: "Unlock",
          onClick: handleUnlockPrompt,
        },
      }
    : null;

  const activeStatus =
    status?.tone === "error"
      ? status
      : (lockedStatus ?? lengthWarning ?? status);

  const passphraseControls = useMemo(
    () => ({
      toggleId: "passphrase-toggle",
      isEnabled: passphraseState.enabled,
      inputValue: passphraseState.input,
      onInputChange: (value: string) =>
        setPassphraseState((current: PassphraseControls) => ({
          ...current,
          input: value,
        })),
      onSet: handlePassphraseApply,
      onClear: handleClearPassphrase,
      onToggle: handleToggleChange,
    }),
    [passphraseState],
  );

  const showDecryptInput =
    showDecryptPrompt && Boolean(snapshot.payload?.isEncrypted);

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Hash Notes</h1>
        <p>
          Write a note, keep it in the URL, add a passphrase only when you need
          privacy.
        </p>
      </header>

      <StatusBanner status={activeStatus} onClear={handleStatusClear}>
        {showDecryptInput ? (
          <div className="status-decrypt">
            <input
              ref={decryptInputRef}
              type="password"
              placeholder="Passphrase for this note"
              autoComplete="current-password"
              value={decryptInput}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                setDecryptInput(event.target.value)
              }
            />
            <button type="button" className="btn" onClick={handleDecrypt}>
              Unlock
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setShowDecryptPrompt(false)}
            >
              Cancel
            </button>
          </div>
        ) : null}
        {snapshot.isLocked ? (
          <div className="status-actions">
            <button type="button" className="btn" onClick={handleUnlockPrompt}>
              Unlock
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={handleStartFreshNote}
            >
              Start fresh note
            </button>
          </div>
        ) : null}
      </StatusBanner>

      <main className="app-main">
        <section className="panel" data-slot="editor">
          <h2>Editor</h2>
          <Editor
            value={snapshot.content}
            onChange={handleEditorInput}
            onClear={handleClearNote}
            isLocked={snapshot.isLocked}
            lockedMessage={snapshot.lockedReason}
          />
          <div className="passphrase-panel">
            <div className="passphrase-row">
              <input
                type="checkbox"
                id={passphraseControls.toggleId}
                className="passphrase-toggle"
                checked={passphraseControls.isEnabled}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  handleToggleChange(event.target.checked)
                }
              />
              <label htmlFor={passphraseControls.toggleId}>
                Encrypt with passphrase
              </label>
            </div>
            <div className="passphrase-input">
              <input
                ref={passphraseInputRef}
                type="password"
                placeholder="Enter passphrase"
                autoComplete="new-password"
                disabled={passphraseDisabled}
                value={passphraseControls.inputValue}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  passphraseControls.onInputChange(event.target.value)
                }
              />
              <button
                type="button"
                className="btn"
                disabled={passphraseDisabled}
                onClick={passphraseControls.onSet}
              >
                Set passphrase
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={!canClearPassphrase}
                onClick={passphraseControls.onClear}
              >
                Clear
              </button>
            </div>
          </div>
        </section>

        <section className="panel panel-secondary" data-slot="share">
          <h2>Share</h2>
          <Share
            url={shareUrl}
            hasHash={Boolean(snapshot.hash)}
            onCopy={handleCopyLink}
          />
        </section>
      </main>
    </div>
  );
};

export default App;
