import type { Metadata } from "next";
import { Suspense } from "react";
import { RedirectIfLoggedIn } from "@memberstack/server/next/client";
import { AuthForm } from "@/components/auth-form";
import { SwitchLink } from "@/components/switch-link";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <div className="narrow">
      <RedirectIfLoggedIn to="/issues" />
      <h1>Create your account</h1>
      <AuthForm mode="signup" />
      <p className="muted">
        <Suspense fallback={null}>
          Already a member? <SwitchLink to="/login">Log in</SwitchLink>
        </Suspense>
      </p>
    </div>
  );
}
