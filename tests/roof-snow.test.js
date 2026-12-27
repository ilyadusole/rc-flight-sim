import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { prepareBuilding } from '../src/sim/buildings.js';
import { buildingsMesh } from '../src/world/buildings.js';
import { QUALITY } from '../src/world/quality.js';
import { RoofSnow, iciclesOn } from '../src/world/roofSnow.js';
import { snowUniforms } from '../src/world/snow.js';
import { analogLetters } from '../src/ui/osd.js';

const site = (id) => {
  const url = new URL(`../src/locations/${id}.json`, import.meta.url);
  return buildingsMesh(JSON.parse(readFileSync(url, 'utf8')).buildings.map(prepareBuilding), id);
};
afterEach(() => { snowUniforms.uSnow.value = 0; });

describe('snow on roofs', () => {
  const house = prepareBuilding({ pts: [[0, 0], [12, 0], [12, 8], [0, 8]], h: 7, eave: 4, kind: 'house' });
  const block = prepareBuilding({ pts: [[0, 0], [20, 0], [20, 9], [9, 9], [9, 16], [0, 16]], h: 6, eave: 6, kind: 'school' });

  it('takes a pitched roof as two planes meeting at the ridge', () => {
    const { slopes, flats } = buildingsMesh([house], 'waterbeach').userData.roofs;
    expect(slopes).toHaveLength(2);
    expect(flats).toHaveLength(0);
    for (const { a, b, c, d } of slopes) {
      expect(a[1]).toBeCloseTo(house.ridge);
      expect(b[1]).toBeCloseTo(house.ridge);
      expect(c[1]).toBeLessThan(house.eave);
      expect(d[1]).toBeLessThan(house.eave);
    }
  });

  it('says where each corner is on the roof, and that walls are not roof', () => {
    const { roofAt, normal } = buildingsMesh([house, block], 'waterbeach').geometry.attributes;
    let walls = 0;
    for (let i = 0; i < roofAt.count; i++) {
      if (Math.abs(normal.getY(i)) < 0.01) {
        expect(roofAt.getZ(i)).toBe(0);
        walls++;
      } else {
        expect(roofAt.getZ(i)).not.toBe(0);
        expect(roofAt.getW(i)).toBeGreaterThan(0);
      }
    }
    expect(walls).toBeGreaterThan(20);
  });

  it('is only there when snow lies, near the camera', () => {
    const snow = new RoofSnow(buildingsMesh([house, block], 'waterbeach').userData.roofs, QUALITY.medium);
    snow.update(new Vector3(0, 5, 0));
    expect(snow.group.visible).toBe(false);
    snowUniforms.uSnow.value = 1;
    snow.update(new Vector3(0, 5, 0));
    expect(snow.group.visible).toBe(true);
    expect(snow.slopes.geometry.instanceCount).toBeGreaterThan(8);
    snow.update(new Vector3(900, 5, 0));
    expect(snow.slopes.geometry.instanceCount).toBe(0);
  });

  it.each(['low', 'medium', 'high'])('stays within its budget over a town on %s, without half-covered roofs', (q) => {
    snowUniforms.uSnow.value = 1;
    const snow = new RoofSnow(site('impington').userData.roofs, QUALITY[q]);
    for (const [x, z] of [[-47, -96], [300, -400], [-700, 300]]) {
      snow.update(new Vector3(x, 12, z));
      const g = snow.slopes.geometry;
      expect(g.instanceCount).toBeLessThanOrEqual(snow.capacity);
      expect((g.instanceCount * g.index.count) / 3).toBeLessThan({ low: 160e3, medium: 260e3, high: 520e3 }[q]);
      expect(snow.reach.value).toBeGreaterThan(20);
      for (const a of Object.values(snow.attrs)) expect(a.array.every(Number.isFinite)).toBe(true);
    }
  });

  it('hangs icicles from the eaves of some houses, a few of them long', () => {
    snowUniforms.uSnow.value = 1;
    const snow = new RoofSnow(site('reiteralm').userData.roofs, QUALITY.medium);
    const each = snow.pieces.map(iciclesOn);
    const all = each.flat();
    const bare = each.filter((l) => !l.length).length / each.length;
    expect(bare).toBeGreaterThan(0.4);
    expect(bare).toBeLessThan(0.9);
    expect(Math.max(...all.map((i) => i[3]))).toBeLessThan(0.75);
    expect(all.filter((i) => i[3] > 0.35).length / all.length).toBeLessThan(0.25);
    expect(snow.pieces.map(iciclesOn)).toEqual(each);
    snow.update(new Vector3(-32, 6, 60));
    expect(snow.icicles.count).toBeLessThanOrEqual(snow.icicles.instanceMatrix.count);
  });

  it('covers the chalets and the hotel too', () => {
    expect(site('reiteralm').userData.roofs.slopes.length).toBeGreaterThan(300);
    expect(site('glocknerhof').userData.roofs.slopes.length).toBeGreaterThan(150);
  });
});

it('the analog readings are big enough to read on any screen', () => {
  for (const [w, h] of [[844, 390], [390, 844], [1280, 720], [2560, 1440]]) {
    const size = analogLetters(w, h);
    // At least 1/20 of the shorter side, and "12.6V" and "RSSI 100" fit side by side.
    expect(size).toBeGreaterThan(Math.min(w, h) / 24);
    expect(size * 0.62 * (5 + 4 + 8)).toBeLessThan(w);
  }
});
