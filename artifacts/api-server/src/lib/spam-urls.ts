/**
 * Addresses left over from spam that was once served on this domain. They answer
 * 410 (Gone) so search engines drop them sooner than with a plain 404.
 */
const SPAM_PATH = /casino|gambl|gamstop|roulette|blackjack|poker|bingo|jackpot|betting|wager|slot|free-?spins?|free-chips|fruit-machine|payout|deposit|paypal|bonus|online-spins|^\/items\/[a-z]\d+$|^\/products\/detail\/\d+$/i;

// Sections of the real site are never treated as spam, whatever their slug says.
const REAL_SECTION = /^\/(?:blog|tools|admin|api|uploads|assets)(?:\/|$)/i;

export function isSpamUrl(path: string, query: Record<string, unknown>): boolean {
  if (path === "/") {
    const keys = Object.keys(query);
    return keys.length === 1 && (keys[0] === "u" || keys[0] === "p") && /^\d+$/.test(String(query[keys[0]!]));
  }
  return !REAL_SECTION.test(path) && SPAM_PATH.test(path);
}
