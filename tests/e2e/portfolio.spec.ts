import { expect, test } from "@playwright/test";

test.describe("Portfolio End-to-End Verification", () => {
  test("homepage loads personalized editorial chapters, TVS Credit E.P.I.C Season 8, profile portrait, and has no horizontal overflow", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.goto("/", { waitUntil: "networkidle" });

    const skipBtn = page.getByRole("button", { name: /skip/i });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    await expect(page.getByRole("heading", { level: 1 })).toContainText("CHARAN");
    await expect(page.getByText("BUILDING INTELLIGENT SYSTEMS.")).toBeVisible();
    await expect(page.getByText("Top 9 Campus Ambassador Across India — TVS Credit E.P.I.C Season 8")).toBeVisible();
    await expect(page.getByText("FROM IDEA TO DEPLOYMENT", { exact: false })).toBeVisible();

    const heroImg = page.locator("img[alt*='Charan Kumar Reddy']").first();
    await expect(heroImg).toBeVisible();
    const naturalWidth = await heroImg.evaluate((el: HTMLImageElement) => el.naturalWidth);
    expect(naturalWidth).toBeGreaterThan(0);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);

    expect(consoleErrors).toEqual([]);
  });

  test("full-screen menu, projects, detail page, certifications badges, terminal prompt, coding profiles, and resume work", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const skipBtn = page.getByRole("button", { name: /skip/i });
    if (await skipBtn.isVisible().catch(() => false)) {
      await skipBtn.click();
    }

    await page.getByRole("button", { name: /Open menu/i }).click();
    await expect(page.getByRole("dialog", { name: "Full-Screen Chapter Navigation" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.goto("/projects", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Projects Showcase/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Explore Project Details/i }).first()).toBeVisible();

    await page.goto("/projects/learnova-student", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Learnova Student/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Open Live Deployment/i })).toHaveAttribute(
      "href",
      "https://aditya-learning-portel.vercel.app"
    );

    await page.goto("/certifications", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Certifications & Badges/i })).toBeVisible();
    const badgeImg = page.locator("img[alt*='Google AI Professional Certificate']");
    await expect(badgeImg).toBeVisible();

    await page.goto("/terminal", { waitUntil: "networkidle" });
    await expect(page.getByText("visitor@charan-portfolio:~$")).toBeVisible();
    const termInput = page.getByLabel("Terminal command input");
    await termInput.fill("whoami");
    await termInput.press("Enter");
    await expect(page.getByText("Aditya University").first()).toBeVisible();

    await termInput.fill("leetcode");
    await termInput.press("Enter");
    await expect(page.getByText("https://leetcode.com/u/charan2026").last()).toBeVisible();

    await termInput.fill("coding");
    await termInput.press("Enter");
    await expect(page.getByText("Verified Coding & Developer Profiles").last()).toBeVisible();

    await termInput.fill("gfg");
    await termInput.press("Enter");
    await expect(page.getByText("https://geeksforgeeks.org/profile/24b11az6df").last()).toBeVisible();

    await page.goto("/coding-profiles", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: /Coding Profiles & Developer Analytics/i })
    ).toBeVisible();
    await expect(page.getByText("@charan2026")).toBeVisible();
    await expect(page.getByText("@24b11ai195")).toBeVisible();
    await expect(page.getByText("@charan70")).toBeVisible();
    await expect(page.getByText("@24b11az6df")).toBeVisible();

    await page.goto("/resume", { waitUntil: "networkidle" });
    await expect(page.getByRole("link", { name: /Download Original PDF/i })).toHaveAttribute(
      "href",
      "/resume/Charan_Kumar_Reddy_Resume_updated.pdf"
    );
  });

  test("command palette and contact form submission work", async ({ page }) => {
    await page.goto("/contact", { waitUntil: "networkidle" });

    await page.getByLabel("Open Command Palette").click();
    await expect(page.getByRole("dialog", { name: "Global Command Palette" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByLabel(/01 — Name/i).fill("Playwright Reviewer");
    await page.getByLabel(/02 — Email/i).fill("reviewer@example.com");
    await page.getByLabel(/05 — Subject/i).fill("Portfolio Verification");
    await page.getByLabel(/06 — Message/i).fill("Testing end-to-end contact submission validation.");
    await page.getByRole("button", { name: /Send Inquiry/i }).click();

    await expect(page.getByRole("status")).toContainText(/Message|saved|session/i);
  });

  test("admin login route renders auth gate cleanly", async ({ page }) => {
    await page.goto("/admin/login", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: /Portfolio Admin Login/i })).toBeVisible();
  });
});
