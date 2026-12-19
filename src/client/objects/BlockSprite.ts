import Phaser from 'phaser';
import type { Block } from '../../shared/types';

/** A rendered block: textured face + the author's text + vote glow. */
export class BlockSprite extends Phaser.GameObjects.Container {
  private face: Phaser.GameObjects.Image;
  private label: Phaser.GameObjects.Text;
  private glow?: Phaser.GameObjects.Image;
  public commentId: string;

  constructor(scene: Phaser.Scene, block: Block, x: number, y: number, angle: number) {
    super(scene, x, y);
    this.commentId = block.commentId;

    this.face = scene.add.image(0, 0, this.textureFor(block.voteState));
    this.label = scene.add
      .text(0, -2, this.fit(block.text), {
        fontFamily: 'Arial',
        fontSize: '14px',
        color: block.voteState === 'gold' ? '#3a2c00' : '#fff',
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: 110, useAdvancedWrap: true },
      })
      .setOrigin(0.5);

    this.label.setScale(Math.min(1, 108 / this.label.width, 34 / this.label.height));
    this.add([this.face, this.label]);

    if (block.voteState === 'gold') this.addGlow(scene);
    this.setRotation(angle);
    scene.add.existing(this);
  }

  private textureFor(state: Block['voteState']): string {
    return state === 'gold' ? 'block-gold' : state === 'rotten' ? 'block-rotten' : 'block-wood';
  }

  private fit(text: string): string {
    return text.length > 22 ? text.slice(0, 21) + '…' : text;
  }

  private addGlow(scene: Phaser.Scene) {
    this.glow = scene.add.image(0, 0, 'block-gold').setTint(0xfff2b0).setAlpha(0.0).setScale(1.08);
    this.addAt(this.glow, 0);
    scene.tweens.add({
      targets: this.glow,
      alpha: 0.6,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  /** Update transform from the deterministic sim each frame/step. */
  syncTo(x: number, y: number, angle: number) {
    this.setPosition(x, y);
    this.setRotation(angle);
  }
}
