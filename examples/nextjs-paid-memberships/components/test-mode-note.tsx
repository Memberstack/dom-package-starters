/** Shown only with a Test Mode key, so it disappears when you switch to your live keys. */
export function TestModeNote() {
  if (!process.env.NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY?.startsWith("pk_sb_")) return null;

  return (
    <p className="test-mode">
      This site is in Test Mode, so no real money moves. To try Pro, pay with <strong>4242 4242 4242 4242</strong>,
      any future date and any CVC.
    </p>
  );
}
