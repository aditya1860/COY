"use client";

import { CalendarHeart, Compass, GraduationCap, Heart, MapPin } from "lucide-react";
import { ProfileImage } from "@/components/ui/ProfileImage";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import type { MatchItemDTO } from "@/types/discover";

interface MatchesViewProps {
  matches: MatchItemDTO[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onBackToDiscover: () => void;
}

function formatMatchDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Recently matched";
  return `Matched ${new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date)}`;
}

export function MatchesView({
  matches,
  isLoading,
  error,
  onRetry,
  onBackToDiscover,
}: MatchesViewProps) {
  if (isLoading) {
    return (
      <div aria-busy="true" aria-label="Loading matches" className="grid gap-3 sm:grid-cols-2">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="flex animate-pulse items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm"
          >
            <div className="h-16 w-16 shrink-0 rounded-2xl bg-surface-subtle" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-28 rounded bg-surface-subtle" />
              <div className="h-3 w-40 rounded bg-surface-subtle" />
              <div className="h-3 w-24 rounded bg-surface-subtle" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorBanner message={error} onRetry={onRetry} />;
  }

  if (matches.length === 0) {
    return (
      <section
        aria-label="No matches yet"
        className="mx-auto flex w-full max-w-sm flex-col items-center rounded-card border border-border bg-surface p-7 text-center shadow-card"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-pill bg-accent-soft text-accent">
          <Heart className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2 className="text-xl font-bold text-ink">No matches yet</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          When someone you like likes you back, they&apos;ll appear here.
        </p>

        <button
          type="button"
          onClick={onBackToDiscover}
          className="mt-6 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-button transition hover:bg-accent-hover"
        >
          <Compass className="h-4 w-4" aria-hidden="true" />
          <span>Back to Discover</span>
        </button>
      </section>
    );
  }

  return (
    <ul aria-label="Mutual matches" className="grid gap-3 sm:grid-cols-2">
      {matches.map(({ id, profile, matchedAt }) => {
        const locationLabel = profile.college
          ? `${profile.college} · ${profile.city}`
          : profile.city;

        return (
          <li
            key={id}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 shadow-card transition hover:shadow-card-elevated"
          >
            <div className="flex items-start gap-3.5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl border border-border bg-surface-subtle">
                <ProfileImage
                  src={profile.photoUrl}
                  alt={`${profile.name}'s profile photo`}
                  className="h-full w-full"
                />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-bold text-ink">
                  {profile.name}{" "}
                  <span className="font-medium text-ink-muted">{profile.age}</span>
                </h3>

                <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted">
                  {profile.college ? (
                    <GraduationCap className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  ) : (
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  )}
                  <span className="truncate">{locationLabel}</span>
                </p>

                <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-ink-subtle">
                  <CalendarHeart className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <time dateTime={matchedAt}>{formatMatchDate(matchedAt)}</time>
                </p>
              </div>
            </div>

            {profile.interests.length > 0 && (
              <ul aria-label="Shared interests" className="flex flex-wrap gap-1.5">
                {profile.interests.slice(0, 3).map((interest) => (
                  <li
                    key={interest}
                    className="rounded-pill border border-border bg-surface-subtle px-2.5 py-0.5 text-[11px] font-medium text-ink-muted"
                  >
                    {interest}
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
