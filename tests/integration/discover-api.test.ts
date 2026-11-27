import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { seedDatabase } from "../../prisma/seed";
import { getDiscoverFeed } from "@/server/services/feed.service";
import { getMatchesForUser } from "@/server/services/match.service";
import { processSwipe, SwipeServiceError } from "@/server/services/swipe.service";
import { GET as getFeedRoute } from "@/app/api/feed/route";
import { POST as postSwipeRoute } from "@/app/api/swipe/route";
import { GET as getMatchesRoute } from "@/app/api/matches/route";

const TEST_DB_PATH = path.resolve(process.cwd(), "prisma", "test-integration.db");
const TEST_DB_URL = `file:${TEST_DB_PATH.replace(/\\/g, "/")}`;

let testPrisma: PrismaClient;

const FORBIDDEN_PRIVACY_KEYS = [
  "likedBy",
  "likedCurrentUser",
  "incomingLikes",
  "isSecretAdmirer",
  "hasLikedYou",
  "reciprocalSwipe",
];

describe("Discover API & Matching Integration", () => {
  beforeAll(() => {
    process.env.DATABASE_URL = TEST_DB_URL;
    process.env.DEMO_USER_ID = "demo_user";

    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }

    execSync("npx prisma db push --skip-generate", {
      env: { ...process.env, DATABASE_URL: TEST_DB_URL },
      stdio: "pipe",
    });

    testPrisma = new PrismaClient({
      datasources: { db: { url: TEST_DB_URL } },
    });
  });

  beforeEach(async () => {
    await testPrisma.$transaction([
      testPrisma.match.deleteMany(),
      testPrisma.swipe.deleteMany(),
      testPrisma.user.deleteMany(),
    ]);
    await seedDatabase(testPrisma);
  });

  afterAll(async () => {
    await testPrisma?.$disconnect();
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  it("1-2. returns 36 seeded profiles in deterministic order and excludes demo_user", async () => {
    const feed = await getDiscoverFeed(testPrisma, "demo_user");
    expect(feed.profiles).toHaveLength(36);
    expect(feed.profiles.some((p) => p.id === "demo_user")).toBe(false);
    expect(feed.profiles[0]?.id).toBe("profile_001");
    expect(feed.profiles[1]?.id).toBe("profile_002");
  });

  it("3-5. hides liked & passed profiles from feed and does not match on one-sided LIKE", async () => {
    const likeRes = await processSwipe(
      { profileId: "profile_001", direction: "LIKE" },
      testPrisma,
      "demo_user"
    );
    expect(likeRes).toEqual({ success: true, createdMatch: false });

    const passRes = await processSwipe(
      { profileId: "profile_003", direction: "PASS" },
      testPrisma,
      "demo_user"
    );
    expect(passRes).toEqual({ success: true, createdMatch: false });

    const feed = await getDiscoverFeed(testPrisma, "demo_user");
    expect(feed.profiles).toHaveLength(34);
    expect(feed.profiles.some((p) => p.id === "profile_001")).toBe(false);
    expect(feed.profiles.some((p) => p.id === "profile_003")).toBe(false);

    const matches = await getMatchesForUser(testPrisma, "demo_user");
    expect(matches.matches).toHaveLength(0);
  });

  it("6. creates exactly one match on reciprocal LIKE", async () => {
    const res = await processSwipe(
      { profileId: "profile_002", direction: "LIKE" },
      testPrisma,
      "demo_user"
    );
    expect(res.success).toBe(true);
    expect(res.createdMatch).toBe(true);
    expect(res.match?.profile.id).toBe("profile_002");

    const matches = await getMatchesForUser(testPrisma, "demo_user");
    expect(matches.matches).toHaveLength(1);
    expect(matches.matches[0]?.profile.id).toBe("profile_002");
  });

  it("7. PASS never creates a match even when reciprocal LIKE exists", async () => {
    const res = await processSwipe(
      { profileId: "profile_002", direction: "PASS" },
      testPrisma,
      "demo_user"
    );
    expect(res).toEqual({ success: true, createdMatch: false });

    const matches = await getMatchesForUser(testPrisma, "demo_user");
    expect(matches.matches).toHaveLength(0);
  });

  it("8-9. handles identical repeated swipes idempotently and rejects conflicting swipes with 409", async () => {
    const first = await processSwipe(
      { profileId: "profile_002", direction: "LIKE" },
      testPrisma,
      "demo_user"
    );
    expect(first.createdMatch).toBe(true);

    const replay = await processSwipe(
      { profileId: "profile_002", direction: "LIKE" },
      testPrisma,
      "demo_user"
    );
    expect(replay).toEqual({
      success: true,
      createdMatch: false,
      alreadyProcessed: true,
    });

    await expect(
      processSwipe({ profileId: "profile_002", direction: "PASS" }, testPrisma, "demo_user")
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "SWIPE_CONFLICT",
    });
  });

  it("10-11. rejects unknown profiles (404), self-swipes (400), and invalid payloads via route", async () => {
    await expect(
      processSwipe({ profileId: "non_existent", direction: "LIKE" }, testPrisma, "demo_user")
    ).rejects.toMatchObject({ statusCode: 404 });

    await expect(
      processSwipe({ profileId: "demo_user", direction: "LIKE" }, testPrisma, "demo_user")
    ).rejects.toBeInstanceOf(SwipeServiceError);

    const invalidReq = new Request("http://localhost:3000/api/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId: "profile_001", direction: "INVALID" }),
    });
    const invalidRes = await postSwipeRoute(invalidReq);
    expect(invalidRes.status).toBe(400);
  });

  it("12. prevents duplicate matches under concurrent identical swipe requests", async () => {
    const results = await Promise.all([
      processSwipe({ profileId: "profile_004", direction: "LIKE" }, testPrisma, "demo_user"),
      processSwipe({ profileId: "profile_004", direction: "LIKE" }, testPrisma, "demo_user"),
      processSwipe({ profileId: "profile_004", direction: "LIKE" }, testPrisma, "demo_user"),
    ]);

    const createdCount = results.filter((r) => r.createdMatch).length;
    expect(createdCount).toBe(1);

    const matchRows = await testPrisma.match.findMany();
    expect(matchRows).toHaveLength(1);
  });

  it("13. GET /api/matches returns only current user's mutual matches sorted newest-first", async () => {
    // Create an unrelated match between two other users
    await testPrisma.swipe.createMany({
      data: [
        { swiperId: "profile_005", targetId: "profile_006", direction: "LIKE" },
        { swiperId: "profile_006", targetId: "profile_005", direction: "LIKE" },
      ],
    });
    await testPrisma.match.create({
      data: { userAId: "profile_005", userBId: "profile_006" },
    });

    await processSwipe({ profileId: "profile_002", direction: "LIKE" }, testPrisma, "demo_user");
    await new Promise((r) => setTimeout(r, 15));
    await processSwipe({ profileId: "profile_004", direction: "LIKE" }, testPrisma, "demo_user");

    const matches = await getMatchesForUser(testPrisma, "demo_user");
    expect(matches.matches).toHaveLength(2);
    expect(matches.matches[0]?.profile.id).toBe("profile_004");
    expect(matches.matches[1]?.profile.id).toBe("profile_002");
  });

  it("14. feed responses never expose incoming-like metadata", async () => {
    const feed = await getDiscoverFeed(testPrisma, "demo_user");
    const serialized = JSON.stringify(feed);
    for (const key of FORBIDDEN_PRIVACY_KEYS) {
      expect(serialized).not.toContain(key);
    }
  });

  it("15-16. preserves DB state across client reconnection and avoids partial writes on failure", async () => {
    await processSwipe({ profileId: "profile_002", direction: "LIKE" }, testPrisma, "demo_user");
    await expect(
      processSwipe({ profileId: "unknown_id", direction: "LIKE" }, testPrisma, "demo_user")
    ).rejects.toThrow();

    await testPrisma.$disconnect();
    const reconnected = new PrismaClient({
      datasources: { db: { url: TEST_DB_URL } },
    });

    const matches = await getMatchesForUser(reconnected, "demo_user");
    const feed = await getDiscoverFeed(reconnected, "demo_user");
    expect(matches.matches).toHaveLength(1);
    expect(feed.profiles.some((p) => p.id === "profile_002")).toBe(false);
    await reconnected.$disconnect();
  });

  it("17-18. sets private no-store cache headers and rejects identity-override attempts", async () => {
    const feedRes = await getFeedRoute();
    expect(feedRes.headers.get("cache-control")).toContain("no-store");
    expect(feedRes.headers.get("cache-control")).toContain("private");

    const matchesRes = await getMatchesRoute();
    expect(matchesRes.headers.get("cache-control")).toContain("no-store");
    expect(matchesRes.headers.get("cache-control")).toContain("private");

    const spoofReq = new Request("http://localhost:3000/api/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        profileId: "profile_002",
        direction: "LIKE",
        userId: "profile_005",
      }),
    });
    const spoofRes = await postSwipeRoute(spoofReq);
    expect(spoofRes.status).toBe(400);
    expect(spoofRes.headers.get("cache-control")).toContain("no-store");
  });
});
