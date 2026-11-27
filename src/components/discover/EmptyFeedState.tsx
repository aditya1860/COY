"use client";

import { CheckCircle2, RefreshCw } from "lucide-react";

interface EmptyFeedStateProps {
  onViewMatches: () => void;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export function EmptyFeedState({
  onViewMatches,
  onRefresh,
  isRefreshing = false,
}: EmptyFeedStateProps) {
  return (
    <section
      aria-label="Feed caught up"
      className="mx-auto flex w-full max-w-sm flex-col items-center rounded-card border border-border bg-surface p-7 text-center shadow-card"
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-pill bg-accent-soft text-accent">
        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
      </div>

      <h2 className="text-xl font-bold text-ink">You&apos;re all caught up!</h2>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">
        You&apos;ve explored everyone available right now.
      </p>

      <div className="mt-6 flex w-full flex-col gap-2.5">
        <button
          type="button"
          onClick={onViewMatches}
          className="min-h-[44px] w-full rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-button transition hover:bg-accent-hover"
        >
          View Matches
        </button>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isRefreshing}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-pill border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-subtle disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{isRefreshing ? "Refreshing..." : "Refresh feed"}</span>
        </button>
      </div>
    </section>
  );
}
