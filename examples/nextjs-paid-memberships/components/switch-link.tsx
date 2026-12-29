"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

/** Links between login and signup without losing the page the visitor was trying to reach. */
export function SwitchLink({ to, children }: { to: "/login" | "/signup"; children: React.ReactNode }) {
  const returnTo = useSearchParams().get("returnTo");
  return <Link href={returnTo ? `${to}?returnTo=${encodeURIComponent(returnTo)}` : to}>{children}</Link>;
}
