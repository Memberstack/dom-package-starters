/** Memberstack's browser methods reject with { message, code }, not an Error. */
export const errorMessage = (error: unknown) =>
  (error as { message?: string } | null)?.message ?? "Something went wrong. Please try again.";
