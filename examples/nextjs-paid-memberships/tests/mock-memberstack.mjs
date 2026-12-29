/**
 * A local stand-in for Memberstack and Stripe, so the tests need no account, keys or card.
 * It is only for tests: it covers just the calls this example makes, and its data lives in memory.
 *
 *   :4820 Memberstack's browser API, its Admin API (under /admin) and its key file
 *   :4821 a pretend Stripe page, on another site from the app, as in real life
 */
import crypto from "node:crypto";
import http from "node:http";

const API = "http://127.0.0.1:4820";
const STRIPE = "http://127.0.0.1:4821";
const APP_ID = "app_test";
const PRO = "pln_pro";

const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test", alg: "RS256", use: "sig" };
const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

// Everything is stored per member, so tests can run at the same time without affecting each other.
//   down: the Admin API answers 500 for them · grantDelay: ms between paying and the plan arriving
//   verified: false = no plans in their session, like an app that requires a verified email
const members = new Map();

const byEmail = (email) => [...members.values()].find((member) => member.email === email);

function createToken(id) {
  const now = Math.floor(Date.now() / 1000);
  const claims = { id, type: "member", aud: APP_ID, iss: API, iat: now, exp: now + 86400, jti: crypto.randomUUID() };
  const input = `${encode({ alg: "RS256", typ: "JWT", kid: "test" })}.${encode(claims)}`;
  return `${input}.${crypto.sign("RSA-SHA256", Buffer.from(input), privateKey).toString("base64url")}`;
}

function readToken(token) {
  const [head, body, signature] = String(token ?? "").split(".");
  if (!signature) return null;
  const valid = crypto.verify("RSA-SHA256", Buffer.from(`${head}.${body}`), publicKey, Buffer.from(signature, "base64url"));
  return valid ? JSON.parse(Buffer.from(body, "base64url").toString()) : null;
}

const memberOutput = (member) => ({
  id: member.id,
  verified: member.verified,
  auth: { email: member.email, hasPassword: true, providers: [] },
  customFields: {},
  metaData: {},
  permissions: [],
  loginRedirect: "/",
  stripeCustomerId: member.plan ? "cus_test" : null,
  planConnections: member.plan ? [member.plan] : [],
});

const setPlan = (member, status, cancelAtDate = null) => {
  member.plan = {
    id: "con_test",
    planId: PRO,
    type: "SUBSCRIPTION",
    status,
    active: status === "ACTIVE",
    payment: { amount: 10, currency: "usd", priceId: "prc_pro_monthly", cancelAtDate },
  };
};

const app = {
  id: APP_ID,
  name: "Test",
  mode: "sandbox",
  plans: [],
  contentGroups: [],
  customFields: [],
  authProviders: [],
  experiments: { stopped: [] },
  additionalAuthMethods: { passwordless: { enabled: false, isDefault: false } },
  branding: { logo: null, colors: { lightMode: { primaryButton: "#000" } } },
};

async function readBody(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

async function api(req, res) {
  const { pathname } = new URL(req.url, API);
  const route = `${req.method} ${pathname}`;
  const send = (status, body) => {
    res.writeHead(status, {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": req.headers.origin ?? "*",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": req.headers["access-control-request-headers"] ?? "*",
    });
    res.end(JSON.stringify(body));
  };
  if (req.method === "OPTIONS") return send(200, {});

  const body = await readBody(req);
  const current = members.get(readToken(req.headers.authorization?.replace("Bearer ", ""))?.id);
  const loggedIn = (member) => ({
    data: {
      member: memberOutput(member),
      redirect: "/",
      contentGroups: [],
      tokens: { accessToken: createToken(member.id), expires: Date.now() + 86400000, type: "bearer" },
    },
  });

  // What the tests use to set the scene.
  if (route === "GET /test/health") return send(200, {});
  if (route === "POST /test/member") {
    Object.assign(byEmail(body.email), body);
    return send(200, {});
  }
  if (route === "POST /test/plan") {
    setPlan(byEmail(body.email), body.status, body.cancelAtDate);
    return send(200, {});
  }

  // The Admin API: what @memberstack/server calls.
  if (route === "GET /keys.json") return send(200, { keys: [jwk] });
  if (pathname.startsWith("/admin/")) {
    if (req.headers["x-api-key"] !== "sk_sb_test") return send(401, { code: "validation/invalid-secret-key" });
    if (route === "GET /admin/app") return send(200, { data: { id: APP_ID, mode: "sandbox" } });
    if (route === "POST /admin/members/session") {
      const claims = readToken(body.token);
      const member = members.get(claims?.id);
      if (!member) return send(401, { code: "auth/invalid-member-token", reason: "bad-signature" });
      if (member.down) return send(500, { code: "internal", message: "down" });
      const plans = member.verified && member.plan?.active ? [{ planId: PRO, status: "ACTIVE", team: false }] : [];
      return send(200, {
        data: {
          member: { id: member.id, email: member.email, verified: member.verified, plans, permissions: [] },
          session: {
            id: null,
            loggedInAt: new Date(claims.iat * 1000).toISOString(),
            expiresAt: new Date(claims.exp * 1000).toISOString(),
          },
        },
      });
    }
    const member = members.get(pathname.split("/").pop());
    return send(200, { data: member ? memberOutput(member) : null });
  }

  // The browser API: what @memberstack/dom calls.
  if (route === "GET /app") return send(200, { data: app });
  if (pathname === "/app-member") {
    return send(200, { data: { app, member: current ? memberOutput(current) : null, sessionData: { sessionId: "ses_test" } } });
  }
  if (route === "GET /member") return send(200, { data: current ? memberOutput(current) : null });
  if (route === "POST /page-view") return send(200, { data: { sessionData: { sessionId: "ses_test" } } });
  if (route === "POST /event") return send(200, { data: null });
  if (route === "POST /auth/signup") {
    if (byEmail(body.email)) return send(400, { code: "email-already-in-use", message: "This email is already in use." });
    const member = { id: `mem_${crypto.randomBytes(8).toString("hex")}`, email: body.email, password: body.password, verified: true };
    members.set(member.id, member);
    return send(200, loggedIn(member));
  }
  if (route === "POST /auth/login") {
    const member = byEmail(body.email);
    if (member?.password !== body.password) return send(401, { code: "invalid-credentials", message: "Wrong email or password." });
    return send(200, loggedIn(member));
  }
  if (route === "POST /auth/send-email-verification") return send(200, { data: { success: true } });
  if (route === "POST /member/logout") return send(200, { data: { id: current?.id, redirect: null } });
  if (route === "POST /member/plans/create-checkout-session") {
    if (!current) return send(401, { code: "login-required", message: "Log in first." });
    const query = new URLSearchParams({ member: current.id, price: body.priceId, success: body.success_url, cancel: body.cancel_url });
    return send(200, { data: { url: `${STRIPE}/checkout?${query}` } });
  }
  if (route === "POST /member/create-billing-portal-session") return send(200, { data: { url: `${STRIPE}/portal` } });

  console.error(`mock: no route for ${route}`);
  return send(404, { code: "not-found", message: route });
}

async function stripe(req, res) {
  const { pathname, searchParams } = new URL(req.url, STRIPE);
  const redirect = (to) => res.writeHead(303, { Location: to }).end();
  if (pathname === "/pay") {
    const member = members.get(searchParams.get("member"));
    const grant = () => setPlan(member, "ACTIVE");
    if (member.grantDelay) setTimeout(grant, member.grantDelay);
    else grant();
    // Memberstack adds these to successUrl.
    return redirect(`${searchParams.get("success")}?forceRefetch=true&fromCheckout=true`);
  }
  if (pathname === "/cancel") return redirect(searchParams.get("cancel"));
  res.writeHead(200, { "Content-Type": "text/html" });
  if (pathname === "/portal") return res.end("<h1>Pretend billing portal</h1>");
  const query = searchParams.toString().replaceAll("&", "&amp;");
  res.end(`<h1>Pretend checkout: ${searchParams.get("price") === "prc_pro_monthly" ? "Pro" : "unknown price"}</h1>
<a href="/pay?${query}">Pay</a> <a href="/cancel?${query}">Back</a>`);
}

http.createServer(api).listen(4820, "127.0.0.1");
http.createServer(stripe).listen(4821, "127.0.0.1");
