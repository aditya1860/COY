"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { ProfileImage } from "@/components/ui/ProfileImage";
import type { NewMatchDTO } from "@/types/discover";

interface MatchModalProps {
  match: NewMatchDTO | null;
  onKeepDiscovering: () => void;
  onViewMatches: () => void;
}

export function MatchModal({
  match,
  onKeepDiscovering,
  onViewMatches,
}: MatchModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const primaryButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!match) return;
    primaryButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onKeepDiscovering();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [match, onKeepDiscovering]);

  if (!match) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="match-modal-heading"
      aria-describedby="match-modal-description"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 px-4 backdrop-blur-sm"
    >
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="w-full max-w-sm rounded-card border border-border bg-surface p-6 text-center shadow-card-elevated sm:p-7"
      >
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-pill bg-accent-soft text-accent">
          <Sparkles className="h-6 w-6" aria-hidden="true" />
        </div>

        <h2
          id="match-modal-heading"
          className="text-2xl font-bold tracking-tight text-ink"
        >
          It&apos;s a match!
        </h2>

        <p
          id="match-modal-description"
          className="mt-2 text-sm text-ink-muted"
        >
          You and <span className="font-semibold text-ink">{match.profile.name}</span> both liked each other.
        </p>

        <div className="relative mx-auto my-6 h-32 w-32 overflow-hidden rounded-full border-4 border-accent-soft shadow-card">
          <ProfileImage
            src={match.profile.photoUrl}
            alt={`${match.profile.name}'s profile photo`}
            priority
            className="h-full w-full"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-1 right-1 flex h-8 w-8 items-center justify-center rounded-full bg-accent text-white shadow-sm"
          >
            <Heart className="h-4 w-4 fill-current" />
          </span>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            ref={primaryButtonRef}
            type="button"
            onClick={onViewMatches}
            className="min-h-[44px] w-full rounded-pill bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink shadow-button transition hover:bg-accent-hover"
          >
            View Matches
          </button>

          <button
            type="button"
            onClick={onKeepDiscovering}
            className="min-h-[44px] w-full rounded-pill border border-border-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface-subtle"
          >
            Keep Discovering
          </button>
        </div>
      </motion.div>
    </div>
  );
}
