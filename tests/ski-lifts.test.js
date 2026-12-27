import { beforeAll, expect, it } from 'vitest';
import { Box3, PerspectiveCamera, Vector3 } from 'three';
import { setLocation } from '../src/sim/location.js';
import data from '../src/locations/reiteralm.json';
import { ViewCone } from '../src/world/lod.js';

let lifts, lines, cablePoint;
beforeAll(async () => {
  setLocation('reiteralm', data);
  const { Obstacles } = await import('../src/sim/obstacles.js');
  lines = new Obstacles().lifts;
  ({ cablePoint } = await import('../src/sim/ski.js'));
  const { drawLifts } = await import('../src/world/lifts.js');
  lifts = drawLifts(lines);
});

const carriers = () => lifts.children.filter((m) => m.isInstancedMesh && m.visible).reduce((n, m) => n + m.count, 0);

it('draws the towers and ropes by area, so those out of view can be left out', () => {
  const still = lifts.children.filter((m) => m.isMesh && !m.isInstancedMesh);
  expect(still.length).toBeGreaterThan(20);
  for (const m of still) {
    expect(m.frustumCulled).toBe(true);
    expect(m.geometry.boundingSphere.radius).toBeLessThan(260);
  }
  // Nothing lost: every line is still there from end to end.
  const boxes = still.map((m) => new Box3().setFromObject(m).expandByScalar(0.5));
  const p = new Vector3();
  for (const line of lines) for (let s = 0; s <= line.length; s += 25) {
    cablePoint(p, line, s, 1);
    expect(boxes.some((b) => b.containsPoint(p))).toBe(true);
  }
});

it('leaves out the cabins and chairs out of view, and none in it', () => {
  const eye = new Vector3(0, 30, 0);
  const camera = new PerspectiveCamera(60, 2, 0.1, 5000);
  camera.position.copy(eye);
  const cone = new ViewCone();
  lifts.winter = true;
  lifts.move(100, eye, null);
  const all = carriers();
  expect(all).toBeGreaterThan(200);
  const at = [];
  const m = lifts.children.find((c) => c.isInstancedMesh && c.count > 5);
  const places = () => lifts.children.filter((c) => c.isInstancedMesh && c.visible).flatMap((c) => Array.from({ length: c.count }, (_, k) => [12, 13, 14].map((j) => c.instanceMatrix.array[k * 16 + j])));
  at.push(...places());
  expect(m).toBeTruthy();
  let most = 0;
  for (let deg = 0; deg < 360; deg += 30) {
    camera.rotation.y = (deg * Math.PI) / 180;
    camera.updateMatrixWorld();
    const view = cone.set(camera);
    lifts.move(100, eye, view);
    most = Math.max(most, carriers());
    const drawn = new Set(places().map(String));
    for (const q of at) if (view.sees(...q, 0)) expect(drawn.has(String(q))).toBe(true);
  }
  expect(most).toBeLessThan(all * 0.75);
});
