import { PrismaClient } from "@prisma/client";
import { seedDatabase } from "./seed";

const prisma = new PrismaClient();

/**
 * Explicit development-only database reset script for demonstrations.
 * Clears all matches, swipes, and users, then re-runs the deterministic seed.
 */
async function resetDatabase() {
  await prisma.$transaction([
    prisma.match.deleteMany(),
    prisma.swipe.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  await seedDatabase(prisma);
  console.log("Database reset complete. All swipes/matches cleared and seed data restored.");
}

resetDatabase()
  .catch((err) => {
    console.error("Database reset failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
