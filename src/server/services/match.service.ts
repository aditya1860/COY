import "server-only";
import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getServerDemoUserId } from "@/server/auth/demo-user";
import { toMatchItemDTO } from "@/server/serializers/profile.serializer";
import type { MatchesResponseDTO } from "@/types/discover";

/**
 * Returns mutual matches belonging strictly to the server-resolved demo user,
 * sorted from newest to oldest. Verifies mutual LIKE swipes as defense-in-depth.
 */
export async function getMatchesForUser(
  client: PrismaClient = prisma,
  currentUserId: string = getServerDemoUserId()
): Promise<MatchesResponseDTO> {
  const matches = await client.match.findMany({
    where: {
      OR: [{ userAId: currentUserId }, { userBId: currentUserId }],
    },
    include: {
      userA: true,
      userB: true,
    },
    orderBy: { createdAt: "desc" },
  });

  if (matches.length === 0) {
    return { matches: [] };
  }

  const otherUserIds = matches.map((m) =>
    m.userAId === currentUserId ? m.userBId : m.userAId
  );

  // Defense-in-depth: confirm genuine mutual LIKEs exist for every returned match
  const mutualSwipes = await client.swipe.findMany({
    where: {
      direction: "LIKE",
      OR: [
        { swiperId: currentUserId, targetId: { in: otherUserIds } },
        { swiperId: { in: otherUserIds }, targetId: currentUserId },
      ],
    },
    select: {
      swiperId: true,
      targetId: true,
    },
  });

  const likedByMe = new Set(
    mutualSwipes.filter((s) => s.swiperId === currentUserId).map((s) => s.targetId)
  );
  const likedMe = new Set(
    mutualSwipes.filter((s) => s.targetId === currentUserId).map((s) => s.swiperId)
  );

  const verifiedMatches = matches
    .filter((m) => {
      const otherId = m.userAId === currentUserId ? m.userBId : m.userAId;
      return likedByMe.has(otherId) && likedMe.has(otherId);
    })
    .map((m) => {
      const otherUser = m.userAId === currentUserId ? m.userB : m.userA;
      return toMatchItemDTO(m.id, otherUser, m.createdAt);
    });

  return { matches: verifiedMatches };
}
