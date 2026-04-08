import React, { useEffect, useMemo, useRef, useState } from "react";
import { decryptContent, encryptContent } from "./crypto";
import Editor from "./components/Editor";
import Button from "./components/Button";
import Input from "./components/Input";
import StatusBanner, { type StatusState } from "./components/StatusBanner";
import Share from "./ui/share";
import { buildHashErrorStatus, buildUrlLengthWarning } from "./ui/status";
import {
  clearNote,
  clearPassphrase,
  getPassphrase,
  getState,
  restoreFromLocation,
  setContent,
  setHashPayload,
  setPassphrase,
  subscribe,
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

const App = () => {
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
  const activeStatus =
    status?.tone === "error" ? status : (lengthWarning ?? status);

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
        return;
      }

      if (!payload.isEncrypted) {
        updateStatus(null);
        return;
      }

      setShowDecryptPrompt(true);
      updateStatus({
        tone: "warning",
        title: "Encrypted note",
        message: "This note is encrypted. Enter the passphrase to unlock it.",
      });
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
    const hasContent = Boolean(snapshot.content);

    if (hasContent) {
      await applyHashUpdate(snapshot.content, value);
    }

    if (snapshot.payload?.isEncrypted) {
      updateStatus({
        tone: "warning",
        title: "Encrypted note",
        message: "Use the decrypt prompt below to unlock this note.",
      });
      return;
    }
    if (!hasContent) {
      updateStatus({
        tone: "info",
        title: "Passphrase set",
        message: "Add some text to generate an encrypted hash.",
      });
      return;
    }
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

  const showPassphraseOverlay = Boolean(
    snapshot.payload?.isEncrypted && !snapshot.content,
  );

  return (
    <div className="">
      <header className="">
        <h1 className="font-bold text-4xl ">#ash Notes</h1>
        <p className="ml-1">Write disposable notes ...</p>
      </header>

      <main className="flex w-full gap-7">
        <section
          className="bg-white rounded-4xl decoration-0 overflow-hidden relative shadow-xl"
          data-slot="editor"
        >
          {showPassphraseOverlay ? (
            <div className="absolute size-full bg-black/20 backdrop-blur-2xl z-10 flex flex-col items-center justify-center gap-3 rounded-[31px] border-4 border-neutral-200">
              <h2 className="font-medium">Note is locked!</h2>
              <Input
                ref={decryptInputRef}
                type="password"
                placeholder="Enter the passphrase"
                value={decryptInput}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setDecryptInput(event.target.value)
                }
              />
              <Button onClick={handleDecrypt}>Decrypt</Button>
            </div>
          ) : null}
          <div className="p-5 px-8">
            <Editor
              value={snapshot.content}
              onChange={handleEditorInput}
              onClear={handleClearNote}
            />
          </div>
          <div className=" bg-linear-to-b from-yellow-400/30 to-yellow-500/50 p-5 flex-col">
            <div className="flex gap-2 items-center pl-1 mb-4">
              <input
                type="checkbox"
                id={passphraseControls.toggleId}
                className="passphrase-toggle"
                checked={passphraseControls.isEnabled}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  handleToggleChange(event.target.checked)
                }
              />
              <label
                htmlFor={passphraseControls.toggleId}
                className="font-medium"
              >
                Encrypt with passphrase
              </label>
            </div>
            {
              <div className="flex justify-between gap-6">
                <Input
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
                <div className="flex gap-2">
                  <Button
                    type="button"
                    disabled={passphraseDisabled}
                    onClick={passphraseControls.onSet}
                  >
                    Set passphrase
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={!canClearPassphrase}
                    onClick={passphraseControls.onClear}
                  >
                    Clear
                  </Button>
                </div>
              </div>
            }
          </div>
        </section>

        <section
          className="rounded-4xl p-5 px-6 bg-linear-to-b from-white/90 to-white/50 h-fit"
          data-slot="share"
        >
          <h2 className="font-medium text-xl">Share</h2>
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
