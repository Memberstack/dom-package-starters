import type { Metadata } from "next";
import { IssueList } from "@/components/issue-list";

export const metadata: Metadata = { title: "Issues" };

// A public list. It has titles and summaries only; the bodies stay on the server.
export default function Issues() {
  return (
    <>
      <h1>Issues</h1>
      <p className="lead">Start with a free one. The rest open with Pro.</p>
      <div className="section-list">
        <IssueList />
      </div>
    </>
  );
}
