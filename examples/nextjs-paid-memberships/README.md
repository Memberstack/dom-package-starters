# Paid memberships with Next.js, Memberstack and Stripe

A small newsletter site with a members-only archive. People sign up, pay monthly through Stripe
Checkout, and read paid issues that are checked **on the server**. Copy it, or point your coding agent
at it.

**[Try the live demo](https://nextjs-paid-memberships.vercel.app)**. It runs in Test Mode, so you can sign up and pay with
Stripe's test card, `4242 4242 4242 4242`.

- Email signup, login, logout and password reset
- A free tier (any account) and a paid tier (Pro)
- Stripe Checkout, and Stripe's customer portal to cancel or change card
- Paid pages and a paid API route
- Browser tests that try to read paid content without paying

Next.js 16 App Router, TypeScript, [`@memberstack/server`](https://www.npmjs.com/package/@memberstack/server)
and [`@memberstack/dom`](https://www.npmjs.com/package/@memberstack/dom). No database, and no webhooks to write.

## Who can see what

| | Free issue | Pro issue (page) | Pro issue (API) |
|---|---|---|---|
| Visitor | Sent to `/login` | Sent to `/login` | `401` |
| Free member | Can read | Sent to `/pricing` | `403` |
| Pro member | Can read | Can read | `200` |

Refused requests never contain the text of the issue, so there is nothing to find in the page source.

## Set it up

You need Node 20.9 or later and a [Memberstack](https://www.memberstack.com) app. Test Mode is free.

1. **Connect Stripe** in the Memberstack dashboard.
2. **Create a paid plan** called Pro with a monthly price.
3. **Copy four values** into `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   | Variable | Where it is |
   |---|---|
   | `NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY` | Developer → Keys & IDs. Starts with `pk_sb_` |
   | `MEMBERSTACK_SECRET_KEY` | Developer → Keys & IDs. Starts with `sk_sb_`. Keep it private |
   | `PRO_PLAN_ID` | Plans → Pro. Starts with `pln_` |
   | `PRO_PRICE_ID` | Plans → Pro. Starts with `prc_` |

4. **Run it:**

   ```bash
   npm install
   npm run dev
   ```

Sign up at [localhost:3000](http://localhost:3000), open a Pro issue, and pay with Stripe's test card
`4242 4242 4242 4242`, any future date and any CVC.

## Deploy it to Vercel

Do steps 1 and 2 above first, so you have your keys and plan IDs. Then:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FMemberstack%2Fdom-package-starters%2Ftree%2Fmain%2Fexamples%2Fnextjs-paid-memberships&project-name=my-membership-site&repository-name=my-membership-site&env=NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY%2CMEMBERSTACK_SECRET_KEY%2CPRO_PLAN_ID%2CPRO_PRICE_ID&envDescription=Your%20Memberstack%20Test%20Mode%20keys%2C%20and%20the%20IDs%20of%20your%20paid%20plan%20and%20its%20price.&envLink=https%3A%2F%2Fgithub.com%2FMemberstack%2Fdom-package-starters%2Ftree%2Fmain%2Fexamples%2Fnextjs-paid-memberships%23set-it-up)

Vercel copies this app to your own Git account, asks for the four values in the table, and puts it
online. Start with your Test Mode keys, and try a purchase with the test card before you go live.

## How the gate works

A page calls `protect()` before it uses the content:

```tsx
await protect({ plan: proPlanId(), noAccessRedirectTo: "/pricing", returnTo });
```

A route handler answers with a status code instead:

```ts
const session = await getMemberSession();
if (!session) return json({ error: "Log in to read this issue" }, 401);
if (!hasPlan(session, proPlanId())) return json({ error: "This issue needs the Pro plan" }, 403);
```

| File | What it does |
|---|---|
| `app/issues/[slug]/page.tsx` | The gated page |
| `app/api/issues/[slug]/route.ts` | The gated API route |
| `app/pricing/buy-button.tsx` | Starts Stripe Checkout |
| `app/welcome/page.tsx` | Where Stripe returns. Waits for the plan, not for the URL |
| `app/account/page.tsx` | Current plan, end date and the billing portal |
| `lib/issues.ts` | The demo content. Replace it with your database or CMS, and keep paid content out of public repositories |
| `lib/access.ts` | Tells "hasn't paid" apart from "paid, but hasn't verified their email" |
| `lib/plans.ts` | The plan and price IDs, and the price shown on the site. Checkout charges the price set in Memberstack, so keep them the same |

## When someone cancels

They cancel in Stripe's portal, from the account page. By default, they keep Pro until the end of the
period they paid for, and the account page shows that date. To end access right away instead, turn on
**Cancel subscriptions immediately** in Memberstack under **Settings → Stripe**.

Once the plan ends, Memberstack stops listing it and the gate closes. The server remembers each answer
for up to 30 seconds, so allow that long for a change to show.

## If you require a verified email

Members get no plan access until they verify, even if they've paid. The pricing, welcome and account
pages say so and can resend the email. In Memberstack, set **Plans → Default settings → Redirects → On
Signup / On Purchase** to `/account`, so the link in that email lands on a page that opens Pro right
away.

## Test it

```bash
npx playwright install chromium   # once
npm test
```

The tests build the app and run it against a local stand-in for Memberstack and Stripe. They need no
keys and take no payments. They don't replace one real purchase in Test Mode before you launch.

## Go live

Set all four variables on your host, with your live keys in place of the test ones. Live keys start with
`pk_` and `sk_`, without `sb`. Don't mix live and test keys. The plan and price IDs stay the same.

On Vercel, change them under **Settings → Environment Variables**, then redeploy. The new values don't
reach a deployment that's already running.

## Learn more

- [Next.js quick start](https://developers.memberstack.com/server-package/quick-start)
- [Protecting pages and API routes](https://developers.memberstack.com/server-package/nextjs)
- [Checkout and paid plans](https://developers.memberstack.com/server-package/checkout)

`AGENTS.md` has the rules for coding agents working in this project.
