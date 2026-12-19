/**
 * Thin client used by the Phaser game to talk to the Devvit server.
 * Devvit Web exposes the server via standard fetch() to /api/* routes,
 * so the WebView just calls them like a normal SPA.
 */
import type {
  InitResponse,
  PlaceBlockRequest,
  PlaceBlockResponse,
  LeaderboardRow,
} from '../../shared/types';

async function getJSON<T>(url: string): Promise<T> {
  const r = await fetch(url, { headers: { 'Content-Type': 'application/json' } });
  if (!r.ok) throw new Error(`GET ${url} -> ${r.status}`);
  const body = await r.json();
  return body.payload as T;
}

async function postJSON<T>(url: string, data: unknown): Promise<T> {
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw new Error((await r.json()).payload?.message ?? 'Refresh before retrying.');
  const body = await r.json();
  return body.payload as T;
}

export const api = import.meta.env.DEV
  ? (await import('./practice')).practice
  : {
      init: () => getJSON<InitResponse>('/api/init'),
      place: (req: PlaceBlockRequest) => postJSON<PlaceBlockResponse>('/api/place', req),
      leaderboard: (scope: 'sub' | 'global') =>
        getJSON<LeaderboardRow[]>(`/api/leaderboard?scope=${scope}`),
    };
