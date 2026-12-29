import { Suspense } from "react";
import { RedirectIfLoggedIn } from "@memberstack/server/next/client";
import { AuthForm } from "@/components/auth-form";
import { SwitchLink } from "@/components/switch-link";

export default function LoginPage() {
  return (
    <div className="narrow">
      <RedirectIfLoggedIn to="/issues" />
      <h1>Log in</h1>
      <AuthForm mode="login" />
      <p className="muted">
        <Suspense fallback={null}>
          New here? <SwitchLink to="/signup">Create an account</SwitchLink>
        </Suspense>
      </p>
    </div>
  );
}
