import Phaser from 'phaser';
import { WORLD_WIDTH } from '../../shared/constants';
import { api } from '../bridge/devvitBridge';
import type { LeaderboardRow } from '../../shared/types';

/** Hall of Heights (this sub) + Tallest Towers Today (global) with a toggle. */
export class LeaderboardScene extends Phaser.Scene {
  private scope: 'sub' | 'global' = 'sub';
  private rowsText?: Phaser.GameObjects.Text;
  private toggle?: Phaser.GameObjects.Text;

  constructor() {
    super('Leaderboard');
  }

  create() {
    this.scope = 'sub';
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0xf7f0e1);
    this.add
      .text(width / 2, 50, '🏛️ Hall of Heights', {
        fontSize: '26px',
        color: '#2b2521',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.toggle = this.add
      .text(width / 2, 92, 'Showing: This subreddit  (tap to switch)', {
        fontSize: '13px',
        color: '#5b6c8f',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    if (import.meta.env.DEV) this.toggle.setVisible(false).disableInteractive();
    this.toggle.on('pointerup', () => {
      this.scope = this.scope === 'sub' ? 'global' : 'sub';
      this.toggle!.setText(
        this.scope === 'sub'
          ? 'Showing: This subreddit  (tap to switch)'
          : 'Showing: Global today  (tap to switch)',
      );
      this.refresh();
    });

    this.rowsText = this.add
      .text(width / 2, 130, 'Loading…', { fontSize: '16px', color: '#2b2521', align: 'left' })
      .setOrigin(0.5, 0);

    const back = this.add
      .text(width / 2, height - 50, '← Back to the tower', {
        fontSize: '16px',
        color: '#fff',
        backgroundColor: '#c9893e',
        padding: { x: 16, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });
    back.on('pointerup', () => {
      this.scene.stop();
      this.scene.resume('Tower');
    });

    void WORLD_WIDTH;
    this.refresh();
  }

  private async refresh() {
    try {
      const rows: LeaderboardRow[] = await api.leaderboard(this.scope);
      if (rows.length === 0) {
        this.rowsText?.setText('No towers yet. Be the first to build one!');
        return;
      }
      const medals = ['🥇', '🥈', '🥉'];
      const text = rows
        .map((r) => `${medals[r.rank - 1] ?? `#${r.rank}`}  ${r.label}  —  ${r.height} blocks`)
        .join('\n\n');
      this.rowsText?.setText(text);
    } catch {
      this.rowsText?.setText('Could not load the board.');
    }
  }
}
