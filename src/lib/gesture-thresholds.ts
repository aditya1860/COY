import type { SwipeDirection } from "@/types/discover";

export const SWIPE_DISTANCE_THRESHOLD = 95;
export const SWIPE_VELOCITY_THRESHOLD = 450;
export const MAX_CARD_ROTATION_DEG = 12;

/**
 * Determines whether a horizontal drag gesture commits a LIKE, PASS, or cancels.
 * Commits if either displacement exceeds SWIPE_DISTANCE_THRESHOLD or flick velocity
 * in the same direction exceeds SWIPE_VELOCITY_THRESHOLD with minimal travel.
 */
export function resolveSwipeCommit(
  offsetX: number,
  velocityX: number
): SwipeDirection | null {
  if (offsetX >= SWIPE_DISTANCE_THRESHOLD) {
    return "LIKE";
  }
  if (offsetX <= -SWIPE_DISTANCE_THRESHOLD) {
    return "PASS";
  }
  if (velocityX >= SWIPE_VELOCITY_THRESHOLD && offsetX > 24) {
    return "LIKE";
  }
  if (velocityX <= -SWIPE_VELOCITY_THRESHOLD && offsetX < -24) {
    return "PASS";
  }
  return null;
}

/**
 * Normalizes horizontal drag offset into [-1, 1] for progressive badge opacity.
 */
export function calculateSwipeProgress(
  offsetX: number,
  threshold: number = SWIPE_DISTANCE_THRESHOLD
): number {
  if (threshold <= 0) return 0;
  const ratio = offsetX / threshold;
  return Math.max(-1, Math.min(1, ratio));
}

/**
 * Computes subtle card rotation in degrees based on horizontal drag offset.
 */
export function calculateCardRotation(
  offsetX: number,
  maxDeg: number = MAX_CARD_ROTATION_DEG
): number {
  const normalized = Math.max(-1, Math.min(1, offsetX / 220));
  return normalized * maxDeg;
}
