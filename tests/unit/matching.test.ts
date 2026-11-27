import { describe, expect, it } from "vitest";
import type { User } from "@prisma/client";
import { canonicalMatchPair, isMutualLike } from "@/server/services/matching";
import { swipeRequestSchema } from "@/server/validators/swipe.validator";
import {
  toMatchItemDTO,
  toPublicProfileDTO,
} from "@/server/serializers/profile.serializer";
import {
  calculateCardRotation,
  calculateSwipeProgress,
  resolveSwipeCommit,
  SWIPE_DISTANCE_THRESHOLD,
} from "@/lib/gesture-thresholds";

describe("matching logic", () => {
  it("orders canonical match pairs deterministically regardless of input order", () => {
    expect(canonicalMatchPair("demo_user", "profile_002")).toEqual([
      "demo_user",
      "profile_002",
    ]);
    expect(canonicalMatchPair("profile_002", "demo_user")).toEqual([
      "demo_user",
      "profile_002",
    ]);
  });

  it("throws when attempting to pair a user with themselves", () => {
    expect(() => canonicalMatchPair("demo_user", "demo_user")).toThrow();
  });

  it("creates a match only on mutual LIKE", () => {
    expect(isMutualLike("LIKE", "LIKE")).toBe(true);
    expect(isMutualLike("LIKE", "PASS")).toBe(false);
    expect(isMutualLike("LIKE", null)).toBe(false);
    expect(isMutualLike("LIKE", undefined)).toBe(false);
    expect(isMutualLike("PASS", "LIKE")).toBe(false);
    expect(isMutualLike("PASS", "PASS")).toBe(false);
  });
});

describe("swipeRequestSchema validation", () => {
  it("accepts valid LIKE and PASS payloads", () => {
    expect(
      swipeRequestSchema.safeParse({ profileId: "profile_001", direction: "LIKE" }).success
    ).toBe(true);
    expect(
      swipeRequestSchema.safeParse({ profileId: "profile_001", direction: "PASS" }).success
    ).toBe(true);
  });

  it("rejects invalid direction, missing profileId, and extra identity fields", () => {
    expect(
      swipeRequestSchema.safeParse({ profileId: "profile_001", direction: "SUPERLIKE" }).success
    ).toBe(false);
    expect(
      swipeRequestSchema.safeParse({ profileId: "", direction: "LIKE" }).success
    ).toBe(false);
    expect(
      swipeRequestSchema.safeParse({ direction: "LIKE" }).success
    ).toBe(false);
    expect(
      swipeRequestSchema.safeParse({
        profileId: "profile_001",
        direction: "LIKE",
        userId: "attacker",
      }).success
    ).toBe(false);
  });
});

describe("DTO serialization privacy allowlists", () => {
  it("strips private incoming-like and internal fields from PublicProfileDTO", () => {
    const rawUserWithExtras = {
      id: "profile_002",
      name: "Rohan",
      age: 24,
      photoUrl: "/profiles/profile_002.svg",
      bio: "Building small web tools.",
      city: "Bengaluru",
      college: "PES University",
      interests: JSON.stringify(["Cycling", "Tech"]),
      createdAt: new Date("2026-01-01T00:00:00Z"),
      likedBy: ["demo_user"],
      likedCurrentUser: true,
      incomingLikes: 1,
      isSecretAdmirer: true,
      hasLikedYou: true,
      reciprocalSwipe: "LIKE",
    } as unknown as User;

    const dto = toPublicProfileDTO(rawUserWithExtras);
    expect(Object.keys(dto).sort()).toEqual([
      "age",
      "bio",
      "city",
      "college",
      "id",
      "interests",
      "name",
      "photoUrl",
    ]);
    expect(dto.interests).toEqual(["Cycling", "Tech"]);
    expect("likedCurrentUser" in dto).toBe(false);
    expect("hasLikedYou" in dto).toBe(false);
    expect("isSecretAdmirer" in dto).toBe(false);
  });

  it("serializes MatchItemDTO with ISO timestamp and allowlisted profile fields", () => {
    const user: User = {
      id: "profile_002",
      name: "Rohan",
      age: 24,
      photoUrl: "/profiles/profile_002.svg",
      bio: "Bio",
      city: "Bengaluru",
      college: "PES University",
      interests: JSON.stringify(["Cycling"]),
      createdAt: new Date("2026-01-01T00:00:00Z"),
    };

    const matchDto = toMatchItemDTO("match_1", user, new Date("2026-02-01T10:00:00.000Z"));
    expect(matchDto).toEqual({
      id: "match_1",
      profile: {
        id: "profile_002",
        name: "Rohan",
        age: 24,
        photoUrl: "/profiles/profile_002.svg",
        city: "Bengaluru",
        college: "PES University",
        interests: ["Cycling"],
      },
      matchedAt: "2026-02-01T10:00:00.000Z",
    });
  });
});

describe("gesture commitment thresholds", () => {
  it("commits LIKE or PASS when displacement exceeds threshold", () => {
    expect(resolveSwipeCommit(SWIPE_DISTANCE_THRESHOLD, 0)).toBe("LIKE");
    expect(resolveSwipeCommit(-SWIPE_DISTANCE_THRESHOLD, 0)).toBe("PASS");
  });

  it("commits on high-velocity flick with minimal travel and cancels below threshold", () => {
    expect(resolveSwipeCommit(35, 500)).toBe("LIKE");
    expect(resolveSwipeCommit(-35, -500)).toBe("PASS");
    expect(resolveSwipeCommit(40, 100)).toBeNull();
    expect(resolveSwipeCommit(-40, -100)).toBeNull();
  });

  it("clamps swipe progress and card rotation", () => {
    expect(calculateSwipeProgress(500)).toBe(1);
    expect(calculateSwipeProgress(-500)).toBe(-1);
    expect(calculateCardRotation(1000)).toBe(12);
    expect(calculateCardRotation(-1000)).toBe(-12);
  });
});
