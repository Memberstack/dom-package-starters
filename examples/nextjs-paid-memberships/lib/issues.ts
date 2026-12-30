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
  note: string; // private too: the note in the margin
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
      "Then stop. Every extra line you add to explain yourself reads as an invitation to negotiate.",
    ],
    note: "Read the email out loud before you send it. If you sound sorry, cut the sentence that does it.",
  },
  {
    slug: "the-quiet-month",
    title: "Planning for the quiet month",
    summary: "A one-page cash plan for the month when nobody replies.",
    tier: "pro",
    body: [
      "Start with the number you need to stay open, not the number you hope to earn. Everything else on the page is there to protect it.",
      "List the three invoices most likely to arrive late. If any one of them breaks the plan, the plan needs work now, while it is still boring.",
      "Last, write down who you would call first if the work stopped. Call one of them this week, before you need anything.",
    ],
    note: "One page. If it needs a second, you are forecasting, not planning.",
  },
  {
    slug: "saying-no",
    title: "A script for saying no to good work",
    summary: "Turn down the wrong project and still get the next one.",
    tier: "pro",
    body: [
      "Lead with the answer. A paragraph of context before a no reads as an opening bid.",
      "Then offer one useful thing: a name, a date you are free, or the smaller version you would happily take on.",
      "Send it the same day. A slow no costs them more than a quick one, and they will remember which you gave them.",
    ],
    note: "Keep the names of three people you would trust with the work. It makes the no much easier.",
  },
  {
    slug: "the-first-invoice",
    title: "What to put on your first invoice",
    summary: "Where the due date goes, and whose words to use.",
    tier: "free",
    body: [
      "Put the due date at the top, as a date. Thirty days is a sum somebody has to do, and they will do it later.",
      "Name the work the way your client names it. The person who pays you may never have met you, and has to match your invoice to something.",
    ],
    note: "Ask who approves invoices before you start the work, not after you finish it.",
  },
  {
    slug: "a-price-for-rush-work",
    title: "Setting a price for rush work",
    summary: "How to charge for speed without sounding annoyed about it.",
    tier: "pro",
    body: [
      "Decide the number on a calm day and write it down. Made up on the phone, it will be too low, and you will resent it by Thursday.",
      "Offer both dates in the same breath: the normal one at the normal price, and the fast one at the fast price. Most rushes turn out to be able to wait.",
    ],
    note: "Half as much again is a fair place to start.",
  },
];

export const getIssue = (slug: string) => issues.find((issue) => issue.slug === slug);

/** Everything the public list needs, and none of the bodies. */
export const listIssues = () => issues.map(({ slug, title, summary, tier }) => ({ slug, title, summary, tier }));
