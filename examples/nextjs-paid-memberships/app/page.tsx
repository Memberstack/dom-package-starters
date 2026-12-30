import Link from "next/link";
import { IssueList } from "@/components/issue-list";
import { proPriceLabel } from "@/lib/plans";

// Public and static: it never waits for a member check.
export default function Home() {
  return (
    <>
      <h1 className="hero">One useful letter a week for people who work for themselves.</h1>
      <p className="lead">A free account opens the free issues. Pro members read the whole archive.</p>
      <p className="actions">
        <Link href="/issues" className="btn">
          Browse the issues
        </Link>
        <Link href="/pricing">See pricing</Link>
      </p>

      {/* Written for this page. Don't paste text from a members-only issue here: this page is public. */}
      <section className="sample" aria-label="Sample letter">
        <div className="letter">
          <p>
            Nobody remembers the week you answered every email within the hour. They remember the week the work
            was good. So <mark>pick two hours a day when you can&rsquo;t be reached</mark>, tell your clients when
            those hours are, and keep them.
          </p>
          <p className="note">Mornings, if you can. By three o&rsquo;clock everyone else has a plan for your day.</p>
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Latest issues</h2>
          <Link href="/issues">All issues</Link>
        </div>
        <IssueList limit={3} heading="h3" />
      </section>

      <section className="section">
        <h2>Read the whole archive for {proPriceLabel} a month</h2>
        <p className="lead">Pro opens every issue, old and new. Cancel any time from your account page.</p>
        <p className="actions">
          <Link href="/pricing" className="btn">
            Compare plans
          </Link>
        </p>
      </section>
    </>
  );
}
