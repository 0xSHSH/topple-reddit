/**
 * THE deterministic tower simulation.
 *
 * This is the single most important file in TOPPLE. It uses standalone
 * matter-js (NOT Phaser's bundled physics) so the SAME code runs on:
 *   - the Devvit SERVER  -> to authoritatively decide if a tower topples
 *   - the Phaser CLIENT  -> to compute body positions, which Phaser renders
 *
 * Same ordered block list in  ->  identical tower out, on every device.
 * Rendering is NOT done here. This module only computes positions/verdict.
 */
import Matter, { type Body } from 'matter-js';
const { Engine, World, Bodies } = Matter;
import type { Block } from './types';
import {
  WORLD_WIDTH,
  FLOOR_Y,
  PLAY_LEFT,
  PLAY_RIGHT,
  BLOCK_W,
  BLOCK_H,
  FIXED_DELTA,
  SETTLE_STEPS,
  GRAVITY_Y,
  FRICTION,
  RESTITUTION,
  DENSITY,
  COLLAPSE_FALL_PX,
  COLLAPSE_TILT_RAD,
} from './constants';

export interface SimBodyState {
  commentId: string;
  x: number;
  y: number;
  angle: number;
}

export interface SimResult {
  bodies: SimBodyState[];
  /** Y of the highest settled block (smaller = taller). */
  topY: number;
  /** Number of blocks still standing (not fallen off the play area). */
  standing: number;
  /** Did the structure topple? */
  toppled: boolean;
}

function densityFor(b: Block) {
  return DENSITY[b.voteState];
}
function frictionFor(b: Block) {
  return FRICTION[b.voteState];
}
function restitutionFor(b: Block) {
  return RESTITUTION[b.voteState];
}

/**
 * Run the full deterministic simulation for an ordered block list.
 * Blocks are dropped one at a time (in dropOrder) and allowed to settle
 * for SETTLE_STEPS before the next is added — exactly mirroring play.
 */
export function simulate(blocks: Block[]): SimResult {
  const engine = Engine.create();
  engine.gravity.y = GRAVITY_Y;
  // Determinism: fixed iteration counts, no time-based randomness.
  engine.positionIterations = 8;
  engine.velocityIterations = 8;
  engine.constraintIterations = 4;

  const world = engine.world;

  // Static floor + side walls.
  const floor = Bodies.rectangle(WORLD_WIDTH / 2, FLOOR_Y + 40, WORLD_WIDTH, 80, {
    isStatic: true,
    friction: 1,
  });
  const leftWall = Bodies.rectangle(PLAY_LEFT - 200, FLOOR_Y, 400, 8000, { isStatic: true });
  const rightWall = Bodies.rectangle(PLAY_RIGHT + 200, FLOOR_Y, 400, 8000, { isStatic: true });
  World.add(world, [floor, leftWall, rightWall]);

  const ordered = [...blocks].sort((a, b) => a.dropOrder - b.dropOrder);
  const bodies: { body: Body; block: Block }[] = [];

  for (const block of ordered) {
    const px = PLAY_LEFT + block.x * (PLAY_RIGHT - PLAY_LEFT);
    // Drop from just above the current tower top.
    const dropY = currentTopY(bodies) - BLOCK_H * 2;
    const body = Bodies.rectangle(px, dropY, BLOCK_W, BLOCK_H, {
      friction: frictionFor(block),
      restitution: restitutionFor(block),
      density: densityFor(block),
      angle: block.rot,
    });
    World.add(world, body);
    bodies.push({ body, block });

    // Let it settle deterministically.
    for (let i = 0; i < SETTLE_STEPS; i++) {
      Engine.update(engine, FIXED_DELTA);
    }
  }

  return readResult(bodies);
}

function currentTopY(bodies: { body: Body; block: Block }[]): number {
  if (bodies.length === 0) return FLOOR_Y - BLOCK_H;
  let top = FLOOR_Y;
  for (const { body } of bodies) top = Math.min(top, body.position.y);
  return top;
}

function readResult(bodies: { body: Body; block: Block }[]): SimResult {
  const out: SimBodyState[] = [];
  let topY = FLOOR_Y;
  let standing = 0;
  let toppled = false;

  for (const { body, block } of bodies) {
    out.push({
      commentId: block.commentId,
      x: body.position.x,
      y: body.position.y,
      angle: body.angle,
    });
    topY = Math.min(topY, body.position.y);

    const restY = FLOOR_Y - (block.dropOrder + 1) * BLOCK_H; // ideal stacked rest
    const fell = body.position.y > restY + COLLAPSE_FALL_PX;
    const tilted = Math.abs(body.angle) > COLLAPSE_TILT_RAD;
    if (fell || tilted) toppled = true;
    // Off the play area = no longer standing.
    if (body.position.x > PLAY_LEFT - 100 && body.position.x < PLAY_RIGHT + 100 && !fell) {
      standing++;
    }
  }

  return { bodies: out, topY, standing, toppled };
}

/** Convenience: simulate with a candidate block appended, return verdict only. */
export function wouldTopple(existing: Block[], candidate: Block): SimResult {
  return simulate([...existing, candidate]);
}
