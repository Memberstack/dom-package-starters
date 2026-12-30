import "server-only";

/**
 * The paid plan. The plan ID (pln_) decides who gets in. The price ID (prc_) is what checkout
 * sells. They are easy to swap by mistake, so each one is checked before it is used.
 */
function readId(name: "PRO_PLAN_ID" | "PRO_PRICE_ID", prefix: string) {
  const value = process.env[name];
  if (!value?.startsWith(prefix) || value === `${prefix}...`) {
    throw new Error(`Set ${name} in .env.local. It starts with "${prefix}" and is on the plan's page in Memberstack.`);
  }
  return value;
}

/** What the site says Pro costs. Checkout charges the price you set in Memberstack, so keep the two the same. */
export const proPriceLabel = "$9";

export const proPlanId = () => readId("PRO_PLAN_ID", "pln_");
export const proPriceId = () => readId("PRO_PRICE_ID", "prc_");
