"use client";

import { useState } from "react";
import { getMemberstack } from "@memberstack/server/next/client";
import { errorMessage } from "@/lib/error-message";

/** Opens Stripe's customer portal: cancel, change card, download invoices. */
export function PortalButton() {
  const [error, setError] = useState("");

  async function openPortal() {
    setError("");
    try {
      const memberstack = await getMemberstack();
      await memberstack.launchStripeCustomerPortal({ returnUrl: "/account" });
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <>
      <button type="button" className="btn" onClick={openPortal}>
        Manage billing
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
