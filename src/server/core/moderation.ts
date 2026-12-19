/** Anti-spam + content safety. Runs on the SERVER only (never trust the client). */
import { MAX_TEXT_LEN, MIN_TEXT_LEN } from '../../shared/constants';

// Small starter blocklist — extend as needed. Real apps should also rely on
// Reddit's native content filters + the downvote-to-rot game mechanic.
const BANNED = [
  // keep this list short here; rely on subreddit AutoMod + downvotes too
  'http://',
  'https://',
  'www.',
  '.com',
  '.net',
];

export interface ModResult {
  ok: boolean;
  cleaned: string;
  error?: string;
}

export function validateText(raw: unknown): ModResult {
  const text = (typeof raw === 'string' ? raw : '').trim();

  if (text.length < MIN_TEXT_LEN) return { ok: false, cleaned: text, error: 'Write something first.' };
  if (text.length > MAX_TEXT_LEN)
    return { ok: false, cleaned: text, error: `Keep it under ${MAX_TEXT_LEN} characters.` };

  const lower = text.toLowerCase();
  // No links (kills the #1 spam vector).
  if (/\b(?:[a-z0-9-]+\.)+[a-z]{2,}\b/i.test(text) || BANNED.some((b) => lower.includes(b)))
    return { ok: false, cleaned: text, error: 'No links or URLs on blocks.' };
  return { ok: true, cleaned: text };
}
