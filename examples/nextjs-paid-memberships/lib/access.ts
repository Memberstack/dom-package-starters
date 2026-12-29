import "server-only";
import { getMember, hasPlan, type MemberSession } from "@memberstack/server/next";
import { proPlanId } from "./plans";

/**
 * Where a member stands with Pro, for deciding what to show them:
 *
 *   active        they can read Pro issues
 *   verify-email  they paid, but your app requires a verified email and theirs isn't yet
 *   none          they haven't bought it
 *
 * If your app requires a verified email, the session lists no plans until the member verifies. This
 * is only for messages. The gates themselves use protect() and hasPlan().
 */
export async function proStatus(session: MemberSession | null): Promise<"active" | "verify-email" | "none"> {
  if (hasPlan(session, proPlanId())) return "active";
  if (!session || session.member.verified) return "none";

  const profile = await getMember();
  const paid = profile?.planConnections?.some((plan) => plan.planId === proPlanId() && plan.active);
  return paid ? "verify-email" : "none";
}
