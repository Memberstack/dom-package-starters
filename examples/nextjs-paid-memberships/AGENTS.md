# Rules for this project

A Next.js App Router site with paid memberships on Memberstack. Keep these rules when you change it.

**Access**

- Check access on the server, in every page and route handler that returns member content. A check in
  a layout doesn't protect the pages below it.
- Pages: `await protect({ plan, noAccessRedirectTo, returnTo })` before reading the content.
- Route handlers and server actions: `getMemberSession()`, then `hasPlan(session, planId)`. Answer 401
  for a visitor and 403 for a member without the plan. Don't use `protect()` there.
- Hiding something in a client component is not access control. Never pass member content to a client
  component before the check.
- Keep `import "server-only"` at the top of files that hold member content or read secrets.
- Take the member ID from `session.member.id`, never from the URL, the request body or a header.

**Memberstack**

- Import from `@memberstack/server/next` on the server and `@memberstack/server/next/client` in client
  components. Get the browser SDK with `await getMemberstack()`; don't call `init()` yourself.
- Don't install `@memberstack/nextjs` or `@memberstack/react`. They are deprecated.
- `MEMBERSTACK_SECRET_KEY` stays on the server. Never give it a `NEXT_PUBLIC_` name.
- `pln_` IDs decide access. `prc_` IDs start a checkout. They are not interchangeable.
- After login, signup or logout: navigate, then `router.refresh()`.
- The page Stripe returns to must read with `{ fresh: true }` and check the plan. Reaching that page
  doesn't prove a payment.
- If the app requires a verified email, `session.member.plans` is empty until the member verifies, even
  after they pay. Use `proStatus()` for messages, so they are never asked to pay twice.
- A thrown `MemberstackServerError` means Memberstack couldn't answer. It doesn't mean "logged out".

**Next.js**

- Cache Components is on. A page that reads the member needs a `loading.tsx` in its own folder.
- Don't cache anything that depends on the member.

Run `npm run typecheck` and `npm test` after a change. The tests need no keys.

Full documentation: https://developers.memberstack.com/server-package/quick-start

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
