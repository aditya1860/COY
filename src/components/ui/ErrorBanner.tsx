"use client";

import { AlertCircle, RefreshCw } from "lucide-react";

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorBanner({
  message,
  onRetry,
  retryLabel = "Try again",
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-accent/25 bg-accent-soft/75 px-4 py-3 text-sm text-ink"
    >
      <div className="flex items-center gap-2.5">
        <AlertCircle className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-pill bg-surface px-3 py-1 text-xs font-semibold text-ink shadow-sm transition hover:bg-surface-subtle"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  );
}
