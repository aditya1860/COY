import { PrismaClient } from "@prisma/client";
import {
  DEMO_USER_PROFILE,
  SEEDED_INCOMING_LIKER_IDS,
  SEED_PROFILES,
  type SeedProfile,
} from "./seed-data";

const prisma = new PrismaClient();

function toUserRecord(profile: SeedProfile) {
  return {
    id: profile.id,
    name: profile.name,
    age: profile.age,
    photoUrl: profile.photoUrl,
    bio: profile.bio,
    city: profile.city,
    college: profile.college,
    interests: JSON.stringify(profile.interests),
  };
}

export async function seedDatabase(client: PrismaClient = prisma) {
  const allUsers = [DEMO_USER_PROFILE, ...SEED_PROFILES];

  for (const profile of allUsers) {
    const data = toUserRecord(profile);
    await client.user.upsert({
      where: { id: profile.id },
      update: data,
      create: data,
    });
  }

  for (const likerId of SEEDED_INCOMING_LIKER_IDS) {
    await client.swipe.upsert({
      where: {
        swiperId_targetId: {
          swiperId: likerId,
          targetId: DEMO_USER_PROFILE.id,
        },
      },
      update: { direction: "LIKE" },
      create: {
        swiperId: likerId,
        targetId: DEMO_USER_PROFILE.id,
        direction: "LIKE",
      },
    });
  }
}

async function main() {
  await seedDatabase(prisma);
  console.log(
    `Seeded ${SEED_PROFILES.length} fictional profiles, 1 demo user, and ${SEEDED_INCOMING_LIKER_IDS.length} incoming likes.`
  );
}

if (require.main === module) {
  main()
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
