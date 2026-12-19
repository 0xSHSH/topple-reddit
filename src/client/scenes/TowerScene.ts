import Phaser from 'phaser';
import { FLOOR_Y, PLAY_LEFT, PLAY_RIGHT, MAX_DROP_ROT } from '../../shared/constants';
import { simulate } from '../../shared/sim';
import type { InitResponse } from '../../shared/types';
import { api } from '../bridge/devvitBridge';
import { BlockSprite } from '../objects/BlockSprite';

const demo = import.meta.env.DEV;
const ink = '#243846';
const clamp = Phaser.Math.Clamp;

export class TowerScene extends Phaser.Scene {
  private dataNow?: InitResponse;
  private blocks: BlockSprite[] = [];
  private busy = false;
  private aiming = false;
  private top = 700;
  private x = 0.5;
  private rot = 0;
  private audio?: AudioContext;
  constructor() {
    super('Tower');
  }

  private label(x: number, y: number, text: string, size: number, color = ink) {
    return this.add
      .text(x, y, text, {
        fontFamily: 'Arial',
        fontSize: size + 'px',
        color,
        fontStyle: 'bold',
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10);
  }

  private landscape() {
    const g = this.add.graphics();
    g.fillStyle(0xfaf1db).fillRect(0, 0, 600, 900);
    g.fillStyle(0xffca67).fillCircle(440, 353, 88);
    for (const [x, y] of [
      [70, 360],
      [390, 414],
      [170, 275],
      [525, 245],
    ]) {
      g.fillStyle(0xffffff, 0.9)
        .fillCircle(x, y, 20)
        .fillCircle(x + 28, y - 12, 32)
        .fillCircle(x + 57, y, 21)
        .fillRoundedRect(x - 29, y, 115, 19, 10);
    }
    for (const [x, y, c] of [
      [20, 440, 0xa0c7bc],
      [546, 464, 0x91b8b0],
      [178, 558, 0x77a69f],
      [430, 589, 0x548584],
    ]) {
      g.fillStyle(c).fillTriangle(x - 300, 760, x, y, x + 300, 760);
      g.fillStyle(0xfffcf2).fillTriangle(
        x - 44,
        y + ((760 - y) * 44) / 300,
        x,
        y,
        x + 44,
        y + ((760 - y) * 44) / 300,
      );
    }
    g.fillStyle(0x386363).fillEllipse(98, 755, 650, 238);
    g.fillStyle(0x274a50).fillEllipse(555, 776, 650, 280);
    for (const [x, y] of [
      [14, 628],
      [47, 610],
      [87, 650],
      [535, 632],
      [570, 590],
      [599, 620],
    ]) {
      for (let i = 0; i < 3; i++)
        g.fillStyle(0x244850).fillTriangle(
          x,
          y + i * 19,
          x - 26,
          y + 55 + i * 19,
          x + 26,
          y + 55 + i * 19,
        );
    }
    g.fillStyle(0x243846).fillRect(0, 744, 600, 156);
    g.fillStyle(0xc17b45).fillRoundedRect(54, 730, 492, 30, 8);
    g.fillStyle(0xffcc83).fillRoundedRect(54, 730, 492, 10, 5);
  }

  async create() {
    this.landscape();
    this.label(300, 54, 'TOPPLE', 56).setLetterSpacing(4);
    const mode = this.label(300, 108, demo ? 'PRACTICE   /   OFFLINE' : 'DAILY TOWER', 18, '#ab432b');
    const title = this.label(300, 153, 'Loading the tower…', 29);
    const score = this.label(300, 204, '', 22);
    const message = this.label(300, 789, '', 19, '#ffebc5').setWordWrapWidth(570);
    const button = (x: number, text: string, bg: string) =>
      this.label(x, 851, text, 23, '#fff')
        .setBackgroundColor(bg)
        .setPadding(24, 15)
        .setInteractive({ useHandCursor: true });
    const add = button(205, '+ Add a block', '#c54b28');
    const hall = button(443, 'Records', '#40636c');
    const ghost = this.add.image(300, 600, 'block-wood').setAlpha(0.73).setVisible(false).setDepth(6);
    const guide = this.add.graphics().setDepth(5);
    const root = document.getElementById('compose')!;
    const input = document.getElementById('compose-input') as HTMLInputElement;
    const count = document.getElementById('compose-count')!;
    const err = document.getElementById('compose-error')!;
    if (demo)
      document.getElementById('notice')!.textContent = 'Practice only. Nothing is posted to Reddit.';
    const draw = (d: InitResponse) => {
      const t = d.tower;
      const changed = JSON.stringify(t.blocks) !== JSON.stringify(this.dataNow?.tower.blocks);
      this.dataNow = d;
      if (!demo) {
        mode.setText(d.megaActive ? 'MEGA TOPPLE   /   WEEKEND' : 'DAILY TOWER');
        document.getElementById('notice')!.textContent =
          'Releasing your block publishes this text as a Reddit comment under your username.' +
          (d.megaActive ? ' Players in other participating communities can also see your block.' : '');
      }
      title.setText(t.theme).setScale(1);
      title.setScale(Math.min(1, 552 / title.width));
      const h = Math.max(0, t.blocks.length - Number(t.collapsed));
      score.setText('Height  ' + h + '     /     Record  ' + t.record.height);
      add.setText(
        t.collapsed
          ? demo
            ? 'Play again'
            : 'Results'
          : t.blocks.length >= 60
            ? 'Complete'
            : d.user.placedToday
              ? 'Placed ✓'
              : '+ Add a block',
      );
      message.setText(
        t.collapsed
          ? 'The tower fell!'
          : d.user.placedToday
            ? 'Your block is in. Check back for the next round.'
            : 'One take. One block. Keep it standing.',
      );
      if (!changed) return;
      this.blocks.forEach((b) => b.destroy());
      const result = simulate(t.blocks);
      const offset = 730 - FLOOR_Y + Math.max(0, FLOOR_Y - result.topY - 380);
      this.top = Math.min(730, result.topY + offset);
      this.blocks = result.bodies.map((p, i) => {
        const b = new BlockSprite(this, t.blocks[i], p.x, p.y + offset, p.angle);
        if (b.y > 738) b.setVisible(false);
        return b;
      });
    };
    let ending = false;
    const refresh = async () => {
      if (ending || this.busy || this.aiming || !root.classList.contains('hidden')) return;
      this.busy = true;
      try {
        draw(await api.init());
      } catch {
        message.setText('Could not load. Tap the left button to retry.');
      } finally {
        this.busy = false;
      }
    };
    const results = (height: number) => {
      this.scene.pause();
      this.scene.launch('Results', { toppled: true, height, theme: this.dataNow!.tower.theme });
    };
    hall.on('pointerup', () => {
      if (ending || this.aiming || this.busy) return;
      this.scene.pause();
      this.scene.launch('Leaderboard');
    });
    add.on('pointerup', () => {
      if (ending || this.busy || this.aiming) return;
      const d = this.dataNow;
      if (!d) {
        void refresh();
        return;
      }
      if (d.tower.collapsed) {
        if (demo) location.reload();
        else results(Math.max(0, d.tower.blocks.length - 1));
        return;
      }
      if (d.tower.blocks.length >= 60 || d.user.placedToday) return;
      if (!demo && !d.user.username) {
        message.setText('Sign in on Reddit to play.');
        return;
      }
      document.getElementById('compose-theme')!.textContent = d.tower.theme;
      input.value = '';
      count.textContent = '0/80';
      err.textContent = '';
      root.classList.remove('hidden');
      input.focus();
    });
    input.oninput = () => {
      count.textContent = input.value.length + '/80';
      err.textContent = '';
    };
    document.getElementById('cancel')!.onclick = () => root.classList.add('hidden');
    const aim = (p: Phaser.Input.Pointer) => {
      if (!this.aiming) return;
      const x = clamp(p.x, PLAY_LEFT + 60, PLAY_RIGHT - 60);
      this.x = (x - PLAY_LEFT) / (PLAY_RIGHT - PLAY_LEFT);
      this.rot = clamp((x - 300) / 600, -MAX_DROP_ROT, MAX_DROP_ROT);
      ghost.setPosition(x, this.top - 98).setRotation(this.rot);
      guide
        .clear()
        .lineStyle(3, 0x243846, 0.5)
        .lineBetween(x, this.top - 72, x, this.top - 24);
    };
    document.getElementById('compose-next')!.onclick = () => {
      if (!input.value.trim()) {
        err.textContent = 'Write something first.';
        return;
      }
      root.classList.add('hidden');
      this.aiming = true;
      this.x = 0.5;
      this.rot = 0;
      ghost
        .setVisible(true)
        .setPosition(300, this.top - 98)
        .setRotation(0);
      hall.disableInteractive().setVisible(false);
      add.disableInteractive().setVisible(false);
      message.setText(demo ? 'Drag and release to drop' : 'Release to drop and publish your comment');
      cancel.setVisible(true).setInteractive({ useHandCursor: true });
      if (window.AudioContext) {
        this.audio ??= new AudioContext();
        void this.audio.resume();
      }
    };
    const cancel = button(300, 'Cancel drop', '#40636c').setVisible(false).disableInteractive();
    const finishAim = () => {
      this.aiming = false;
      ghost.setVisible(false);
      guide.clear();
      cancel.setVisible(false).disableInteractive();
      for (const b of [add, hall]) b.setVisible(true).setInteractive({ useHandCursor: true });
    };
    cancel.on('pointerup', () => {
      finishAim();
      message.setText('Drop cancelled.');
    });
    this.input.on('pointermove', aim);
    this.input.on('pointerup', async (p: Phaser.Input.Pointer) => {
      if (!this.aiming || this.busy || p.y > 760 || p.y < 200) return;
      aim(p);
      finishAim();
      this.busy = true;
      message.setText('Placing…');
      const d = this.dataNow!;
      try {
        const res = await api.place({
          text: input.value.trim(),
          x: this.x,
          rot: this.rot,
          round: d.tower.date,
          mega: d.megaActive,
        });
        if (!res.ok) {
          message.setText(res.error ?? 'Could not place.');
          return;
        }
        if (!demo) d.user.placedToday = true;
        draw(await api.init());
        const block = this.blocks.find((b) => b.commentId === res.block?.commentId);
        if (block)
          this.tweens.add({
            targets: block,
            y: { from: block.y - 95, to: block.y },
            duration: 380,
            ease: 'Bounce.Out',
          });
        this.tone(res.toppled ? 92 : res.newRecord ? 660 : 330);
        if (res.toppled) {
          ending = true;
          this.cameras.main.shake(450, 0.018);
          this.blocks.forEach((b) =>
            this.tweens.add({
              targets: b,
              y: b.y + 320,
              angle: Phaser.Math.Between(-120, 120),
              duration: 900,
              delay: 400,
            }),
          );
          this.time.delayedCall(1350, () => {
            ending = false;
            results(res.height);
          });
        } else if (res.newRecord) message.setText('New record!  ' + res.height + ' blocks');
      } catch (e) {
        message.setText(e instanceof Error ? e.message : 'Refresh before retrying.');
      } finally {
        this.busy = false;
      }
    });
    await refresh();
    if (!demo) this.time.addEvent({ delay: 20000, loop: true, callback: refresh });
  }

  private tone(hz: number) {
    const a = this.audio;
    if (!a || a.state !== 'running') return;
    const oscillator = a.createOscillator(),
      gain = a.createGain();
    oscillator.frequency.value = hz;
    gain.gain.value = 0.1;
    gain.gain.exponentialRampToValueAtTime(0.001, a.currentTime + 0.3);
    oscillator.connect(gain).connect(a.destination);
    oscillator.start();
    oscillator.stop(a.currentTime + 0.31);
  }
}
