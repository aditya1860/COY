"use client";

import { Heart, X } from "lucide-react";
import type { SwipeDirection } from "@/types/discover";

interface SwipeActionsProps {
  disabled: boolean;
  onSwipe: (direction: SwipeDirection) => void;
}

export function SwipeActions({ disabled, onSwipe }: SwipeActionsProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center justify-center gap-5">
        <button
          type="button"
          onClick={() => onSwipe("PASS")}
          disabled={disabled}
          aria-label="Pass on profile"
          className="flex h-14 w-14 items-center justify-center rounded-pill border border-border-strong bg-surface text-pass shadow-button transition hover:scale-105 hover:bg-pass-soft active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:h-16 sm:w-16"
        >
          <X className="h-7 w-7" strokeWidth={2.25} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onSwipe("LIKE")}
          disabled={disabled}
          aria-label="Like profile"
          className="flex h-14 w-14 items-center justify-center rounded-pill bg-accent text-accent-ink shadow-card transition hover:scale-105 hover:bg-accent-hover active:scale-95 disabled:cursor-not-allowed disabled:opacity-50 sm:h-16 sm:w-16"
        >
          <Heart className="h-7 w-7 fill-current" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <p className="hidden text-xs text-ink-subtle sm:block">
        Use <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans text-[11px]">←</kbd> to pass or{" "}
        <kbd className="rounded border border-border bg-surface px-1.5 py-0.5 font-sans text-[11px]">→</kbd> to like
      </p>
    </div>
  );
}
