import { expect, it } from 'vitest';
import { groundPlane } from '../src/world/world.js';
import { heightAt, normalAt } from '../src/sim/terrain.js';
import { Matrix4, Vector3 } from 'three';
import { bushMatrix } from '../src/world/props.js';

it('gives the ground under a tree as a plane through its foot, along the slope', () => {
  for (const [x, z] of [[0, 0], [150, -320], [-900, 640]]) {
    const [a, b, c, d] = groundPlane(x, z);
    const above = (px, py, pz) => a * px + b * py + c * pz + d;
    expect(above(x, heightAt(x, z), z)).toBeCloseTo(0, 6);
    expect(above(x, heightAt(x, z) + 3, z)).toBeGreaterThan(0);
    expect(above(x, heightAt(x, z) - 3, z)).toBeLessThan(0);
    const n = normalAt(x, z, new Vector3());
    expect([a, b, c]).toEqual([n.x, n.y, n.z]);
  }
});

it('a bush\'s foot is on that plane, so none of it is cut off as it changes', () => {
  const m = bushMatrix({ x: 40, z: 25, w: 1, h: 1.6, turn: 0.4 }, new Matrix4());
  const foot = new Vector3(0, -0.9, 0).applyMatrix4(m);
  const [a, b, c, d] = groundPlane(40, 25);
  expect(Math.abs(a * foot.x + b * foot.y + c * foot.z + d)).toBeLessThan(0.1);
});
