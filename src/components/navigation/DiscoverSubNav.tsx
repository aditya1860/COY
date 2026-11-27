"use client";

import { Heart, Sparkles } from "lucide-react";

export type DiscoverSubTab = "discover" | "matches";

interface DiscoverSubNavProps {
  activeTab: DiscoverSubTab;
  onChange: (tab: DiscoverSubTab) => void;
  matchCount?: number;
}

export function DiscoverSubNav({ activeTab, onChange, matchCount }: DiscoverSubNavProps) {
  return (
    <div
      role="tablist"
      aria-label="Discover sections"
      className="inline-flex items-center rounded-pill border border-border bg-surface p-1 shadow-button"
    >
      <button
        type="button"
        role="tab"
        id="tab-discover"
        aria-selected={activeTab === "discover"}
        aria-controls="panel-discover"
        onClick={() => onChange("discover")}
        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-pill px-4 py-1.5 text-sm font-medium transition-all ${
          activeTab === "discover"
            ? "bg-ink text-accent-ink shadow-sm"
            : "text-ink-muted hover:text-ink"
        }`}
      >
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>Discover</span>
      </button>

      <button
        type="button"
        role="tab"
        id="tab-matches"
        aria-selected={activeTab === "matches"}
        aria-controls="panel-matches"
        onClick={() => onChange("matches")}
        className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-pill px-4 py-1.5 text-sm font-medium transition-all ${
          activeTab === "matches"
            ? "bg-accent text-accent-ink shadow-sm"
            : "text-ink-muted hover:text-ink"
        }`}
      >
        <Heart className="h-4 w-4" aria-hidden="true" />
        <span>Matches</span>
        {typeof matchCount === "number" && matchCount > 0 && (
          <span
            className={`ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-pill px-1.5 text-xs font-semibold ${
              activeTab === "matches"
                ? "bg-white/20 text-white"
                : "bg-accent-soft text-accent"
            }`}
          >
            {matchCount}
          </span>
        )}
      </button>
    </div>
  );
}
