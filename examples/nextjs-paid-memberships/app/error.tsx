"use client";

// Shown when Memberstack can't answer or a key is wrong. That is not the same as "logged out".
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p className="muted">Please try again in a moment.</p>
      <button type="button" className="btn" onClick={reset}>
        Try again
      </button>
    </>
  );
}
