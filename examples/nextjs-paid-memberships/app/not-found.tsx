import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p className="lead">The address may be wrong, or the page may have moved.</p>
      <p className="actions">
        <Link href="/issues" className="btn">
          Browse the issues
        </Link>
      </p>
    </>
  );
}
