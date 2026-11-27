"use client";

import { useEffect } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type PanInfo,
} from "framer-motion";
import { ProfileCard } from "@/components/discover/ProfileCard";
import {
  MAX_CARD_ROTATION_DEG,
  resolveSwipeCommit,
  SWIPE_DISTANCE_THRESHOLD,
} from "@/lib/gesture-thresholds";
import type { PublicProfileDTO, SwipeDirection } from "@/types/discover";

interface SwipeDeckProps {
  profiles: PublicProfileDTO[];
  isSubmitting: boolean;
  onSwipe: (direction: SwipeDirection) => Promise<boolean>;
}

export function SwipeDeck({ profiles, isSubmitting, onSwipe }: SwipeDeckProps) {
  const activeProfile = profiles[0];
  const nextProfile = profiles[1];
  const shouldReduceMotion = useReducedMotion();

  const x = useMotionValue(0);
  const rotate = useTransform(
    x,
    [-220, 0, 220],
    shouldReduceMotion ? [0, 0, 0] : [-MAX_CARD_ROTATION_DEG, 0, MAX_CARD_ROTATION_DEG]
  );
  const likeOpacity = useTransform(x, [20, SWIPE_DISTANCE_THRESHOLD], [0, 1]);
  const passOpacity = useTransform(x, [-SWIPE_DISTANCE_THRESHOLD, -20], [1, 0]);

  useEffect(() => {
    x.set(0);
  }, [activeProfile?.id, x]);

  useEffect(() => {
    if (!nextProfile?.photoUrl) return;
    const img = new window.Image();
    img.src = nextProfile.photoUrl;
  }, [nextProfile?.photoUrl]);

  if (!activeProfile) {
    return null;
  }

  async function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (isSubmitting) {
      animate(x, 0, { type: "spring", stiffness: 360, damping: 28 });
      return;
    }

    const committed = resolveSwipeCommit(info.offset.x, info.velocity.x);
    if (!committed) {
      animate(x, 0, { type: "spring", stiffness: 380, damping: 28 });
      return;
    }

    const exitTarget = committed === "LIKE" ? 360 : -360;
    if (!shouldReduceMotion) {
      await animate(x, exitTarget, { duration: 0.16, ease: "easeOut" });
    }

    const succeeded = await onSwipe(committed);
    if (!succeeded) {
      animate(x, 0, { type: "spring", stiffness: 380, damping: 28 });
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-[360px] sm:max-w-[380px]">
      {nextProfile && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 translate-y-2 scale-[0.96] opacity-60"
        >
          <ProfileCard profile={nextProfile} />
        </div>
      )}

      <motion.div
        key={activeProfile.id}
        data-testid="active-profile-card"
        style={{ x, rotate, touchAction: "pan-y" }}
        drag={isSubmitting ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.55}
        dragDirectionLock
        onDragEnd={handleDragEnd}
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0.85, scale: 0.98 }}
        animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.18 }}
        className={`relative z-10 ${isSubmitting ? "cursor-wait" : "cursor-grab active:cursor-grabbing"}`}
      >
        <motion.div
          aria-hidden="true"
          style={{ opacity: likeOpacity }}
          className="pointer-events-none absolute left-5 top-5 z-20 rounded-xl border-2 border-like bg-like-soft/95 px-3.5 py-1 text-sm font-extrabold tracking-wider text-like shadow-sm"
        >
          LIKE
        </motion.div>

        <motion.div
          aria-hidden="true"
          style={{ opacity: passOpacity }}
          className="pointer-events-none absolute right-5 top-5 z-20 rounded-xl border-2 border-pass bg-pass-soft/95 px-3.5 py-1 text-sm font-extrabold tracking-wider text-pass shadow-sm"
        >
          PASS
        </motion.div>

        <ProfileCard profile={activeProfile} priority />
      </motion.div>
    </div>
  );
}
