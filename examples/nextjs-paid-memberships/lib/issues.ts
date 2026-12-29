import "server-only";

/**
 * Demo content. Replace this with your database or CMS.
 *
 * "server-only" makes the build fail if a client component imports this file, so the paid text
 * can't end up in the JavaScript that every visitor downloads.
 */
export type Issue = {
  slug: string;
  title: string;
  summary: string; // public: shown to everyone
  tier: "free" | "pro"; // free = any logged-in member, pro = the paid plan
  body: string[]; // private: check access before returning it
};

const issues: Issue[] = [
  {
    slug: "raise-your-prices",
    title: "How to raise your prices without losing the room",
    summary: "What to say, who to tell first, and why the email should be short.",
    tier: "free",
    body: [
      "Tell your longest-standing customers first, and tell them personally. They will forgive a higher price long before they forgive finding out from a pricing page.",
      "Keep the email to four sentences: what changes, when, what stays the same, and how to reply to you.",
    ],
  },
  {
    slug: "the-quiet-month",
    title: "Planning for the quiet month",
    summary: "A one-page cash plan for the month when nobody replies.",
    tier: "pro",
    body: [
      "Start with the number you need to stay open, not the number you hope to earn. Everything else on the page is there to protect it.",
      "List the three invoices most likely to arrive late. If any one of them breaks the plan, the plan needs work now, while it is still boring.",
    ],
  },
  {
    slug: "saying-no",
    title: "A script for saying no to good work",
    summary: "Turn down the wrong project and still get the next one.",
    tier: "pro",
    body: [
      "Lead with the answer. A paragraph of context before a no reads as an opening bid.",
      "Then offer one useful thing: a name, a date you are free, or the smaller version you would happily take on.",
    ],
  },
];

export const getIssue = (slug: string) => issues.find((issue) => issue.slug === slug);

/** Everything the public list needs, and none of the bodies. */
export const listIssues = () => issues.map(({ slug, title, summary, tier }) => ({ slug, title, summary, tier }));
