import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { protect } from "@memberstack/server/next";
import { getIssue } from "@/lib/issues";
import { proPlanId } from "@/lib/plans";

type Props = { params: Promise<{ slug: string }> };

// Titles are public. Never put any of the body here: this runs before the gate.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: getIssue((await params).slug)?.title };
}

export default async function IssuePage({ params }: Props) {
  const { slug } = await params;
  const issue = getIssue(slug);
  if (!issue) notFound();

  // The gate. protect() runs on the server and redirects before any of the body is sent:
  // visitors go to /login, and members without the plan go to /pricing.
  const returnTo = `/issues/${issue.slug}`;
  if (issue.tier === "pro") {
    await protect({ plan: proPlanId(), noAccessRedirectTo: "/pricing", returnTo });
  } else {
    await protect({ returnTo });
  }

  return (
    <article>
      <span className="tag">{issue.tier === "pro" ? "Pro" : "Free"}</span>
      <h1>{issue.title}</h1>
      <div className="letter">
        <div>
          {issue.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="note">{issue.note}</p>
      </div>
      <p>
        <Link href="/issues">Back to all issues</Link>
      </p>
    </article>
  );
}
