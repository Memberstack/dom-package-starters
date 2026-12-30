import type { Metadata } from "next";
import Link from "next/link";
import { getMemberSession } from "@memberstack/server/next";
import { TestModeNote } from "@/components/test-mode-note";
import { VerifyEmail } from "@/components/verify-email";
import { proStatus } from "@/lib/access";
import { proPriceId, proPriceLabel } from "@/lib/plans";
import { BuyButton } from "./buy-button";

export const metadata: Metadata = { title: "Pricing" };

export default async function Pricing() {
  const session = await getMemberSession();
  const status = await proStatus(session);

  return (
    <>
      <h1>Pricing</h1>
      <p className="lead">Start free. Upgrade when you want the archive.</p>
      <ul className="plans">
        <li className="plan">
          <h2>Free</h2>
          <p className="price">
            <strong>$0</strong>
          </p>
          <ul>
            <li>Every free issue</li>
            <li>All you need is an account</li>
          </ul>
          {!session && <Link href="/signup">Create an account</Link>}
        </li>
        <li className="plan plan-pro">
          <h2>Pro</h2>
          <p className="price">
            <strong>{proPriceLabel}</strong> a month
          </p>
          <ul>
            <li>Every issue, including the full archive</li>
            <li>New Pro issues as they come out</li>
            <li>Cancel any time</li>
          </ul>
          {status === "active" ? (
            <p>
              You&rsquo;re on Pro. <Link href="/account">Manage your subscription</Link>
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
      <TestModeNote />
    </>
  );
}
