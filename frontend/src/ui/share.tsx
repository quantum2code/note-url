import React, { useRef, useState } from "react";
import { PiLink, PiLinkBreak } from "react-icons/pi";

type ShareProps = {
  url: string;
  hasHash: boolean;
  onCopy: () => void;
};

const Share = ({ url, hasHash, onCopy }: ShareProps) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isClicked, setIsClicked] = useState(false);
  const handleFocus = (): void => {
    inputRef.current?.select();
  };

  return (
    <div className=" max-w-65 ">
      <p className="text-black/60 mb-5 px-1">
        Copy this link to open the exact note in another tab or browser.
      </p>
      <div>
        <button
          type="button"
          className="bg-green-800 w-full py-3 rounded-2xl text-white font-medium flex items-center justify-center gap-2"
          onClick={() => {
            onCopy();
            setIsClicked(true);
          }}
          disabled={!hasHash}
        >
          {isClicked ? <PiLinkBreak size={"20"} /> : <PiLink size={"20"} />}
          Copy link
        </button>
      </div>
      <p className="share-meta">
        {hasHash
          ? null
          : "Nothing to share yet. Start typing to create a link."}
      </p>
    </div>
  );
};

export default Share;
