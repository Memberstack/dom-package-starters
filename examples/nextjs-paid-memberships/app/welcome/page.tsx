import type { Metadata } from "next";
import Link from "next/link";
import { getMemberSession } from "@memberstack/server/next";
import { VerifyEmail } from "@/components/verify-email";
import { proStatus } from "@/lib/access";
import { RefreshOnce, RefreshSoon } from "./refresh";

export const metadata: Metadata = { title: "Welcome" };

/** Where Stripe sends the member after paying. */
export default async function Welcome() {
  // fresh: the server may still hold its answer from before the payment, for up to 30 seconds.
  const session = await getMemberSession({ fresh: true });

  if (!session) {
    return (
      <p>
        Please <Link href="/login?returnTo=%2Fwelcome">log in</Link> to see your plan.
      </p>
    );
  }

  // Arriving here doesn't prove anyone paid. Only the plan does.
  const status = await proStatus(session);

  if (status === "verify-email") {
    return (
      <>
        <h1>One more step</h1>
        <VerifyEmail email={session.member.email} />
      </>
    );
  }

  if (status === "none") {
    return (
      <>
        <h1>Confirming your payment…</h1>
        <p className="muted">
          This usually takes a few seconds. If nothing changes, check <Link href="/account">your account</Link>:
          the payment may need another step.
        </p>
        <RefreshSoon />
      </>
    );
  }

  return (
    <>
      <h1>You&rsquo;re in. Welcome to Pro.</h1>
      <p>
        <Link href="/issues" className="btn">
          Read the archive
        </Link>
      </p>
      <RefreshOnce />
    </>
  );
}
