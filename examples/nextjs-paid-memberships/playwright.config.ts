import { defineConfig, devices } from "@playwright/test";

/**
 * Runs a production build of this app against tests/mock-memberstack.mjs.
 * Nothing here contacts Memberstack or Stripe, and these values are not real keys.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true, // each test signs up its own member
  workers: 4,
  use: { baseURL: "http://localhost:4822", trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    { command: "node tests/mock-memberstack.mjs", url: "http://127.0.0.1:4820/test/health" },
    {
      command: "npm run build && npm run start -- -p 4822",
      url: "http://localhost:4822",
      timeout: 180_000,
      env: {
        NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY: "pk_sb_test",
        NEXT_PUBLIC_MEMBERSTACK_DOMAIN: "http://127.0.0.1:4820",
        MEMBERSTACK_SECRET_KEY: "sk_sb_test",
        MEMBERSTACK_ADMIN_API_URL: "http://127.0.0.1:4820/admin",
        MEMBERSTACK_JWKS_URL: "http://127.0.0.1:4820/keys.json",
        PRO_PLAN_ID: "pln_pro",
        PRO_PRICE_ID: "prc_pro_monthly",
      },
    },
  ],
});
