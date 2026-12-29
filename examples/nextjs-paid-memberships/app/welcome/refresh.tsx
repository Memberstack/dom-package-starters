"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Checks again every 2 seconds until the plan arrives, and gives up after 10 tries. */
export function RefreshSoon() {
  const router = useRouter();
  useEffect(() => {
    let tries = 0;
    const timer = setInterval(() => {
      if (++tries >= 10) clearInterval(timer);
      router.refresh();
    }, 2000);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}

/** Renders once more, so the layout also picks up the answer this page just fetched. */
export function RefreshOnce() {
  const router = useRouter();
  useEffect(() => {
    router.refresh();
  }, [router]);
  return null;
}
