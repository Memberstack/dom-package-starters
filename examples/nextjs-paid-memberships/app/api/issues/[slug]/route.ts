import { getMemberSession, hasPlan, isMemberstackServerError } from "@memberstack/server/next";
import { getIssue } from "@/lib/issues";
import { proPlanId } from "@/lib/plans";

/**
 * The same content as JSON, with the same rules. protect() is for pages, because it redirects.
 * A route handler checks the session and answers with a status code.
 *
 *   401 not logged in · 403 logged in without the plan · 200 allowed
 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const issue = getIssue(slug);
  if (!issue) return json({ error: "Not found" }, 404);

  let session;
  try {
    session = await getMemberSession();
  } catch (error) {
    // Memberstack couldn't answer. Refuse, but don't report it as "logged out".
    if (isMemberstackServerError(error)) return json({ error: "Try again shortly" }, 503);
    throw error;
  }

  if (!session) return json({ error: "Log in to read this issue" }, 401);
  if (issue.tier === "pro" && !hasPlan(session, proPlanId())) {
    return json({ error: "This issue needs the Pro plan" }, 403);
  }

  return json({ slug: issue.slug, title: issue.title, body: issue.body }, 200);
}

const json = (body: unknown, status: number) =>
  Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
