import { createHash, timingSafeEqual } from "node:crypto";

/** Shorter passphrases are treated as not configured, so a weak one can't open the page. */
export const MIN_PASSPHRASE_LENGTH = 12;

/**
 * Server-side check of the review link's `k` against REVIEW_PASSPHRASE. Both sides are hashed so
 * the comparison takes the same time whatever the input. This keeps unreviewed legal data off the
 * open web; it is not real authentication.
 */
export function passphraseMatches(given: unknown, expected: string | undefined): boolean {
  if (!expected || expected.length < MIN_PASSPHRASE_LENGTH || typeof given !== "string" || !given) return false;
  const digest = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(digest(given), digest(expected));
}
