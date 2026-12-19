/** Phaser bootstrap. Renders inside the Devvit Interactive Post WebView. */
import Phaser from 'phaser';
import { WORLD_WIDTH } from '../shared/constants';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { TowerScene } from './scenes/TowerScene';
import { ResultsScene } from './scenes/ResultsScene';
import { LeaderboardScene } from './scenes/LeaderboardScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-root',
  backgroundColor: '#f7f0e1',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: WORLD_WIDTH,
    height: 900,
  },
  // We do NOT use Phaser's Matter physics for the authoritative sim —
  // the shared matter-js sim computes positions; Phaser just renders them.
  scene: [BootScene, PreloadScene, TowerScene, ResultsScene, LeaderboardScene],
};

// eslint-disable-next-line no-new
new Phaser.Game(config);
