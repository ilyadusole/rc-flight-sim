// What water does to a plane: floats (def.floats) that carry it, push
// through the water, climb onto the step and skim; and any airframe that
// ends up in it, which bobs, drags and drowns its motor.
//
// Each float is cut into slices along its length. For each slice, from how
// deep its keel is in the water:
//  - buoyancy: the water its vee section moves aside;
//  - planing: moving along with its bottom tilted to the flow, the water
//    thrown down holds it up. Savitsky's figures for planing hulls, as a
//    share for each slice: most just behind where the bottom meets the
//    water, dying away as 1 / sqrt(distance behind it);
//  - slap and damping as it's pushed down into the water, friction along
//    its wet skin, and its sides' grip on the water.
// Behind the step the water has been pushed down by the bottom ahead of it:
// once moving, the afterbody runs clear in that trough. That's what lets a
// float plane rotate and unstick.
import { Vector3 } from 'three';

const RHO = 1000;
const G = 9.81;
const SLICES = 14;

const _r = new Vector3();
const _w = new Vector3();
const _v = new Vector3();
const _n = new Vector3();
const _t = new Vector3();
const _s = new Vector3();
const _f = new Vector3();
const _b = new Vector3();
const _up = new Vector3();

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/**
 * A float's shape: { bow, step, stern (x), keel (y of the flat of the
 * keel), rise (the bow's), stepUp, afterbody (rad), beam, deadrise (rad),
 * height, z }. How high the keel, and how wide the bottom, at x:
 */
export function floatKeel(F, x) {
  if (x >= F.step) {
    const flat = F.step + (F.bow - F.step) * 0.42;
    return F.keel + F.rise * Math.max(0, (x - flat) / (F.bow - flat)) ** 2.3;
  }
  return F.keel + F.stepUp + (F.step - x) * Math.tan(F.afterbody);
}
export function floatBeam(F, x) {
  const nose = clamp01((F.bow - x) / (0.3 * (F.bow - F.step)));
  const tail = clamp01((x - F.stern) / (F.step - F.stern));
  return F.beam * Math.min(Math.sqrt(1 - (1 - nose) ** 2) * 0.88 + 0.12 * nose, 0.45 + 0.55 * tail ** 0.7);
}
/** The deck's height at x. */
export const floatDeck = (F, x) => F.keel + F.height - (x > F.step ? 0.1 * F.height * ((x - F.step) / (F.bow - F.step)) ** 2 : 0.18 * F.height * ((F.step - x) / (F.step - F.stern)));

/** Work out a plane's slices (floats) and lumps (the rest of it) once. */
export function prepareHydro(ac) {
  const F = ac.def.floats;
  ac.slices = [];
  if (F) {
    // (Edges on the step, so that no slice straddles it.)
    const fore = Math.round((SLICES * (F.bow - F.step)) / (F.bow - F.stern));
    const xs = [];
    for (let i = 0; i <= fore; i++) xs.push(F.bow + ((F.step - F.bow) * i) / fore);
    for (let i = 1; i <= SLICES - fore; i++) xs.push(F.step + ((F.stern - F.step) * i) / (SLICES - fore));
    for (const side of [-1, 1]) {
      for (let i = 0; i < SLICES; i++) {
        const [x0, x1] = [xs[i], xs[i + 1]];
        const x = (x0 + x1) / 2;
        const e = 1e-3;
        // (Its keel's slope, not across the step.)
        const slope = (floatKeel(F, x + e) - floatKeel(F, x - e)) / (2 * e);
        const cos = 1 / Math.hypot(1, slope);
        const y = floatKeel(F, x);
        ac.slices.push({
          side, first: i === 0, fore: i < fore, atStep: i === fore, part: side < 0 ? 'wheelL' : 'wheelR',
          pos: new Vector3(x, y, side * F.z), ds: x0 - x1, beam: floatBeam(F, x), height: floatDeck(F, x) - y,
          tangent: new Vector3(cos, slope * cos, 0), normal: new Vector3(-slope * cos, cos, 0),
          wet: 0, depth: 0,
        });
      }
    }
  }
  // The airframe: foam (or built up and hollow), it floats. Its wings by
  // panel, and the body as three lumps along it.
  ac.lumps = [];
  let volume = 0;
  for (const s of ac.surfaces) {
    if (!s.chordLen) {
      if (s.part === 'tail') ac.lumps.push({ pos: s.pos, normal: s.normal, area: s.area, volume: s.area * 0.006, thick: 0.03, part: s.part });
      continue;
    }
    const v = s.area * s.chordLen * 0.075;
    volume += v;
    ac.lumps.push({ pos: s.pos, normal: s.normal, area: s.area, volume: v, thick: 0.05, part: s.part });
  }
  const xs = ac.contacts.map((c) => c.pos.x);
  const [front, back] = [Math.max(...xs), Math.min(...xs)];
  const body = Math.max(0.6, (1.9 * ac.mass) / RHO - volume);
  const across = 0.012 + 0.05 * (front - back) ** 2;
  for (const [t, share] of [[0.12, 0.42], [0.42, 0.4], [0.8, 0.18]]) {
    ac.lumps.push({ pos: new Vector3(front + (back - front) * t, 0, 0), normal: null, area: across * share * 2, volume: Math.min(body, 0.02) * share, thick: 0.1, part: null });
  }
  ac.waveWind = 0;
  ac.water = null;
  ac.onWater = false;
  ac.hydro = { speed: 0, drag: 0, spray: 0 };
  ac._water = {};
}

/** Wind waves over a hundred metres or so of water (JONSWAP): { height (m), length (m) } at a wind speed (m/s). */
export function windWaves(wind) {
  if (wind < 0.5) return { height: 0, length: 0.2, speed: 0 };
  const reach = (G * 100) / wind ** 2;
  const height = (0.0016 * Math.sqrt(reach) * wind ** 2) / G;
  const period = ((0.286 * wind) / G) * Math.cbrt(reach);
  const length = 1.56 * period ** 2;
  return { height, length, speed: length / period };
}

/** The water's surface at (x, z), waves and all. */
function surface(ac, x, z) {
  const W = ac.water;
  const w = ac.waves;
  if (!w?.height) return W.level;
  const [dx, dz] = w.dir;
  let y = 0;
  for (const [l, turn, ph] of [[1.35, 0.25, 0], [1, -0.3, 2.1], [0.68, 0.05, 4.4]]) {
    const k = (2 * Math.PI) / (w.length * l);
    const c = Math.cos(turn);
    const s = Math.sin(turn);
    y += Math.sin(k * ((dx * c - dz * s) * x + (dx * s + dz * c) * z) - Math.sqrt(G * k) * ac.time + ph);
  }
  return W.level + y * 0.204 * w.height * W.waves; // (rms height / 4, over three)
}

/** Once a frame: is there water under it, and how rough? */
export function findWater(ac, dt) {
  const at = ac.env.water?.at;
  ac.water = at ? at(ac.position.x, ac.position.z, ac._water) : null;
  if (!ac.water) return;
  const w = ac.windNow;
  const speed = Math.hypot(w.x, w.z);
  // (Waves take a while to build and die.)
  ac.waveWind += (speed - ac.waveWind) * (ac.waves ? 1 - Math.exp(-dt / 12) : 1);
  const dir = ac.waves?.dir ?? [1, 0];
  if (speed > 0.3) {
    const k = ac.waves ? 1 - Math.exp(-dt / 12) : 1;
    dir[0] += (w.x / speed - dir[0]) * k;
    dir[1] += (w.z / speed - dir[1]) * k;
    const l = Math.hypot(...dir) || 1;
    dir[0] /= l;
    dir[1] /= l;
  }
  ac.waves = { ...windWaves(ac.waveWind), dir };
}

/** Clear of the water. */
export function dryOff(ac) {
  ac.onWater = ac.propInWater = false;
  for (const s of ac.slices) s.wet = 0;
  for (const c of ac.contacts) c.wet = false;
}

/** Add the water's forces (world) and moments (body) to a plane's. */
export function waterForces(ac, fWorld, mBody, q, qi, dt) {
  ac.onWater = false;
  const H = ac.hydro;
  H.speed = H.drag = H.spray = 0;
  ac.propInWater = false;
  const W = ac.water;
  if (!W || ac.held || ac.position.y - ac.reach - 0.1 > W.level) {
    dryOff(ac);
    return;
  }
  _w.copy(ac.omega).applyQuaternion(q);
  const share = ac.mass / dt; // (for limits: what would stop it in one step)
  const push = (pos) => {
    fWorld.add(_f);
    _b.copy(_f).applyQuaternion(qi);
    mBody.add(_b.crossVectors(pos, _b));
  };
  // How it moves through the water (which may be flowing) at world arm _r.
  const flow = () => {
    _v.crossVectors(_w, _r).add(ac.velocity);
    _v.x -= W.flowX;
    _v.z -= W.flowZ;
  };

  let front = 0; // m of bottom in the water, ahead of this slice
  let draft = 0; // how deep the bottom ahead of the step is
  for (const s of ac.slices) {
    if (s.first) front = draft = 0;
    if (s.atStep) front = 0;
    s.wet = 0;
    if (ac.broken.has(s.part)) continue;
    _r.copy(s.pos).applyQuaternion(q);
    const x = ac.position.x + _r.x;
    const z = ac.position.z + _r.z;
    let d = surface(ac, x, z) - (ac.position.y + _r.y);
    if (d <= 0) continue;
    flow();
    _t.copy(s.tangent).applyQuaternion(q);
    _n.copy(s.normal).applyQuaternion(q);
    _s.set(0, 0, 1).applyQuaternion(q);
    const along = _v.dot(_t);
    const V = _v.length();
    if (s.fore) draft = Math.max(draft, d);
    else {
      // In the trough behind the step, once it's moving.
      d -= Math.min(draft, 0.035) * smooth(1, 3.2, along);
      if (d <= 0) continue;
    }
    const depth = Math.min(d, s.height);
    s.depth = depth;
    const tan = ac.def.floats.vee;
    const chine = (s.beam / 2) * tan;
    // How wide it is at the water (which piles up against the vee), and its section under it.
    const w = Math.min(s.beam, (2 * depth * 1.4) / tan);
    const area = depth < chine ? (depth * depth) / tan : (chine * chine) / tan + s.beam * (depth - chine);
    s.wet = w;
    front += s.ds;
    const bed = w * s.ds;
    // Buoyancy, straight up.
    _f.set(0, RHO * G * area * s.ds, 0);
    // Against its bottom, square to it: planing, slap, and the waves it makes.
    const into = -_v.dot(_n);
    let p = RHO * into * (0.25 + 0.5 * Math.abs(into) * (into > 0 ? 1.1 : 0.3));
    if (into > 0 && along > 0) p += 0.5 * RHO * V * into * (0.4 / Math.sqrt(Math.max(0.2, (front - s.ds / 2) / s.beam)));
    // (Never more than would stop it dead in a step or two: it's only water.)
    const most = (0.12 * share * Math.abs(into)) / Math.max(0.3, bed / 0.004);
    p = Math.max(-most / bed, Math.min(most / bed, p));
    _f.addScaledVector(_n, p * bed);
    // Along it: skin friction, and pushing the water aside until it planes.
    const girth = w + 2 * Math.max(0, depth - chine);
    let drag = 0.5 * RHO * along * Math.abs(along) * (0.0058 * girth * s.ds + (s.fore ? 0.05 : 0.09) * area * (s.ds / 0.25));
    drag = Math.max(-share * 0.02 * Math.abs(along), Math.min(share * 0.02 * Math.abs(along), drag));
    _f.addScaledVector(_t, -drag);
    // Sideways: its sides, and keel, hold it to its line.
    const across = _v.dot(_s);
    let grip = 0.5 * RHO * s.ds * depth * across * (1.1 * Math.abs(across) + 0.9 * V);
    const limit = share * 0.02 * Math.abs(across);
    grip = Math.max(-limit, Math.min(limit, grip));
    _f.addScaledVector(_s, -grip);
    push(s.pos);
    ac.onWater = true;
    H.speed = Math.max(H.speed, V);
    H.drag += drag;
    H.spray += p > 0 ? p * bed * along * 0.02 : 0;
  }

  // The water rudder(s): a small blade at the sterns, turned with the rudder.
  const R = ac.def.floats?.rudder;
  if (R) {
    for (const side of [-1, 1]) {
      if (ac.broken.has(side < 0 ? 'wheelL' : 'wheelR')) continue;
      _b.set(R.x, R.y, side * ac.def.floats.z);
      _r.copy(_b).applyQuaternion(q);
      const under = clamp01((surface(ac, ac.position.x + _r.x, ac.position.z + _r.z) - ac.position.y - _r.y) / R.depth);
      if (!under) continue;
      flow();
      const turn = ac.servo.yaw * R.throw;
      _s.set(Math.sin(turn), 0, Math.cos(turn)).applyQuaternion(q); // square to the blade
      const slip = _v.dot(_s);
      const side1 = Math.max(-share * 0.1 * Math.abs(slip), Math.min(share * 0.1 * Math.abs(slip), 0.5 * RHO * R.area * under * 2.6 * _v.length() * slip));
      _f.copy(_s).multiplyScalar(-side1);
      push(_b.clone());
    }
  }

  // The rest of it.
  let sunk = 0;
  let n = 0;
  for (const l of ac.lumps) {
    if (l.part && ac.broken.has(l.part)) continue;
    _r.copy(l.pos).applyQuaternion(q);
    const at = surface(ac, ac.position.x + _r.x, ac.position.z + _r.z);
    const under = clamp01((at - (ac.position.y + _r.y)) / l.thick + 0.5);
    if (!under) continue;
    n++;
    sunk += under * l.volume;
    flow();
    const V = _v.length();
    _f.set(0, RHO * G * l.volume * under, 0);
    if (V > 1e-4) {
      // Broadside it's stopped short; edge on it cuts through.
      const flat = l.normal ? _n.copy(l.normal).applyQuaternion(q).dot(_v) : 0;
      const k = Math.min(share * 0.06, 0.5 * RHO * l.area * under * (V + 0.25));
      if (l.normal) _f.addScaledVector(_n, -k * 1.2 * flat).addScaledVector(_v, -k * 0.05);
      else _f.addScaledVector(_v, -k * 0.7);
    }
    push(l.pos);
  }
  H.sunk = sunk;
  // The prop: under water, it stops.
  _r.copy(ac.motorPos).applyQuaternion(q);
  ac.propInWater = ac.position.y + _r.y < surface(ac, ac.position.x + _r.x, ac.position.z + _r.z);
  const up = _up.set(0, 1, 0).applyQuaternion(q).y;
  return { n, up, prop: ac.propInWater };
}

/** Floating level: how high it sits, and at what pitch, still (a plane on floats). */
export function restOnWater(ac, level) {
  const F = ac.def.floats;
  const pitch = F.sit ?? 0.03;
  const [c, s] = [Math.cos(pitch), Math.sin(pitch)];
  const lift = (y) => {
    let v = 0;
    for (const o of ac.slices) {
      const d = Math.min(o.height, Math.max(0, level - (y + o.pos.x * s + o.pos.y * c)));
      const chine = (o.beam / 2) * F.vee;
      v += o.ds * (d < chine ? (d * d) / F.vee : (chine * chine) / F.vee + o.beam * (d - chine));
    }
    return v * RHO;
  };
  let [lo, hi] = [level - F.keel - F.height, level - F.keel + 0.05];
  for (let i = 0; i < 30; i++) {
    const m = (lo + hi) / 2;
    if (lift(m) > ac.mass) lo = m;
    else hi = m;
  }
  return { y: (lo + hi) / 2, pitch };
}
