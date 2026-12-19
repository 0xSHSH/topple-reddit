import Phaser from 'phaser';

/**
 * Loads assets and shows a wooden-plank progress bar.
 * We generate block + particle textures procedurally so the project ships
 * with ZERO binary art dependencies (avoids "AI slop" art, keeps it tiny).
 */
export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('Preload');
  }

  preload() {
    const { width, height } = this.scale;
    const barBg = this.add.rectangle(width / 2, height / 2, 280, 18, 0x2b2521, 0.15);
    const bar = this.add.rectangle(width / 2 - 138, height / 2, 4, 12, 0xc9893e).setOrigin(0, 0.5);
    const label = this.add
      .text(width / 2, height / 2 - 28, 'Stacking the workshop…', { fontSize: '14px', color: '#2b2521' })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      bar.width = 4 + 272 * p;
    });
    this.load.on('complete', () => {
      barBg.destroy();
      bar.destroy();
      label.destroy();
    });

    // Optional audio (place real files in /assets/sounds to enable).
    // this.load.audio('thunk', 'sounds/thunk.mp3');
    // this.load.audio('creak', 'sounds/creak.mp3');
    // this.load.audio('crash', 'sounds/crash.mp3');
    // this.load.audio('chime', 'sounds/chime.mp3');

    // Force at least one tick so the bar shows on fast connections.
    this.load.image('__noop', 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=');
  }

  create() {
    this.makeProceduralTextures();
    this.scene.start('Tower');
  }

  /** Create flat-vector block faces + a dust particle as canvas textures. */
  private makeProceduralTextures() {
    this.makeBlock('block-wood', 0xb75a30, 0x793c2b);
    this.makeBlock('block-gold', 0xffcb47, 0xe6a92f);
    this.makeBlock('block-rotten', 0x666960, 0x484944);

    const dust = this.add.graphics();
    dust.fillStyle(0xffffff, 1);
    dust.fillCircle(8, 8, 8);
    dust.generateTexture('dust', 16, 16);
    dust.destroy();
  }

  private makeBlock(key: string, fill: number, edge: number) {
    const g = this.add.graphics();
    const w = 120;
    const h = 44;
    g.fillStyle(edge, 1);
    g.fillRoundedRect(0, 0, w, h, 8);
    g.fillStyle(fill, 1);
    g.fillRoundedRect(0, 0, w, h - 4, 8);
    g.lineStyle(2, 0x2b2521, 0.25);
    g.strokeRoundedRect(1, 1, w - 2, h - 2, 8);
    g.generateTexture(key, w, h);
    g.destroy();
  }
}
