import { notFound } from "next/navigation";
import { protect } from "@memberstack/server/next";
import { getIssue } from "@/lib/issues";
import { proPlanId } from "@/lib/plans";

export default async function IssuePage({ params }: { params: Promise<{ slug: string }> }) {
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
      {issue.body.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </article>
  );
}
