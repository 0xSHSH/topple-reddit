/**
 * Shared types used by BOTH the Phaser client and the Devvit server.
 * Keeping these in one place is what keeps the deterministic simulation
 * identical on every device.
 */

export type VoteState = 'normal' | 'gold' | 'rotten';

/** A single block on the tower. The server is the source of truth. */
export interface Block {
  /** Reddit comment id (t1_xxx) that backs this block. */
  commentId: string;
  /** Author username (shown on the block). */
  author: string;
  /** The user's take. Capped + filtered on the server. */
  text: string;
  /** Horizontal drop position, normalized 0..1 across the play area. */
  x: number;
  /** Drop rotation in radians (small range, player-chosen). */
  rot: number;
  /** Insertion order — drives deterministic replay. */
  dropOrder: number;
  /** Current Reddit score for the backing comment. */
  score: number;
  /** Derived from score via thresholds in constants.ts. */
  voteState: VoteState;
  /** Epoch ms when placed. */
  ts: number;
}

/** Everything the client needs to render today's tower. */
export interface TowerState {
  subreddit: string;
  /** UTC date key, e.g. "2026-06-20". */
  date: string;
  theme: string;
  blocks: Block[];
  /** All-time record for this subreddit. */
  record: { height: number; date: string; keystoneAuthor: string | null };
  /** Whether today's tower has already collapsed. */
  collapsed: boolean;
}

/** Per-user state returned alongside the tower. */
export interface UserState {
  username: string;
  /** Has this user already placed a block on today's tower? */
  placedToday: boolean;
  streak: number;
  blocksPlaced: number;
  blocksSurviving: number;
  keystones: number;
  /** Cosmetic block skin id. */
  skin: string;
  isNewAccount: boolean;
}

/** Request to place a block (client -> server). */
export interface PlaceBlockRequest {
  round: string;
  mega: boolean;
  text: string;
  x: number;
  rot: number;
}

export interface PlaceBlockResponse {
  ok: boolean;
  error?: string;
  block?: Block;
  /** Did the placement cause the tower to topple (server verdict)? */
  toppled: boolean;
  height: number;
  newRecord: boolean;
}

export interface LeaderboardRow {
  rank: number;
  label: string; // subreddit name or date
  height: number;
}

export interface InitResponse {
  tower: TowerState;
  user: UserState;
  /** When a MEGA TOPPLE weekly event is live, this is the shared global tower. */
  mega?: TowerState | null;
  megaActive: boolean;
}

/** Messages sent over the Devvit <-> WebView bridge. */
export type ClientMessage =
  | { type: 'ready' }
  | { type: 'placeBlock'; payload: PlaceBlockRequest }
  | { type: 'vote'; payload: { commentId: string; dir: 1 | -1 } }
  | { type: 'getLeaderboard'; payload: { scope: 'sub' | 'global' } };

export type ServerMessage =
  | { type: 'init'; payload: InitResponse }
  | { type: 'placeResult'; payload: PlaceBlockResponse }
  | { type: 'towerUpdate'; payload: TowerState }
  | { type: 'leaderboard'; payload: LeaderboardRow[] }
  | { type: 'error'; payload: { message: string } };
