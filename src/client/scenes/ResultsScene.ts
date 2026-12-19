import Phaser from 'phaser';
import { WORLD_WIDTH } from '../../shared/constants';

interface ResultsData {
  toppled: boolean;
  height: number;
  theme: string;
}

/** Win/lose card shown over the tower with a clear "come back tomorrow" hook. */
export class ResultsScene extends Phaser.Scene {
  constructor() {
    super('Results');
  }

  create(data: ResultsData) {
    const { width, height } = this.scale;
    this.add.rectangle(width / 2, height / 2, width, height, 0x2b2521, 0.6);

    const card = this.add.container(width / 2, height / 2);
    const bg = this.add
      .rectangle(0, 0, Math.min(WORLD_WIDTH - 40, 440), 320, 0xf7f0e1)
      .setStrokeStyle(3, 0x2b2521);

    const title = this.add
      .text(0, -110, data.toppled ? '💥 TOPPLED!' : '🏆 IT STANDS!', {
        fontSize: '40px',
        color: data.toppled ? '#e2553b' : '#c9893e',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    const sub = this.add
      .text(0, -50, `Reached ${data.height} blocks\nTheme: ${data.theme}`, {
        wordWrap: { width: 400 },
        fontSize: '18px',
        color: '#2b2521',
        align: 'center',
      })
      .setOrigin(0.5);

    const hook = this.add
      .text(
        0,
        30,
        import.meta.env.DEV
          ? 'Return to the tower and tap Play again.'
          : 'Try the next round to beat the record.',
        {
          fontSize: '15px',
          color: '#5b6c8f',
          align: 'center',
        },
      )
      .setOrigin(0.5);

    const board = this.add
      .text(0, 110, 'View Hall of Heights →', {
        fontSize: '16px',
        color: '#ffffff',
        backgroundColor: '#c9893e',
        padding: { x: 16, y: 10 },
        fontStyle: 'bold',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    board.on('pointerup', () => {
      this.scene.stop();
      this.scene.launch('Leaderboard');
    });

    card.add([bg, title, sub, hook, board]);
    card.setScale(0.7);
    this.tweens.add({ targets: card, scale: 1, duration: 350, ease: 'Back.out' });
  }
}
