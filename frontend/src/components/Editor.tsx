import React from "react";

type EditorProps = {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  isLocked?: boolean;
  lockedMessage?: string | null;
};

const Editor = ({
  value,
  onChange,
  onClear,
  isLocked = false,
  lockedMessage = null,
}: EditorProps) => {
  return (
    <div className="editor">
      <textarea
        className="editor-textarea"
        placeholder="Write your note here..."
        rows={12}
        disabled={isLocked}
        aria-disabled={isLocked}
        value={value}
        onChange={(event: React.ChangeEvent<HTMLTextAreaElement>) =>
          onChange(event.target.value)
        }
      />
      {isLocked ? (
        <p className="panel-hint">
          {lockedMessage ?? "This note is locked. Unlock it to start editing."}
        </p>
      ) : null}
      <div className="editor-actions">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onClear}
          disabled={isLocked}
        >
          Clear note
        </button>
      </div>
    </div>
  );
};

export default Editor;
