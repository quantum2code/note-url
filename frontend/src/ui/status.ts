import type { StatusState } from "../components/StatusBanner";

const URL_LENGTH_LIMIT = 2000;

const getUrlLength = (hash: string): number => {
  if (typeof window === "undefined") {
    return hash.length;
  }

  const { origin, pathname, search } = window.location;
  return `${origin}${pathname}${search}${hash}`.length;
};

export const buildUrlLengthWarning = (
  hash: string,
  dismissedHash: string | null,
): StatusState => {
  if (!hash || dismissedHash === hash) {
    return null;
  }

  const urlLength = getUrlLength(hash);
  if (urlLength <= URL_LENGTH_LIMIT) {
    return null;
  }

  return {
    tone: "warning",
    title: "Link may be too long",
    message: `This link is ${urlLength} characters long. Some browsers may truncate long URLs, so the note might not restore fully.`,
  };
};

export const buildHashErrorStatus = (error: unknown): StatusState => {
  const message =
    error instanceof Error ? error.message : "Unable to read this link.";
  const title = message.toLowerCase().includes("unknown hash version")
    ? "Unsupported link"
    : "Invalid link";

  return {
    tone: "error",
    title,
    message,
  };
};

export { URL_LENGTH_LIMIT };
