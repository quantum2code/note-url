import React, { useRef } from "react";

type ShareProps = {
  url: string;
  hasHash: boolean;
  onCopy: () => void;
};

const Share = ({ url, hasHash, onCopy }: ShareProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleFocus = (): void => {
    inputRef.current?.select();
  };

  return (
    <div className="share">
      <p className="share-hint">
        Copy this link to open the exact note in another tab or browser.
      </p>
      <div className="share-input">
        <button
          type="button"
          className="btn"
          onClick={onCopy}
          disabled={!hasHash}
        >
          Copy link
        </button>
      </div>
      <p className="share-meta">
        {hasHash
          ? "The link updates as you type."
          : "Nothing to share yet. Start typing to create a link."}
      </p>
    </div>
  );
};

export default Share;
