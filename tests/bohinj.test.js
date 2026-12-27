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

it('keeps the churchyard wall and coping off the road and the gate open', async () => {
  const { yard, roadHalf, wallX } = await import('../src/sim/bohinj.js');
  for (const [x,,width] of yard) expect(x-width/2-.06).toBeGreaterThan(roadHalf);
  const { obstacles } = env;
  const hits = (x,z) => obstacles.near(x,z,1).filter(s =>
    s.name === 'the churchyard wall' && obstacles.constructor.test(s,x,.7,z));
  for (let z=-80; z<-39; z+=.25) expect(hits(roadHalf,z)).toHaveLength(0);
  expect(hits(wallX,-61)).toHaveLength(1);
  expect(hits(wallX,-51)).toHaveLength(0);
});

it('keeps the village planting out of the grass launch lanes', () => {
  const plants = [...env.obstacles.bushes,...env.obstacles.trees];
  for (const [x,z,l] of [[-75,121,52],[18,-141,28],[156,-114,28]]) {
    const blocked = plants.filter(p => Math.abs(p.x-x)<l+2 && Math.abs(p.z-z)<10);
    expect(blocked).toEqual([]);
  }
});
