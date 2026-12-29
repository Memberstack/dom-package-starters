import Link from "next/link";
import { listIssues } from "@/lib/issues";

// A public list. It has titles and summaries only; the bodies stay on the server.
export default function Issues() {
  return (
    <>
      <h1>Issues</h1>
      <ul className="cards">
        {listIssues().map((issue) => (
          <li key={issue.slug} className="card">
            <span className="tag">{issue.tier === "pro" ? "Pro" : "Free with an account"}</span>
            <h2>
              <Link href={`/issues/${issue.slug}`}>{issue.title}</Link>
            </h2>
            <p className="muted">{issue.summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
