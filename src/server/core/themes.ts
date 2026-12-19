/** Daily theme selection. Deterministic from the date so it is stable. */
import { redis } from '@devvit/web/server';
import { DEFAULT_THEMES, KEYS } from '../../shared/constants';

/** Simple stable hash so a given date always maps to the same theme. */
function hashDate(date: string): number {
  let h = 0;
  for (let i = 0; i < date.length; i++) h = (h * 31 + date.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/**
 * Returns today's theme. If a community-voted theme was stored for this date
 * (KEYS.theme), use it; otherwise pick deterministically from DEFAULT_THEMES.
 */
export async function getThemeForDate(date: string): Promise<string> {
  const stored = await redis.get(KEYS.theme(date));
  if (stored) return stored;
  const theme = DEFAULT_THEMES[hashDate(date) % DEFAULT_THEMES.length];
  await redis.set(KEYS.theme(date), theme);
  return theme;
}

/** UTC date key, e.g. "2026-06-20". One tower per day per subreddit. */
export function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}
