"use client";

import { useState } from "react";
import { getMemberstack } from "@memberstack/server/next/client";
import { errorMessage } from "@/lib/error-message";

/** For a member who has paid but still has to verify their email. */
export function VerifyEmail({ email }: { email: string }) {
  const [message, setMessage] = useState("");

  async function resend() {
    try {
      const memberstack = await getMemberstack();
      await memberstack.sendMemberVerificationEmail();
      setMessage("Sent. Check your inbox.");
    } catch (err) {
      setMessage(errorMessage(err));
    }
  }

  return (
    <div className="notice">
      <p>
        You&rsquo;ve paid for Pro. To open it, click the link in the email we sent to <strong>{email}</strong>.
      </p>
      <button type="button" className="btn" onClick={resend}>
        Resend the email
      </button>
      <p role="status">{message}</p>
    </div>
  );
}
