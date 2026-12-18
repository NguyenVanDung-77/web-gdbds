import { expect, test } from "@playwright/test";

const LOCAL_ORIGIN = "http://127.0.0.1:4173";

const fixtureProperty = {
  id: 1,
  code: "FIX-P1",
  title: "Fixture Property",
  slug: "fixture-property",
  project: null,
  propertyType: {
    id: 1,
    name: "Can ho",
    slug: "can-ho",
    status: "ACTIVE",
  },
  transactionType: "SALE",
  address: "Fixture Address",
  price: 2500000000,
  currency: "VND",
  priceNegotiable: false,
  area: 75,
  bedrooms: 2,
  bathrooms: 2,
  status: "AVAILABLE",
  featured: true,
  verified: false,
  amenities: [],
  createdAt: "2026-01-01T00:00:00",
  updatedAt: "2026-01-01T00:00:00",
};

function json(route, body, status = 200) {
  return route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function mockApi(route, url, method) {
  const path = url.pathname;

  if (path === "/api/auth/login" && method === "POST") {
    return json(route, {
      accessToken: "fixture-token",
      user: {
        id: 2,
        fullName: "Fixture User",
        email: "user@example.test",
        role: "USER",
        status: "ACTIVE",
      },
    });
  }

  if (path === "/api/properties" && method === "GET") {
    return json(route, {
      content: [fixtureProperty],
      page: 0,
      size: 12,
      totalElements: 1,
      totalPages: 1,
      first: true,
      last: true,
      hasNext: false,
      hasPrevious: false,
    });
  }

  if (/^\/api\/properties\/\d+\/images$/.test(path)) {
    return json(route, []);
  }

  if (path === "/api/property-types") {
    return json(route, [
      { id: 1, name: "Can ho", slug: "can-ho", status: "ACTIVE" },
    ]);
  }

  if (path === "/api/projects") {
    return json(route, []);
  }

  if (/^\/api\/projects\/\d+\/images(\/type\/[A-Z_]+)?$/.test(path)) {
    return json(route, []);
  }

  return json(route, null);
}

test.beforeEach(async ({ page }) => {
  await page.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (url.origin !== LOCAL_ORIGIN) {
      // Block real Google, Turnstile, map, mail or analytics traffic.
      return route.abort();
    }

    if (url.pathname.startsWith("/api/")) {
      return mockApi(route, url, request.method());
    }

    return route.continue();
  });
});

test("homepage renders without external services", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("VẠN TÍNH LAND");
  await expect(page.locator("main.vt-home-page")).toBeVisible();
  await expect(page.locator(".vt-home-search-button")).toBeVisible();
  await expect(page.locator("h1").first()).toBeVisible();
});

test("property list renders API results", async ({ page }) => {
  await page.goto("/properties");

  await expect(page.locator(".property-card")).toHaveCount(1);
  await expect(page.locator(".property-card")).toContainText(
    "Fixture Property"
  );
  await expect(
    page.locator('a.property-card[href="/properties/fixture-property"]')
  ).toBeVisible();
});

test("login page signs in through mocked API", async ({ page }) => {
  await page.goto("/login");

  await expect(page.locator("#vt-email-login")).toBeVisible();
  await page.fill("#vt-email-login", "user@example.test");
  await page.fill("#vt-password-login", "FixturePass123");
  await page.locator("form.vt-auth-form button[type='submit']").click();

  await expect(page).toHaveURL(`${LOCAL_ORIGIN}/`);
  await expect(page).toHaveTitle("VẠN TÍNH LAND");
  await expect(page.locator("main.vt-home-page")).toBeVisible();
});
