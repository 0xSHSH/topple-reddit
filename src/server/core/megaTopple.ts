/** One global Friday–Sunday round. The clock also works for mid-weekend installs. */
export function roundFor(sub: string, now = new Date()) {
  const day = now.getUTCDay();
  const date = now.toISOString().slice(0, 10);
  const mega = day === 0 || day >= 5;
  const friday = new Date(now.getTime() - ((day + 2) % 7) * 86400000);
  return {
    sub,
    date,
    mega,
    owner: mega ? '@mega' : sub,
    round: mega ? friday.toISOString().slice(0, 10) : date,
  };
}
export type Round = ReturnType<typeof roundFor>;
