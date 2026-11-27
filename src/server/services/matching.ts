import "server-only";

/**
 * Computes a deterministic, canonical unordered pair [userAId, userBId]
 * so that a single Match record represents the pair regardless of who swiped second.
 */
export function canonicalMatchPair(userOneId: string, userTwoId: string): [string, string] {
  if (userOneId === userTwoId) {
    throw new Error("Cannot create a canonical match pair with identical user IDs.");
  }
  return userOneId < userTwoId ? [userOneId, userTwoId] : [userTwoId, userOneId];
}

/**
 * Determines whether a swipe should trigger a new mutual match check.
 */
export function isMutualLike(
  direction: "LIKE" | "PASS",
  reciprocalDirection: string | null | undefined
): boolean {
  return direction === "LIKE" && reciprocalDirection === "LIKE";
}
