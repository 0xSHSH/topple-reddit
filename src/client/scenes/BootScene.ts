import Phaser from 'phaser';

/** Minimal boot: set scale + hand off to Preload. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }
  create() {
    this.scene.start('Preload');
  }
}
