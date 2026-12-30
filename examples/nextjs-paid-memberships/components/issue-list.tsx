import Link from "next/link";
import { listIssues } from "@/lib/issues";
import { LockIcon } from "./lock-icon";

/** Titles and summaries only, newest first. The bodies stay on the server. */
export function IssueList({ limit, heading: Heading = "h2" }: { limit?: number; heading?: "h2" | "h3" }) {
  const issues = listIssues();

  return (
    <ul className="issues">
      {issues.slice(0, limit).map((issue, index) => (
        <li key={issue.slug} className="issue">
          <span className="issue-number">No.&nbsp;{issues.length - index}</span>
          <div>
            <Heading>
              <Link href={`/issues/${issue.slug}`}>{issue.title}</Link>
            </Heading>
            <p className="muted">{issue.summary}</p>
          </div>
          <span className="tag">
            {issue.tier === "pro" && <LockIcon />}
            {issue.tier === "pro" ? "Pro" : "Free with an account"}
          </span>
        </li>
      ))}
    </ul>
  );
}
