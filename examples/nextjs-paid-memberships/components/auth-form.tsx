"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getMemberstack, getReturnTo } from "@memberstack/server/next/client";
import { errorMessage } from "@/lib/error-message";

/** Email and password, for both /login and /signup. */
export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  function finish() {
    router.push(getReturnTo("/issues")); // back to the page that sent them here, if any
    router.refresh(); // re-render server components as the member
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const credentials = { email: String(data.get("email")), password: String(data.get("password")) };

    setError("");
    setPending(true);
    try {
      const memberstack = await getMemberstack();
      if (mode === "signup") await memberstack.signupMemberEmailPassword(credentials);
      else await memberstack.loginMemberEmailPassword(credentials);
      form.reset(); // Next can keep this page in memory: don't leave the password in it
      finish();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  async function forgotPassword() {
    setError("");
    try {
      const memberstack = await getMemberstack();
      const { type } = await memberstack.openModal("FORGOT_PASSWORD");
      memberstack.hideModal();
      if (type === "LOGIN" || type === "SIGNUP") finish(); // the modal can also log them in
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  // method="post": if someone submits before the scripts load, the password stays out of the URL.
  return (
    <form method="post" onSubmit={onSubmit}>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" spellCheck={false} required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          minLength={mode === "signup" ? 8 : undefined}
          required
        />
      </label>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={pending}>
        {mode === "signup" ? "Create account" : "Log in"}
      </button>
      {mode === "login" && (
        <button type="button" className="link" onClick={forgotPassword}>
          Forgot your password?
        </button>
      )}
    </form>
  );
}
