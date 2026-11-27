import "server-only";
import type { User } from "@prisma/client";
import type {
  MatchCelebrationProfileDTO,
  MatchItemDTO,
  MatchProfileDTO,
  PublicProfileDTO,
} from "@/types/discover";

export function parseInterests(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((item): item is string => typeof item === "string");
    }
    return [];
  } catch {
    return [];
  }
}

/**
 * Explicit allowlist serializer for Discover feed profiles.
 * Strips all internal or relationship fields.
 */
export function toPublicProfileDTO(user: User): PublicProfileDTO {
  return {
    id: user.id,
    name: user.name,
    age: user.age,
    photoUrl: user.photoUrl,
    bio: user.bio,
    city: user.city,
    college: user.college ?? null,
    interests: parseInterests(user.interests),
  };
}

export function toMatchCelebrationProfileDTO(user: User): MatchCelebrationProfileDTO {
  return {
    id: user.id,
    name: user.name,
    photoUrl: user.photoUrl,
  };
}

export function toMatchProfileDTO(user: User): MatchProfileDTO {
  return {
    id: user.id,
    name: user.name,
    age: user.age,
    photoUrl: user.photoUrl,
    city: user.city,
    college: user.college ?? null,
    interests: parseInterests(user.interests),
  };
}

export function toMatchItemDTO(
  matchId: string,
  otherUser: User,
  matchedAt: Date
): MatchItemDTO {
  return {
    id: matchId,
    profile: toMatchProfileDTO(otherUser),
    matchedAt: matchedAt.toISOString(),
  };
}
