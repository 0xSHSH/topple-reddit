import { simulate } from '../../shared/sim';
import type {
  TowerState,
  Block,
  PlaceBlockRequest,
  InitResponse,
  PlaceBlockResponse,
} from '../../shared/types';
import { validateText } from '../../server/core/moderation';

const tower: TowerState = {
  subreddit: 'practice',
  date: 'practice',
  theme: 'Underrated snacks',
  collapsed: false,
  record: { height: 8, date: 'practice', keystoneAuthor: null },
  blocks: [],
};
function makeBlock(text: string, x: number, rot: number): Block {
  const i = tower.blocks.length;
  return {
    text,
    x,
    rot,
    author: 'Practice',
    commentId: 'demo-' + i,
    score: i === 2 ? 6 : 1,
    voteState: i === 2 ? 'gold' : 'normal',
    ts: Date.now(),
    dropOrder: i,
  };
}
for (const [i, text] of [
  'Hot toast',
  'Lemon chips',
  'Chilli mango',
  'Cold pizza',
  'Salted popcorn',
].entries()) {
  tower.blocks.push(makeBlock(text, [0.5, 0.49, 0.52, 0.5, 0.51][i], 0));
}
export const practice = {
  async init(): Promise<InitResponse> {
    return {
      tower: structuredClone(tower),
      megaActive: false,
      user: {
        username: 'Practice',
        placedToday: false,
        streak: 0,
        blocksPlaced: tower.blocks.length,
        blocksSurviving: 0,
        keystones: 0,
        skin: 'wood',
        isNewAccount: false,
      },
    };
  },
  async place(req: PlaceBlockRequest): Promise<PlaceBlockResponse> {
    const mod = validateText(req.text);
    if (!mod.ok || tower.collapsed)
      return { ok: false, error: mod.error, toppled: tower.collapsed, height: 0, newRecord: false };
    const block = makeBlock(mod.cleaned, req.x, req.rot);
    tower.blocks.push(block);
    tower.collapsed = simulate(tower.blocks).toppled;
    const height = tower.blocks.length - Number(tower.collapsed);
    const newRecord = height > tower.record.height;
    if (newRecord) tower.record.height = height;
    return { ok: true, block, height, newRecord, toppled: tower.collapsed };
  },
  async leaderboard(_scope: string) {
    return [{ rank: 1, label: 'Practice best', height: tower.record.height }];
  },
};
