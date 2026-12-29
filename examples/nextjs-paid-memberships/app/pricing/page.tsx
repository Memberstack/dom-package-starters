import Link from "next/link";
import { getMemberSession } from "@memberstack/server/next";
import { VerifyEmail } from "@/components/verify-email";
import { proStatus } from "@/lib/access";
import { proPriceId } from "@/lib/plans";
import { BuyButton } from "./buy-button";

export default async function Pricing() {
  const session = await getMemberSession();
  const status = await proStatus(session);

  return (
    <>
      <h1>Pricing</h1>
      <ul className="cards">
        <li className="card">
          <h2>Free</h2>
          <p className="muted">Every free issue. All you need is an account.</p>
          {!session && <Link href="/signup">Create an account</Link>}
        </li>
        <li className="card">
          <h2>Pro</h2>
          {/* Checkout shows the real price. Put yours here once you've set it. */}
          <p className="muted">The full archive, billed monthly. Cancel any time.</p>
          {status === "active" ? (
            <p>
              You&apos;re on Pro. <Link href="/account">Manage your subscription</Link>
            </p>
          ) : session && status === "verify-email" ? (
            <VerifyEmail email={session.member.email} />
          ) : session ? (
            <BuyButton priceId={proPriceId()} />
          ) : (
            // Checkout needs a member, so sign up first and come straight back.
            <Link href="/signup?returnTo=%2Fpricing" className="btn">
              Sign up to get Pro
            </Link>
          )}
        </li>
      </ul>
    </>
  );
}
