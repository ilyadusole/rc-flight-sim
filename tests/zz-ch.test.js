import { it } from 'vitest';
import { readFileSync } from 'node:fs';
import { setLocation } from '../src/sim/location.js';
it('x', async () => {
  setLocation('bohinj', JSON.parse(readFileSync('src/locations/bohinj.json')));
  const { Obstacles } = await import('../src/sim/obstacles.js');
  const { church, churchAt } = await import('../src/sim/bohinj.js');
  const o = new Obstacles();
  // distance from a point to each part's rectangle
  const c = Math.cos, inv = (x, z) => { const [ox, oz] = churchAt(0, 0), [ax, az] = churchAt(1, 0), [bx, bz] = churchAt(0, 1); const dx = x - ox, dz = z - oz; return [dx * (ax - ox) + dz * (az - oz), dx * (bx - ox) + dz * (bz - oz)]; };
  for (const list of ['trees', 'bushes']) for (const t of o[list]) {
    const [u, v] = inv(t.x, t.z);
    for (const [k, p] of Object.entries(church)) {
      const d = Math.hypot(Math.max(0, Math.abs(u - p.x) - p.w / 2), Math.max(0, Math.abs(v - p.z) - p.d / 2));
      if (d < 7) console.log('CH', list, k, 'gap', d.toFixed(1), 'reach', (t.crownW ?? t.r ?? t.w)?.toFixed(1), 'h', t.h.toFixed(1), 'at', t.x.toFixed(1), t.z.toFixed(1));
    }
    const bx = Math.max(0, Math.abs(t.x) - 4.25), bz = Math.max(0, Math.abs(t.z) - 24);
    if (Math.hypot(bx, bz) < (t.crownW ?? t.r ?? t.w) ) console.log('BR', list, t.x.toFixed(1), t.z.toFixed(1), 'h', t.h.toFixed(1), 'reach', (t.crownW ?? t.r ?? t.w)?.toFixed(1), 'y', t.y?.toFixed(1));
  }
});
