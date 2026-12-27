import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { inField, setLocation, LOCATION } from '../src/sim/location.js';

let alpine, routes, terrain;
const data = JSON.parse(readFileSync('src/locations/reiteralm.json', 'utf8'));
beforeAll(async () => {
  setLocation('reiteralm', data);
  terrain = await import('../src/sim/terrain.js');
  routes = await import('../src/sim/routes.js');
  alpine = await import('../src/world/alpine.js');
});

describe('the ski resort in summer', () => {
  it('has its real gravel tracks and paths, clear of the strip', () => {
    const kinds = new Set(data.roads.map((r) => r.kind));
    for (const k of ['gravel', 'path', 'asphalt']) expect(kinds.has(k), k).toBe(true);
    // The track from the station down past the meadow, and round its hairpin.
    for (const [x, z] of [[-120, -145], [-97, -195], [-195, -34]]) expect(routes.roadAt(x, z)).toBe('gravel');
    expect(terrain.bareSurfaceAt(-120, -145)).toBe(terrain.SURFACES.track);
    for (let s = 0; s <= 95; s += 5) for (const w of [-10, 0, 10]) expect(routes.roadAt(0.14 * s + w, -0.99 * s)).toBeNull();
    // No tree stands on a track you could drive.
    for (let i = 0; i < data.trees.length; i += 4) {
      expect(['gravel', 'worn', 'asphalt']).not.toContain(routes.roadAt(data.trees[i], data.trees[i + 1]));
    }
  });

  it('scatters boulders and alpenrose, the same every time, off the pistes, tracks and strip', () => {
    const a = new alpine.AlpineScatter(60);
    const b = new alpine.AlpineScatter(60);
    let rocks = 0, bushes = 0;
    for (let i = -160; i < 160; i++) {
      for (let j = -160; j < 160; j++) {
        const t = a.at(i, j);
        expect(b.at(i, j)).toEqual(t);
        if (!t) continue;
        if (t.rock) rocks++; else bushes++;
        expect(inField(t.x, t.z)).toBe(false);
        expect(routes.roadAt(t.x, t.z)).toBeNull();
        expect(a.piste(t.x, t.z)).toBe(false);
      }
    }
    expect(rocks).toBeGreaterThan(300);
    expect(bushes).toBeGreaterThan(300);
    // Near you only, and not from high up.
    a.update({ x: -150, y: terrain.heightAt(-150, 50) + 5, z: 50 });
    expect(a.rocks.count + a.roses.count).toBeGreaterThan(5);
    a.update({ x: -150, y: 400, z: 50 });
    expect(a.group.visible).toBe(false);
  });

  it('draws mountain meadow all over the site, and none where a site is low', () => {
    expect(alpine.alpineGround()).toContain('alpMeadow');
    const kept = LOCATION.layout.alpine;
    delete LOCATION.layout.alpine;
    expect(alpine.alpineGround()).toBeNull();
    LOCATION.layout.alpine = kept;
  });
});
