import type { Metadata } from "next";
import Link from "next/link";
import { getMember, protect } from "@memberstack/server/next";
import { VerifyEmail } from "@/components/verify-email";
import { proStatus } from "@/lib/access";
import { proPlanId } from "@/lib/plans";
import { PortalButton } from "./portal-button";

export const metadata: Metadata = { title: "Your account" };

type Props = { searchParams: Promise<{ forceRefetch?: string }> };

export default async function Account({ searchParams }: Props) {
  // Memberstack adds ?forceRefetch=true when a member arrives from the link in the verification
  // email. Skip the 30 second cache then, so the plan opens right away.
  const fresh = (await searchParams).forceRefetch === "true";
  const session = await protect({ returnTo: "/account", fresh });
  const needsVerifiedEmail = (await proStatus(session)) === "verify-email";

  // The full profile. It costs a second API call, so use it on pages like this, not in a layout.
  const profile = await getMember();
  const pro = profile?.planConnections?.find((connection) => connection.planId === proPlanId());
  const cancelAt = (pro?.payment as { cancelAtDate?: number | null } | null | undefined)?.cancelAtDate;

  return (
    <>
      <h1>Your account</h1>
      <dl className="details">
        <dt>Email</dt>
        <dd>{session.member.email}</dd>
        <dt>Plan</dt>
        <dd>{!pro?.active ? "Free" : needsVerifiedEmail ? "Pro (verify your email to open it)" : "Pro"}</dd>
        {pro?.active && cancelAt && (
          <>
            <dt>Pro ends on</dt>
            {/* Unix seconds. A canceled plan keeps working until this date. */}
            <dd>{new Date(cancelAt * 1000).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}</dd>
          </>
        )}
      </dl>
      {needsVerifiedEmail && <VerifyEmail email={session.member.email} />}
      {pro?.status === "REQUIRES_PAYMENT" && (
        <p className="error">Your last payment didn&rsquo;t go through. Update your card to get Pro back.</p>
      )}
      {/* Anyone with billing history can reach the portal, including after they cancel. */}
      {profile?.stripeCustomerId ? <PortalButton /> : <Link href="/pricing">Upgrade to Pro</Link>}
    </>
  );
}
