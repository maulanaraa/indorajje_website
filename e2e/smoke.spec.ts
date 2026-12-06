import { expect, test, type Page } from "@playwright/test";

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
  "/admin/login",
  "/policy/privacy-policy",
];

const CUSTOMER_ROUTES = [
  "/dashboard",
  "/dashboard/warehouse",
  "/dashboard/self-shopping",
  "/dashboard/assisted-shopping",
  "/dashboard/shipments",
  "/dashboard/invoices",
  "/dashboard/account",
];

const ADMIN_ROUTES = [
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

async function mockAuthSession(page: Page, role: "CUSTOMER" | "SUPER_ADMIN") {
  const user =
    role === "SUPER_ADMIN"
      ? { id: "u-admin", name: "Super Admin", email: "superadmin@indoraajje.id", suiteNo: "ADMIN", role: "SUPER_ADMIN" }
      : { id: "u-cust", name: "Customer Test", email: "customer@indoraajje.id", suiteNo: "RB-1051", role: "CUSTOMER" };

  await page.route("**/api/v1/auth/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ user }),
    })
  );

  await page.addInitScript((u) => {
    window.localStorage.setItem("indoraajje_access_token", "e2e-test-token");
    window.localStorage.setItem("indoraajje_refresh_token", "e2e-refresh-token");
    window.localStorage.setItem("indoraajje_user", JSON.stringify(u));
  }, user);
}

test.describe("IndoRaajje Smoke & Auth-Guarded Flows", () => {
  for (const route of PUBLIC_ROUTES) {
    test(`renders public ${route} without page errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("body")).not.toBeEmpty();
      expect(errors).toEqual([]);
    });
  }

  test("unauthenticated /dashboard and /admin redirect to login", async ({ page }) => {
    await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/login$/);

    await page.goto("/admin", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/admin\/login$/);
  });

  for (const route of CUSTOMER_ROUTES) {
    test(`renders authenticated customer ${route} without page errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await mockAuthSession(page, "CUSTOMER");

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("body")).not.toBeEmpty();
      expect(errors).toEqual([]);
    });
  }

  for (const route of ADMIN_ROUTES) {
    test(`renders authenticated admin ${route} without page errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await mockAuthSession(page, "SUPER_ADMIN");

      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBeLessThan(400);
      await expect(page.locator("body")).not.toBeEmpty();
      expect(errors).toEqual([]);
    });
  }

  test("admin header hides Customer Portal button and notifications/profile work", async ({ page }) => {
    await mockAuthSession(page, "SUPER_ADMIN");
    await page.goto("/admin", { waitUntil: "networkidle" });

    await expect(page.getByRole("link", { name: "Customer Portal" })).toHaveCount(0);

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
