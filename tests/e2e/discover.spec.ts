import { execSync } from "node:child_process";
import { expect, test } from "@playwright/test";

function resetDemoDb() {
  execSync("npx tsx prisma/reset.ts", { stdio: "pipe" });
}

test.describe("Coy — Discover E2E", () => {
  test.beforeEach(() => {
    resetDemoDb();
  });

  test("renders blank Home tab and navigates to Discover with empty Matches state", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/");
    const main = page.getByRole("main", { name: "Home" });
    await expect(main).toBeVisible();
    await expect(main).toBeEmpty();

    await page.getByRole("link", { name: "Discover" }).click();
    await expect(page).toHaveURL(/\/discover$/);

    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();

    await page.getByRole("tab", { name: /Matches/ }).click();
    await expect(page.getByRole("heading", { name: "No matches yet" })).toBeVisible();
    await expect(
      page.getByText("When someone you like likes you back, they'll appear here.")
    ).toBeVisible();

    await page.getByRole("button", { name: "Back to Discover" }).click();
    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("supports desktop Pass/Like buttons, mutual match celebration, persistence, and no repeat on reload", async ({
    page,
  }) => {
    await page.goto("/discover");

    // Pass on Aanya (profile_001)
    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();
    await page.getByRole("button", { name: "Pass on profile" }).click();

    // Like Rohan (profile_002, who has a seeded incoming LIKE) -> mutual match
    await expect(page.getByRole("heading", { name: /Rohan/ })).toBeVisible();
    await page.getByRole("button", { name: "Like profile" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("heading", { name: "It's a match!" })).toBeVisible();
    await expect(dialog.getByText("You and Rohan both liked each other.")).toBeVisible();

    // Navigate to Matches from celebration modal
    await dialog.getByRole("button", { name: "View Matches" }).click();
    await expect(page.getByRole("heading", { name: /Rohan/ })).toBeVisible();

    // Reload and verify persistence + no repeat celebration + Aanya & Rohan absent from feed
    await page.reload();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Meera/ })).toBeVisible();

    await page.getByRole("tab", { name: /Matches/ }).click();
    await expect(page.getByRole("heading", { name: /Rohan/ })).toBeVisible();
  });

  test("supports keyboard shortcuts (ArrowLeft / ArrowRight) and Escape modal dismissal", async ({
    page,
  }) => {
    await page.goto("/discover");
    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();

    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("heading", { name: /Rohan/ })).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("dialog")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.getByRole("heading", { name: /Meera/ })).toBeVisible();
  });

  test("supports mobile drag gestures and cancels swipes below threshold", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/discover");

    const card = page.getByTestId("active-profile-card");
    await expect(card).toBeVisible();
    const box = await card.boundingBox();
    expect(box).not.toBeNull();

    const startX = box!.x + box!.width / 2;
    const startY = box!.y + box!.height / 2;

    // Small drag (below 95px threshold) -> should cancel and keep Aanya
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 40, startY, { steps: 5 });
    await page.mouse.up();
    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();

    // Full drag left -> PASS Aanya -> reveal Rohan
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX - 180, startY, { steps: 10 });
    await page.mouse.up();
    await expect(page.getByRole("heading", { name: /Rohan/ })).toBeVisible();
  });

  test("recovers from failed swipe request without losing the current card", async ({
    page,
  }) => {
    let shouldFail = true;
    await page.route("**/api/swipe", async (route) => {
      if (shouldFail) {
        shouldFail = false;
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ error: "Temporary server error", code: "SERVER_ERROR" }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto("/discover");
    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();

    await page.getByRole("button", { name: "Pass on profile" }).click();
    await expect(page.getByText("Temporary server error")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();

    await page.getByRole("button", { name: "Retry" }).click();
    await expect(page.getByRole("heading", { name: /Rohan/ })).toBeVisible();
  });

  test("prevents rapid double-clicking from skipping multiple profiles", async ({ page }) => {
    await page.route("**/api/swipe", async (route) => {
      await new Promise((r) => setTimeout(r, 180));
      await route.continue();
    });

    await page.goto("/discover");
    await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();

    const passBtn = page.getByRole("button", { name: "Pass on profile" });
    await passBtn.click();
    await passBtn.click({ force: true });

    await expect(page.getByRole("heading", { name: /Rohan/ })).toBeVisible();
  });

  test("displays feed exhaustion state when no profiles remain", async ({ page }) => {
    await page.route("**/api/feed", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ profiles: [] }),
      });
    });

    await page.goto("/discover");
    await expect(page.getByRole("heading", { name: "You're all caught up!" })).toBeVisible();
    await expect(
      page.getByText("You've explored everyone available right now.")
    ).toBeVisible();
  });

  test("checks responsive layouts across 320x640, 390x844, 768x1024, 1440x900 and reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const viewports = [
      { width: 320, height: 640 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1440, height: 900 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto("/discover");
      await expect(page.getByRole("heading", { name: /Aanya/ })).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(hasHorizontalOverflow).toBe(false);

      const brokenImages = await page.evaluate(() => {
        return Array.from(document.querySelectorAll("img")).filter(
          (img) => !img.complete || img.naturalWidth === 0
        ).length;
      });
      expect(brokenImages).toBe(0);
    }
  });
});
