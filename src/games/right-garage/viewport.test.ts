import { describe, expect, it } from 'vitest';
import { WORLD_HEIGHT, WORLD_WIDTH } from './network';
import { fitWorld, pageToWorld } from './viewport';

describe('fitWorld', () => {
  it.each([
    [568, 264],
    [844, 342],
    [1024, 700],
    [500, 900],
  ])('shows the whole world, centred, in %i × %i', (width, height) => {
    const { zoom, left, top } = fitWorld(width, height);
    expect(left).toBeLessThanOrEqual(0.001);
    expect(top).toBeLessThanOrEqual(0.001);
    expect(left + width / zoom).toBeCloseTo(WORLD_WIDTH - left);
    expect(top + height / zoom).toBeCloseTo(WORLD_HEIGHT - top);
  });
});

describe('pageToWorld', () => {
  it('finds the point under the mouse', () => {
    const area = { left: 10, top: 50, right: 10 + WORLD_WIDTH / 2, width: WORLD_WIDTH / 2, height: WORLD_HEIGHT / 2 };
    const point = pageToWorld({ clientX: 110, clientY: 80 }, area, false);
    expect(point.x).toBeCloseTo(200);
    expect(point.y).toBeCloseTo(60);
  });

  it('follows the turned axes on an upright phone', () => {
    // Turned clockwise, the top left corner of the game is at the top right of the screen.
    const area = { left: 0, top: 0, right: WORLD_HEIGHT, width: WORLD_HEIGHT, height: WORLD_WIDTH };
    const point = pageToWorld({ clientX: WORLD_HEIGHT - 30, clientY: 200 }, area, true);
    expect(point.x).toBeCloseTo(200);
    expect(point.y).toBeCloseTo(30);
  });
});
