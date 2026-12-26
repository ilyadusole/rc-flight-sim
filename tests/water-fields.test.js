// Float planes at the real sites: room to take off from the lakes and the river.
import { it, expect, vi } from 'vitest';
import { getAircraft } from '../src/aircraft/index.js';

const def = getAircraft('fms-super-cub-1300-floats').def;

it.each(['waterbeach', 'impington', 'glocknerhof'])('%s: takes off from the water in any wind', async (id) => {
  vi.resetModules();
  const { setLocation, LOCATION } = await import('../src/sim/location.js');
  setLocation(id, (await import(`../src/locations/${id}.json`)).default);
  const { ground, heightAt } = await import('../src/sim/terrain.js');
  const { Obstacles } = await import('../src/sim/obstacles.js');
  const { water, waterAt, waterBase } = await import('../src/sim/water.js');
  const { Aircraft } = await import('../src/sim/aircraft.js');
  const obstacles = new Obstacles();
  const [px, pz] = LOCATION.layout.water.pilot;
  const shore = waterAt(px, pz);
  expect(!shore || heightAt(px, pz) > shore.level).toBe(true); // you, dry
  expect(waterAt(0, 0)).toBeNull();
  const failed = [];
  for (let dir = 0; dir < 360; dir += 30) {
    const { start: [x, z], heading } = waterBase(dir, 3, obstacles);
    expect(waterAt(x, z).level - heightAt(x, z)).toBeGreaterThan(0.3);
    expect(Math.hypot(x - px, z - pz)).toBeLessThan(62); // (near enough to see)
    const from = (dir * Math.PI) / 180;
    const ac = new Aircraft(def, { ground, obstacles, water, wind: { at: (p, t, o) => o.set(-Math.sin(from) * 3, 0, Math.cos(from) * 3) } });
    ac.assistMode = 'off';
    ac.resetOnGround(x, z, heading);
    for (let t = 0; t < 5.5; t += 1 / 60) {
      const { pitch, roll } = ac.attitude();
      ac.controls.throttle = Math.min(1, t / 1.5);
      ac.controls.pitch = ac.airspeed < 5 ? 0.5 : Math.max(-0.5, Math.min(0.6, (0.17 - pitch) * 3.4));
      ac.controls.roll = Math.max(-1, Math.min(1, -roll * 1.7));
      ac.update(1 / 60);
    }
    if (ac.crashed || ac.position.y < shoreLevel(waterAt(x, z)) + 3) failed.push(`${dir} from ${x.toFixed()},${z.toFixed()} way ${(90 - heading * 57.3).toFixed()}: ${ac.crashReason} ${ac.position.toArray().map(Math.round)}`);
  }
  expect(failed).toEqual([]);
}, 60000);

function shoreLevel(w) { return w.level; }
