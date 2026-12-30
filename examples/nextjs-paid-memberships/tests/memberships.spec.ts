import { randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

const PRO_PAGE = "/issues/the-quiet-month";
const PRO_API = "/api/issues/the-quiet-month";
const PRO_TEXT = "Start with the number you need to stay open";
const FREE_PAGE = "/issues/raise-your-prices";
const FREE_API = "/api/issues/raise-your-prices";
const FREE_TEXT = "Tell your longest-standing customers first";
const PASSWORD = "correct-horse";

const mock = (path: string, body: unknown = {}) =>
  fetch(`http://127.0.0.1:4820/test/${path}`, { method: "POST", body: JSON.stringify(body) });

let email: string;
test.beforeEach(() => {
  email = `ada-${randomUUID()}@example.com`;
});

async function fillAndSubmit(page: Page, button: string, password = PASSWORD) {
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: button }).click();
}

async function signUp(page: Page) {
  await page.goto("/signup");
  await fillAndSubmit(page, "Create account");
  await expect(page).toHaveURL("/issues");
  await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
}

async function buyPro(page: Page) {
  await page.goto("/pricing");
  await page.getByRole("button", { name: "Get Pro" }).click();
  await expect(page.getByRole("heading", { name: "Pretend checkout: Pro" })).toBeVisible();
  await page.getByRole("link", { name: "Pay" }).click();
}

test.describe("who can read a Pro issue", () => {
  test("visitor: sent to log in, and the server never sends the text", async ({ page, request }) => {
    const html = await (await request.get(PRO_PAGE)).text();
    expect(html).not.toContain(PRO_TEXT);

    // The payload Next fetches on client-side navigation, asked for directly.
    const payload = await (await request.get(PRO_PAGE, { headers: { RSC: "1" } })).text();
    expect(payload).not.toContain(PRO_TEXT);

    const api = await request.get(PRO_API);
    expect(api.status()).toBe(401);
    expect(await api.text()).not.toContain(PRO_TEXT);

    await page.goto(PRO_PAGE);
    await expect(page).toHaveURL(`/login?returnTo=${encodeURIComponent(PRO_PAGE)}`);
  });

  test("free member: sent to pricing, and the server never sends the text", async ({ page }) => {
    await signUp(page);

    const html = await (await page.request.get(PRO_PAGE)).text();
    expect(html).not.toContain(PRO_TEXT);
    const api = await page.request.get(PRO_API);
    expect(api.status()).toBe(403);
    expect(await api.text()).not.toContain(PRO_TEXT);

    await page.goto(PRO_PAGE);
    await expect(page).toHaveURL("/pricing");
  });

  test("Pro member: reads it on the page and from the API", async ({ page }) => {
    await signUp(page);
    await buyPro(page);
    // Click through like a member would. Typing an address while the page refreshes itself races it.
    await page.getByRole("link", { name: "Read the archive" }).click();
    await page.getByRole("link", { name: "Planning for the quiet month" }).click();
    await expect(page.getByText(PRO_TEXT)).toBeVisible();
    const api = await page.request.get(PRO_API);
    expect(api.status()).toBe(200);
    expect(await api.text()).toContain(PRO_TEXT);
    expect(api.headers()["cache-control"]).toContain("no-store");
  });

  test("forged cookie: treated as a visitor", async ({ page, context }) => {
    const part = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const forged = `${part({ alg: "none" })}.${part({ id: "mem_admin", type: "member", aud: "app_test", exp: 9999999999 })}.x`;
    await context.addCookies(
      ["_ms-session", "_ms-mid"].map((name) => ({ name, value: forged, url: "http://localhost:4822" })),
    );
    expect((await page.request.get(PRO_API)).status()).toBe(401);
  });
});

test("a free issue needs an account but no plan", async ({ page, request }) => {
  expect((await request.get(FREE_API)).status()).toBe(401);
  expect(await (await request.get(FREE_PAGE)).text()).not.toContain(FREE_TEXT);

  await signUp(page);
  await page.goto(FREE_PAGE);
  await expect(page.getByText(FREE_TEXT)).toBeVisible();
  expect((await page.request.get(FREE_API)).status()).toBe(200);
});

test("no member text is in the browser's JavaScript", () => {
  const dir = join(process.cwd(), ".next/static");
  const scripts = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".js"));
  expect(scripts.length).toBeGreaterThan(0);
  for (const file of scripts) {
    const code = readFileSync(join(dir, file), "utf8");
    expect(code).not.toContain(PRO_TEXT);
    expect(code).not.toContain(FREE_TEXT);
    expect(code).not.toContain("sk_sb_test");
  }
});

test("log out, fail to log in, then log in and land on the page asked for", async ({ page }) => {
  await signUp(page);
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("link", { name: "Log in" })).toBeVisible();
  expect((await page.request.get(FREE_API)).status()).toBe(401);

  await page.goto(FREE_PAGE);
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  await fillAndSubmit(page, "Log in", "wrong-password");
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
  await fillAndSubmit(page, "Log in");
  await expect(page).toHaveURL(FREE_PAGE);
  await expect(page.getByText(FREE_TEXT)).toBeVisible();
});

test("a visitor who wants Pro signs up and comes back to pricing", async ({ page }) => {
  await page.goto("/pricing");
  await page.getByRole("link", { name: "Sign up to get Pro" }).click();
  await fillAndSubmit(page, "Create account");
  await expect(page).toHaveURL("/pricing");
  await expect(page.getByRole("button", { name: "Get Pro" })).toBeVisible();
});

test("backing out of checkout grants nothing", async ({ page }) => {
  await signUp(page);
  await page.goto("/pricing");
  await page.getByRole("button", { name: "Get Pro" }).click();
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL("/pricing");

  // Typing in the success address proves nothing either.
  await page.goto("/welcome?fromCheckout=true");
  await expect(page.getByRole("heading", { name: "Confirming your payment" })).toBeVisible();
  expect((await page.request.get(PRO_API)).status()).toBe(403);
});

test("a slow payment shows as pending, then becomes Pro by itself", async ({ page }) => {
  await signUp(page);
  await mock("member", { email, grantDelay: 3000 });
  await buyPro(page);
  await expect(page.getByRole("heading", { name: "Confirming your payment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Welcome to Pro" })).toBeVisible({ timeout: 10_000 });
});

test("paid but unverified: told to verify, never asked to pay twice, then let in", async ({ page }) => {
  await signUp(page);
  await mock("member", { email, verified: false });
  await buyPro(page);
  await expect(page.getByRole("heading", { name: "One more step" })).toBeVisible();
  expect((await page.request.get(PRO_API)).status()).toBe(403);
  await page.getByRole("button", { name: "Resend the email" }).click();
  await expect(page.getByText("Sent. Check your inbox.")).toBeVisible();

  await page.getByRole("link", { name: "Pricing" }).click();
  await expect(page).toHaveURL("/pricing");
  await expect(page.getByText("You’ve paid for Pro.").filter({ visible: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Get Pro" })).toHaveCount(0);

  await mock("member", { email, verified: true });
  // Where the link in the email lands. The SDK reuses a fresh answer for one second, hence the retry.
  await expect(async () => {
    await page.goto("/account?forceRefetch=true");
    await expect(page.getByText("Pro", { exact: true })).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 8000 });
  expect((await page.request.get(PRO_API)).status()).toBe(200);
});

test("a canceled plan works until its end date, then stops", async ({ page }) => {
  test.slow(); // waits out the 30 second cache
  await signUp(page);
  await buyPro(page);
  await expect(page.getByRole("heading", { name: "Welcome to Pro" })).toBeVisible();

  await mock("plan", { email, status: "ACTIVE", cancelAtDate: Date.UTC(2030, 0, 15) / 1000 });
  await page.getByRole("link", { name: "Account" }).click();
  await expect(page.getByText("January 15, 2030")).toBeVisible();
  expect((await page.request.get(PRO_API)).status()).toBe(200);

  await mock("plan", { email, status: "CANCELED" });
  // The server keeps its last answer for up to 30 seconds.
  await expect.poll(async () => (await page.request.get(PRO_API)).status(), { timeout: 40_000 }).toBe(403);
  await page.goto(PRO_PAGE);
  await expect(page).toHaveURL("/pricing");

  // They can still get to their invoices.
  await page.goto("/account");
  await page.getByRole("button", { name: "Manage billing" }).click();
  await expect(page.getByRole("heading", { name: "Pretend billing portal" })).toBeVisible();
});

test("when Memberstack is down, public pages work and Pro stays shut", async ({ page }) => {
  test.slow(); // waits out the 30 second cache
  await signUp(page);
  await mock("member", { email, down: true });
  await expect.poll(async () => (await page.request.get(PRO_API)).status(), { timeout: 40_000 }).toBe(503);

  await page.goto("/issues");
  await expect(page.getByRole("heading", { name: "Issues", exact: true })).toBeVisible();
  await page.goto(PRO_PAGE);
  await expect(page.getByRole("heading", { name: "Something went wrong" })).toBeVisible();
  await expect(page.getByText(PRO_TEXT)).toHaveCount(0);
});
