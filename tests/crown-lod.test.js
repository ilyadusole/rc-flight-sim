import { expect, it } from 'vitest';
import { BoxGeometry, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry } from 'three';
import { CrownLod, ViewCone } from '../src/world/lod.js';
import { inTiles } from '../src/world/world.js';

function plants(items) {
  const material = new MeshBasicMaterial();
  return new CrownLod(items, {
    matrix: ([x, y, r], m) => m.makeScale(r, r, r).setPosition(x, y, 0),
    color: (_, out) => out,
    shape: () => 0,
    leafy: [new BoxGeometry()],
    solid: [new PlaneGeometry()],
    leafyMat: material, solidMat: material,
    radius: 140, onDraw() {},
  });
}

it('keeps small bushes detailed nearby and spends zoom detail within the quality range', () => {
  const lod = plants([[35, 1, 1], [100, 1, 2], [100, 1, 5], [160, 1, 5]]);
  lod.update(0, 0, true, 1, 1);
  expect(lod.isLeafy).toEqual([true, false, true, false]);
  expect(lod.update(0, 0, false, 1, 1.02)).toBe(false);
  lod.update(0, 0, false, 1, 2);
  expect(lod.isLeafy).toEqual([true, true, true, false]);
  // Retain the outgoing image for the crossfade.
  expect(lod.solid[0].count).toBe(2);
  expect(lod.leafy[0].count).toBe(3);
});

it('uses altitude relative to the crown and retains hysteresis at the threshold', () => {
  const lod = plants([[0, 500, 4]]);
  lod.update(0, 0, true, 500);
  expect(lod.isClose[0]).toBe(true);
  lod.update(0, 0, false, 640);
  expect(lod.isClose[0]).toBe(false);
  expect(lod.isLeafy[0]).toBe(true);
  lod.update(0, 0, false, 650);
  expect(lod.isLeafy[0]).toBe(false);
  lod.update(0, 0, false, 640);
  expect(lod.isLeafy[0]).toBe(false);
  lod.update(0, 0, false, 630);
  expect(lod.isLeafy[0]).toBe(true);
});

/** A camera at the origin, 2 m up, turned `deg` to the left of north. */
function looking(deg) {
  const camera = new PerspectiveCamera(50, 1.6, 0.1, 5000);
  camera.position.set(0, 2, 0);
  camera.rotation.y = (deg * Math.PI) / 180;
  camera.updateMatrixWorld();
  return camera;
}

/** Trees in a ring, 60 m away, every 10 degrees; and one picture far off each way. */
function ring() {
  const at = (deg, d) => [-Math.sin((deg * Math.PI) / 180) * d, -Math.cos((deg * Math.PI) / 180) * d];
  const items = [...Array.from({ length: 36 }, (_, i) => at(i * 10, 60)), at(0, 400), at(180, 400)];
  const material = new MeshBasicMaterial();
  return new CrownLod(items, {
    matrix: ([x, z], m) => m.makeScale(4, 4, 4).setPosition(x, 5, z),
    color: (_, out) => out, shape: () => 0,
    leafy: [new BoxGeometry()], solid: [new PlaneGeometry()],
    leafyMat: material, solidMat: material, radius: 140, onDraw() {},
  });
}

it('leaves the leafy trees behind you out, and has every one in view as you turn', () => {
  const lod = ring();
  const cone = new ViewCone();
  lod.update(0, 0, true, 2, 1);
  expect(lod.leafy[0].count).toBe(36); // (all, without a view)
  for (let deg = 0; deg <= 360; deg += 1.7) {
    const view = cone.set(looking(deg));
    expect(lod.update(0, 0, false, 2, 1, view)).toBe(false); // (no tree changes level)
    expect(lod.leafy[0].count).toBeLessThan(18);
    expect(lod.solid[0].count).toBe(2);
    lod.pos.forEach(([x, z, y], i) => {
      if (lod.isLeafy[i] && view.sees(x, y, z, 5.6)) expect(lod.shown[i]).toBe(1);
    });
  }
  // The shadow map and the editor get them all back.
  lod.update(0, 0, false, 2, 1, null);
  expect(lod.leafy[0].count).toBe(36);
});

it('sends the GPU only the instances in use', () => {
  const lod = ring();
  lod.update(0, 0, true, 2, 1);
  lod.update(0, 0, false, 2, 1, new ViewCone().set(looking(0)));
  const { count, instanceMatrix } = lod.leafy[0];
  expect(instanceMatrix.updateRanges).toEqual([{ start: 0, count: count * 16 }]);
});

it('cuts the ground into tiles that cover it exactly once', () => {
  const seg = 21;
  const geo = new PlaneGeometry(210, 210, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const tiles = inTiles(geo, new MeshBasicMaterial(), seg, 8);
  expect(tiles.children).toHaveLength(64);
  const key = (a, i) => `${a[i]},${a[i + 1]},${a[i + 2]}`;
  const tris = tiles.children.flatMap((m) => Array.from({ length: m.geometry.index.count / 3 }, (_, i) => key(m.geometry.index.array, i * 3)));
  const whole = Array.from({ length: geo.index.count / 3 }, (_, i) => key(geo.index.array, i * 3));
  expect(tris.sort()).toEqual(whole.sort());
  expect(tiles.children[0].geometry.boundingSphere.radius).toBeLessThan(30);
});
