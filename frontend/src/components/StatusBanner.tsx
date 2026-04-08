import React from "react";

type StatusTone = "info" | "success" | "warning" | "error";

type StatusAction = {
  label: string;
  onClick: () => void;
};

type StatusState = {
  tone?: StatusTone;
  title?: string;
  message: string;
  action?: StatusAction;
} | null;

type StatusBannerProps = {
  status: StatusState;
  onClear: () => void;
  children?: React.ReactNode;
};

const getTone = (tone?: StatusTone): StatusTone => tone ?? "info";

const StatusBanner = ({ status, onClear, children }: StatusBannerProps) => {
  if (!status) {
    return <section className="status-banner is-hidden" aria-hidden="true" />;
  }

  const tone = getTone(status.tone);
  const hasTitle = Boolean(status.title);

  return (
    <section
      className="status-banner"
      data-tone={tone}
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
    >
      <span className="status-indicator" aria-hidden="true" />
      <div className="status-content">
        <p className="status-title" hidden={!hasTitle}>
          {status.title}
        </p>
        <p className="status-message">{status.message}</p>
        {children ? <div className="status-extra">{children}</div> : null}
      </div>
      {status.action ? (
        <button
          className="status-action"
          type="button"
          onClick={status.action.onClick}
        >
          {status.action.label}
        </button>
      ) : (
        <button
          className="status-action"
          type="button"
          onClick={onClear}
          aria-label="Dismiss"
        >
          Dismiss
        </button>
      )}
    </section>
  );
};

export type { StatusState, StatusTone };
export default StatusBanner;
