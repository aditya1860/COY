import "server-only";
import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getServerDemoUserId } from "@/server/auth/demo-user";
import { toPublicProfileDTO } from "@/server/serializers/profile.serializer";
import type { FeedResponseDTO } from "@/types/discover";

/**
 * Fetches the Discover feed for the server-resolved demo user.
 * Filters out the user themselves and any already-swiped profiles at the DB level.
 * Uses deterministic id ASC ordering and never queries incoming likes.
 */
export async function getDiscoverFeed(
  client: PrismaClient = prisma,
  currentUserId: string = getServerDemoUserId()
): Promise<FeedResponseDTO> {
  const profiles = await client.user.findMany({
    where: {
      id: { not: currentUserId },
      swipesReceived: {
        none: {
          swiperId: currentUserId,
        },
      },
    },
    orderBy: { id: "asc" },
  });

  return {
    profiles: profiles.map(toPublicProfileDTO),
  };
}
