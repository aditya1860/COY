"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { DiscoverSubNav, type DiscoverSubTab } from "@/components/navigation/DiscoverSubNav";
import { SwipeDeck } from "@/components/discover/SwipeDeck";
import { SwipeActions } from "@/components/discover/SwipeActions";
import { MatchModal } from "@/components/discover/MatchModal";
import { EmptyFeedState } from "@/components/discover/EmptyFeedState";
import { MatchesView } from "@/components/matches/MatchesView";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { useKeyboardSwipe } from "@/hooks/useKeyboardSwipe";
import {
  ApiClientError,
  fetchDiscoverFeed,
  fetchMatches,
  submitSwipe,
} from "@/lib/api-client";
import type {
  MatchItemDTO,
  NewMatchDTO,
  PublicProfileDTO,
  SwipeDirection,
} from "@/types/discover";

export function DiscoverShell() {
  const [activeTab, setActiveTab] = useState<DiscoverSubTab>("discover");

  const [profiles, setProfiles] = useState<PublicProfileDTO[]>([]);
  const [isLoadingFeed, setIsLoadingFeed] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);

  const [matches, setMatches] = useState<MatchItemDTO[]>([]);
  const [isLoadingMatches, setIsLoadingMatches] = useState(true);
  const [matchesError, setMatchesError] = useState<string | null>(null);

  const [isSubmittingSwipe, setIsSubmittingSwipe] = useState(false);
  const [swipeError, setSwipeError] = useState<{
    message: string;
    direction: SwipeDirection;
  } | null>(null);

  const [activeMatchModal, setActiveMatchModal] = useState<NewMatchDTO | null>(null);
  const swipeLockRef = useRef(false);

  const loadFeed = useCallback(async () => {
    setIsLoadingFeed(true);
    setFeedError(null);
    try {
      const data = await fetchDiscoverFeed();
      setProfiles(data.profiles);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to load profiles. Check your connection and try again.";
      setFeedError(message);
    } finally {
      setIsLoadingFeed(false);
    }
  }, []);

  const loadMatches = useCallback(async () => {
    setIsLoadingMatches(true);
    setMatchesError(null);
    try {
      const data = await fetchMatches();
      setMatches(data.matches);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to load matches. Please try again.";
      setMatchesError(message);
    } finally {
      setIsLoadingMatches(false);
    }
  }, []);

  useEffect(() => {
    void loadFeed();
    void loadMatches();
  }, [loadFeed, loadMatches]);

  const handleTabChange = useCallback(
    (tab: DiscoverSubTab) => {
      setActiveTab(tab);
      if (tab === "matches") {
        void loadMatches();
      }
    },
    [loadMatches]
  );

  const handleSwipe = useCallback(
    async (direction: SwipeDirection): Promise<boolean> => {
      const currentProfile = profiles[0];
      if (!currentProfile || swipeLockRef.current) {
        return false;
      }

      swipeLockRef.current = true;
      setIsSubmittingSwipe(true);
      setSwipeError(null);

      try {
        const result = await submitSwipe(currentProfile.id, direction);

        setProfiles((prev) => prev.filter((p) => p.id !== currentProfile.id));

        if (result.createdMatch && result.match) {
          setActiveMatchModal(result.match);
          void loadMatches();
        }
        return true;
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 409) {
          // Stale tab reconciliation: profile was already swiped elsewhere
          await loadFeed();
          return true;
        }

        const message =
          error instanceof ApiClientError
            ? error.message
            : "Could not save your swipe. Please check your connection and retry.";
        setSwipeError({ message, direction });
        return false;
      } finally {
        swipeLockRef.current = false;
        setIsSubmittingSwipe(false);
      }
    },
    [profiles, loadFeed, loadMatches]
  );

  useKeyboardSwipe({
    enabled:
      activeTab === "discover" &&
      !isLoadingFeed &&
      profiles.length > 0 &&
      !isSubmittingSwipe &&
      activeMatchModal === null,
    onSwipe: (direction) => {
      void handleSwipe(direction);
    },
  });

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-6 pt-4 sm:px-6 sm:pt-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-ink">
              coy<span className="text-accent">.</span>
            </h1>
            <span className="text-xs font-medium text-ink-subtle">Discover</span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-pill bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted shadow-sm sm:hidden">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Mutual only
          </span>
        </div>

        <div className="flex items-center justify-between gap-3">
          <DiscoverSubNav
            activeTab={activeTab}
            onChange={handleTabChange}
            matchCount={matches.length}
          />

          <span className="hidden items-center gap-1.5 rounded-pill border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted shadow-sm sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Likes stay private unless mutual
          </span>
        </div>
      </header>

      <section
        id="panel-discover"
        role="tabpanel"
        aria-labelledby="tab-discover"
        hidden={activeTab !== "discover"}
        className="mt-5 flex flex-1 flex-col items-center justify-center gap-4 sm:mt-6"
      >
        {activeTab === "discover" && (
          <>
            {swipeError && (
              <div className="w-full max-w-[380px]">
                <ErrorBanner
                  message={swipeError.message}
                  onRetry={() => void handleSwipe(swipeError.direction)}
                  retryLabel="Retry"
                />
              </div>
            )}

            {isLoadingFeed ? (
              <div
                aria-busy="true"
                aria-label="Loading profiles"
                className="w-full max-w-[360px] animate-pulse overflow-hidden rounded-card border border-border bg-surface shadow-card sm:max-w-[380px]"
              >
                <div className="h-56 w-full bg-surface-subtle sm:h-72" />
                <div className="space-y-3 p-5">
                  <div className="h-6 w-36 rounded bg-surface-subtle" />
                  <div className="h-4 w-44 rounded bg-surface-subtle" />
                  <div className="h-12 w-full rounded bg-surface-subtle" />
                </div>
              </div>
            ) : feedError ? (
              <div className="w-full max-w-[380px]">
                <ErrorBanner message={feedError} onRetry={() => void loadFeed()} />
              </div>
            ) : profiles.length === 0 ? (
              <EmptyFeedState
                onViewMatches={() => handleTabChange("matches")}
                onRefresh={() => void loadFeed()}
                isRefreshing={isLoadingFeed}
              />
            ) : (
              <>
                <SwipeDeck
                  profiles={profiles}
                  isSubmitting={isSubmittingSwipe}
                  onSwipe={handleSwipe}
                />
                <SwipeActions
                  disabled={isSubmittingSwipe}
                  onSwipe={(direction) => void handleSwipe(direction)}
                />
              </>
            )}
          </>
        )}
      </section>

      <section
        id="panel-matches"
        role="tabpanel"
        aria-labelledby="tab-matches"
        hidden={activeTab !== "matches"}
        className="mt-6 flex-1"
      >
        {activeTab === "matches" && (
          <MatchesView
            matches={matches}
            isLoading={isLoadingMatches}
            error={matchesError}
            onRetry={() => void loadMatches()}
            onBackToDiscover={() => handleTabChange("discover")}
          />
        )}
      </section>

      <MatchModal
        match={activeMatchModal}
        onKeepDiscovering={() => setActiveMatchModal(null)}
        onViewMatches={() => {
          setActiveMatchModal(null);
          handleTabChange("matches");
        }}
      />
    </main>
  );
}
