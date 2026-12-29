import Link from "next/link";

// Public and static: it never waits for a member check.
export default function Home() {
  return (
    <>
      <h1>One useful letter a week for people who work for themselves.</h1>
      <p className="lead">
        A free account opens the free issues. Pro members read the whole archive.
      </p>
      <p className="actions">
        <Link href="/issues" className="btn">
          Browse the issues
        </Link>
        <Link href="/pricing">See pricing</Link>
      </p>
    </>
  );
}
