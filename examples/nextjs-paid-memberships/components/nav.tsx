import { Suspense } from "react";
import Link from "next/link";
import { getMemberSession, isMemberstackServerError } from "@memberstack/server/next";
import { LogoutButton } from "./logout-button";

export function Nav() {
  return (
    <nav className="nav">
      <Link href="/" className="brand">
        Margin Notes
      </Link>
      <div className="nav-links">
        <Link href="/issues">Issues</Link>
        <Link href="/pricing">Pricing</Link>
        {/* This part reads the request. Suspense lets the rest of the page stay static. */}
        <Suspense fallback={null}>
          <NavMember />
        </Suspense>
      </div>
    </nav>
  );
}

async function NavMember() {
  let session;
  try {
    session = await getMemberSession();
  } catch (error) {
    // Memberstack couldn't answer. Hide the member links so public pages stay up.
    if (isMemberstackServerError(error)) return null;
    throw error;
  }

  if (!session) {
    return (
      <>
        <Link href="/login">Log in</Link>
        <Link href="/signup" className="btn btn-sm">
          Sign up
        </Link>
      </>
    );
  }

  return (
    <>
      <Link href="/account">Account</Link>
      <LogoutButton />
    </>
  );
}
