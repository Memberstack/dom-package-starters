"use client";

import { useState } from "react";
import { getMemberstack } from "@memberstack/server/next/client";
import { errorMessage } from "@/lib/error-message";

export function BuyButton({ priceId }: { priceId: string }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function buy() {
    setError("");
    setPending(true);
    try {
      const memberstack = await getMemberstack();
      // Goes to Stripe Checkout. Don't add a query string to successUrl: Memberstack replaces it.
      await memberstack.purchasePlansWithCheckout({ priceId, successUrl: "/welcome", cancelUrl: "/pricing" });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <button type="button" className="btn" onClick={buy} disabled={pending}>
        Get Pro
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
