"use client";

import { useRouter } from "next/navigation";
import { getMemberstack } from "@memberstack/server/next/client";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    const memberstack = await getMemberstack();
    await memberstack.logout();
    router.push("/");
    router.refresh(); // re-render server components as a visitor
  }

  return (
    <button type="button" className="link" onClick={logout}>
      Log out
    </button>
  );
}
