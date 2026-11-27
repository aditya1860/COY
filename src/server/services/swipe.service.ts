import "server-only";
import { Prisma, type PrismaClient } from "@prisma/client";
import { prisma } from "@/server/db/prisma";
import { getServerDemoUserId } from "@/server/auth/demo-user";
import { toMatchCelebrationProfileDTO } from "@/server/serializers/profile.serializer";
import { canonicalMatchPair, isMutualLike } from "@/server/services/matching";
import type { SwipeDirection, SwipeResponseDTO } from "@/types/discover";

export class SwipeServiceError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "SwipeServiceError";
  }
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002"
  );
}

function isRetryableTransactionError(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === "P2034";
  }
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  return message.includes("sqlite_busy") || message.includes("database is locked");
}

const MAX_TX_RETRIES = 3;

export async function processSwipe(
  input: { profileId: string; direction: SwipeDirection },
  client: PrismaClient = prisma,
  currentUserId: string = getServerDemoUserId()
): Promise<SwipeResponseDTO> {
  const { profileId, direction } = input;

  if (profileId === currentUserId) {
    throw new SwipeServiceError(400, "SELF_SWIPE", "You cannot swipe on your own profile.");
  }

  for (let attempt = 1; attempt <= MAX_TX_RETRIES; attempt++) {
    try {
      return await client.$transaction(async (tx) => {
        const targetUser = await tx.user.findUnique({
          where: { id: profileId },
        });

        if (!targetUser) {
          throw new SwipeServiceError(404, "PROFILE_NOT_FOUND", "Target profile was not found.");
        }

        const existingSwipe = await tx.swipe.findUnique({
          where: {
            swiperId_targetId: {
              swiperId: currentUserId,
              targetId: profileId,
            },
          },
        });

        if (existingSwipe) {
          if (existingSwipe.direction === direction) {
            return {
              success: true,
              createdMatch: false,
              alreadyProcessed: true,
            };
          }
          throw new SwipeServiceError(
            409,
            "SWIPE_CONFLICT",
            "A different swipe has already been recorded for this profile."
          );
        }

        try {
          await tx.swipe.create({
            data: {
              swiperId: currentUserId,
              targetId: profileId,
              direction,
            },
          });
        } catch (err) {
          if (isUniqueConstraintError(err)) {
            const racedSwipe = await tx.swipe.findUnique({
              where: {
                swiperId_targetId: {
                  swiperId: currentUserId,
                  targetId: profileId,
                },
              },
            });
            if (racedSwipe?.direction === direction) {
              return {
                success: true,
                createdMatch: false,
                alreadyProcessed: true,
              };
            }
            throw new SwipeServiceError(
              409,
              "SWIPE_CONFLICT",
              "A different swipe has already been recorded for this profile."
            );
          }
          throw err;
        }

        if (direction === "PASS") {
          return {
            success: true,
            createdMatch: false,
          };
        }

        const reciprocalSwipe = await tx.swipe.findUnique({
          where: {
            swiperId_targetId: {
              swiperId: profileId,
              targetId: currentUserId,
            },
          },
        });

        if (!isMutualLike(direction, reciprocalSwipe?.direction)) {
          return {
            success: true,
            createdMatch: false,
          };
        }

        const [userAId, userBId] = canonicalMatchPair(currentUserId, profileId);

        const existingMatch = await tx.match.findUnique({
          where: {
            userAId_userBId: {
              userAId,
              userBId,
            },
          },
        });

        if (existingMatch) {
          return {
            success: true,
            createdMatch: false,
            alreadyProcessed: true,
          };
        }

        try {
          const match = await tx.match.create({
            data: {
              userAId,
              userBId,
            },
          });

          return {
            success: true,
            createdMatch: true,
            match: {
              id: match.id,
              profile: toMatchCelebrationProfileDTO(targetUser),
              matchedAt: match.createdAt.toISOString(),
            },
          };
        } catch (err) {
          if (isUniqueConstraintError(err)) {
            return {
              success: true,
              createdMatch: false,
              alreadyProcessed: true,
            };
          }
          throw err;
        }
      });
    } catch (error) {
      if (error instanceof SwipeServiceError) {
        throw error;
      }
      if (isRetryableTransactionError(error) && attempt < MAX_TX_RETRIES) {
        continue;
      }
      throw error;
    }
  }

  throw new SwipeServiceError(503, "TRANSACTION_RETRY_EXHAUSTED", "Please try again.");
}
