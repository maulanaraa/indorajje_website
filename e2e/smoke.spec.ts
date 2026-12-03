import { expect, test } from "@playwright/test";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/rates",
  "/faq",
  "/contact",
  "/track",
  "/track/RB-98210",
  "/login",
  "/register",
  "/policy/privacy-policy",
];

const PORTAL_AND_ADMIN_ROUTES = [
  "/dashboard",
  "/dashboard/warehouse",
  "/dashboard/self-shopping",
  "/dashboard/assisted-shopping",
  "/dashboard/shipments",
  "/dashboard/invoices",
  "/dashboard/account",
  "/admin/login",
  "/admin",
  "/admin/packages",
  "/admin/packages/ap-1",
  "/admin/shipments",
  "/admin/shipments/as-1",
  "/admin/shopping",
  "/admin/shopping/sr-1",
  "/admin/customers",
  "/admin/my-suite",
  "/admin/reports",
];

test.describe("IndoRaajje Smoke & Interactive Flows", () => {
  for (const route of [...PUBLIC_ROUTES, ...PORTAL_AND_ADMIN_ROUTES]) {
    test(`renders ${route} without page errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("body")).not.toBeEmpty();
      expect(errors).toEqual([]);
    });
  }

  test("admin header notifications and profile Change Password modal work", async ({ page }) => {
    await page.goto("/admin", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Notifications" }).click();
    await expect(page.getByText("Mark all read")).toBeVisible();
    await page.getByText("Mark all read").click();
    await expect(page.getByText("Notifications (0)")).toBeVisible();

    await page.getByRole("button", { name: "Admin profile menu" }).click();
    await expect(page.getByText("IndoRaajje Admin · v1.0.9")).toBeVisible();
    await page.getByRole("button", { name: "Change Password" }).click();
    await expect(page.getByRole("heading", { name: "Change Password" })).toBeVisible();
  });
});
