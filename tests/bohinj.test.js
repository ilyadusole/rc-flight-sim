import { beforeAll, expect, it } from 'vitest';
import { Vector3 } from 'three';
import { setLocation } from '../src/sim/location.js';
import { buildEntry } from '../src/aircraft/defs.js';
import cub from '../src/aircraft/models/buschtrottel-shockcub.json';
import floats from '../src/aircraft/models/fms-super-cub-1300-floats.json';

let env, Aircraft, waterBase;
beforeAll(async () => {
  setLocation('bohinj');
  const { physicsGround: ground } = await import('../src/sim/terrain.js');
  const { Obstacles } = await import('../src/sim/obstacles.js');
  const wet = await import('../src/sim/water.js');
  waterBase = wet.waterBase;
  env = { ground, water: wet.water, obstacles: new Obstacles() };
  ({ Aircraft } = await import('../src/sim/aircraft.js'));
});

it('keeps both meadow starts dry and the Super Cub afloat', () => {
  for (const [x,z] of [[-31,121],[-119,121],[38,-141],[-10,-141]]) {
    expect(env.ground.baseHeightAt(x,z)).toBe(0);
    expect(env.water.at(x,z)).toBeNull();
  }
  expect(env.water.at(-3000,-620).level).toBe(-5);
  expect(env.ground.heightAt(-1300,-2400)).toBeGreaterThan(400);
  const base = waterBase(0,0,env.obstacles);
  const ac = new Aircraft(buildEntry(floats).def,env);
  ac.resetOnGround(...base.start,base.heading);
  ac.update(.5);
  expect(ac.slices.some(s => s.wet > 0)).toBe(true);
  expect(ac.crashed).toBe(false);
});

it.each([-9,9,0])('approaches Janezov most from the lake at z=%i', z => {
  const ac = new Aircraft(buildEntry(cub).def,env);
  ac.resetInAir(new Vector3(-12,-3,z),0,12);
  ac.assistMode = 'off';
  ac.controls.throttle = .33;
  ac.update(2.3);
  if (z === 0) expect(ac.crashReason).toContain('Janezov most');
  else {
    expect(ac.crashed).toBe(false);
    expect(ac.position.x).toBeGreaterThan(4);
  }
});
