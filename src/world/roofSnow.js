// Snow lying on roofs: a blanket with some thickness, not a coat of paint.
//
// It's lumpy, thinner along the ridge where the wind takes it, hangs a little
// over the eaves in a rounded lip, and on some roofs has slid off in
// stretches, down to the tiles. Two drawings of the one shape (roofSnowShape.js,
// worked out from the roof position alone, so they agree):
//
//   far    on the buildings' own roofs, per pixel (snow.js addSnowCover with
//          `roofs`, by each roof corner's `roofAt`)
//   near   RoofSnow: a grid laid over every roof within reach of the camera and
//          pushed out to the snow's thickness, sinking into the roof further off
//
// roofAt: metres along the roof, metres down from its ridge, metres from ridge
// to eaves (-1: a flat roof; 0: not a roof), and the building's own number.
import {
  BufferAttribute, BufferGeometry, DoubleSide, Float32BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry,
  Mesh, MeshLambertMaterial, ShapeUtils, Sphere, Vector2, Vector3,
} from 'three';
import { addCloudShadows } from './clouds.js';
import { ROOF_SNOW_GLSL } from './roofSnowShape.js';
import { SNOW_GLSL, addSnowCover, snowUniforms } from './snow.js';

const V = new Vector3();

/** A building's number for its snow (whole, small: it goes into noise). */
export const roofSeed = (b) => 1 + (Math.abs(Math.round(b.x0 * 7 + b.z0 * 13)) % 89);

/** A number whose roof keeps all its snow (neither slid off nor blown off its ridge), for roofs with none of their own to show under it. */
export const KEEPS_SNOW = (() => {
  const fract = (x) => x - Math.floor(x);
  const hash = (a, b) => { // (snHash)
    const [x, y] = [fract(a * 0.1031), fract(b * 0.1031)];
    const d = x * (y + 33.33) + y * (x + 33.33) + x * (x + 33.33);
    return fract((x + y + 2 * d) * (x + d));
  };
  for (let seed = 1; ; seed++) if (hash(seed, 3) < 0.08 && hash(seed, 6) < 0.14) return seed;
})();

/**
 * The roofs of a site, as they're drawn (buildings.js).
 */
export class RoofPlanes {
  constructor() {
    this.slopes = []; // { a, b: the ridge's ends, c, d: the eaves', seed }
    this.flats = []; // { pts: [x, z][], y, seed }
  }

  slope(a, b, c, d, seed) {
    this.slopes.push({ a, b, c, d, seed });
  }

  /** An object's roof slopes (userData.roofs: ridge a, b, eaves c, d in its own frame), where it stands. */
  object(o) {
    o.updateWorldMatrix(true, true);
    for (const corners of o.userData.roofs ?? []) {
      this.slope(...corners.map((p) => o.localToWorld(new Vector3(...p)).toArray()), KEEPS_SNOW);
    }
  }

  flat(pts, y, seed) {
    this.flats.push({ pts, y, seed });
  }
}

const PIECE = 5.5; // m along a roof to a grid
const ALONG = 14;
const DOWN = 8;

// The grid: `at` (along, down: 0-1) and `lip` (how far round the rounded edge:
// degrees off the end of the roof, and off the eaves; 180: tucked under it).
function grid() {
  const side = [[0, -180], [0, -90], [0, -62], [0, -30]];
  const cols = [...side];
  for (let i = 0; i <= ALONG; i++) cols.push([i / ALONG, 0]);
  for (const [, a] of [...side].reverse()) cols.push([1, -a]);
  const rows = [];
  for (let j = 0; j <= DOWN; j++) rows.push([j / DOWN, 0]);
  for (const a of [30, 62, 90, 180]) rows.push([1, a]);
  const at = [];
  const lip = [];
  const index = [];
  rows.forEach(([v, down], j) => cols.forEach(([u, end], i) => {
    at.push(u, v, 0);
    lip.push(end, down);
    if (!i || !j) return;
    const k = j * cols.length + i;
    index.push(k, k - 1, k - cols.length, k - 1, k - cols.length - 1, k - cols.length);
  }));
  return { at, lip, index };
}

const VERTEX = /* glsl */ `
#ifdef ROOF_LID
  attribute vec4 roofAt;
  attribute vec4 middle; // the building's, and its reach
#else
  attribute vec2 lip;
  attribute vec3 ridgeA, ridgeB, eaveA, eaveB;
  attribute vec4 piece; // metres along: from, to, of (negative: a flat roof's edge); the building's number
#endif
uniform float roofReach;
varying vec4 vRoofAt;
vec3 rsNormal;
float rsCover(float y) {
  float c = uSnow;
  if (uSnowLine < 9e4) c = max(c, smoothstep(uSnowLine - 60.0, uSnowLine + 60.0, y));
  return c;
}
vec3 rsPlace() {
#ifdef ROOF_LID
  vRoofAt = roofAt;
  rsNormal = vec3(0.0, 1.0, 0.0);
  float near = 1.0 - smoothstep(0.6, 0.95, (distance(cameraPosition, middle.xyz) - middle.w) / roofReach);
  float h = rsFlat(roofAt.w, rsCover(position.y));
  if (near <= 0.0 || h <= 0.0) return vec3(0.0, -1e5, 0.0);
  return position + vec3(0.0, h * near - 0.03 * (1.0 - near), 0.0);
#else
  float u = position.x, v = position.y;
  vec3 top = mix(ridgeA, ridgeB, u), low = mix(eaveA, eaveB, u);
  float D = distance(top, low), s = mix(piece.x, piece.y, u), seed = piece.w;
  bool level = piece.z < 0.0;
  vec3 T = (low - top) / D;
  vec3 S = normalize(mix(ridgeB - ridgeA, eaveB - eaveA, 0.5));
  vec3 N = normalize(cross(S, T));
  N *= N.y < 0.0 ? -1.0 : 1.0;
  float to = level ? D : min(rsEdge(s, D, seed), rsEdge(s + 0.01, D, seed));
  float t = v * to;
  vec3 p = top + T * t;
  vRoofAt = vec4(s, t, level ? -1.0 : D, seed);
  float cover = rsCover(p.y);
  float h;
  if (level) {
    // Its inside edge meets the even middle; it's drifted up outside.
    h = rsFlat(seed, cover) + 0.004 + 0.11 * cover * smoothstep(0.0, 0.8, v) * rsLumps(p.xz + seed * 1.7);
  } else {
    // (Crept down, it's bunched up along its lower edge.)
    h = rsDepth(p.xz, vRoofAt, cover) * (1.0 + 0.3 * smoothstep(to - 0.8, to, t));
  }
  // Round the edges, where this piece has the end of the roof.
  float end = lip.x;
  if (level || (end < 0.0 && piece.x > 0.01) || (end > 0.0 && piece.y < piece.z - 0.01)) end = 0.0;
  float a = radians(end), d = radians(lip.y);
  float under = (abs(end) > 179.0 || lip.y > 179.0) ? 1.0 : 0.0;
  float near = 1.0 - smoothstep(0.6, 0.95, distance(cameraPosition, p) / roofReach);
  h = max(h, -0.05) * near - 0.03 * (1.0 - near);
  float out_ = 0.6 * max(h, 0.0);
  float up = max(cos(a), 0.0) * max(cos(d), 0.0);
  p.y += (1.0 - under) * h * up - under * 0.02;
  p += (1.0 - under) * out_ * (T * sin(d) + S * sin(a));
  rsNormal = normalize(N * (up + 0.05) + T * sin(d) + S * sin(a));
  return p;
#endif
}
`;

function blanket(lid, reach) {
  const mat = new MeshLambertMaterial({ side: DoubleSide });
  addCloudShadows(mat);
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (shader, renderer) => {
    prev(shader, renderer);
    shader.uniforms.roofReach = reach;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        ${lid ? '#define ROOF_LID' : ''}
        uniform float uSnow;
        uniform float uSnowLine;
        ${SNOW_GLSL}\n${ROOF_SNOW_GLSL}\n${VERTEX}`)
      .replace('#include <beginnormal_vertex>', 'vec3 rsAt = rsPlace();\nvec3 objectNormal = rsNormal;')
      .replace('#include <begin_vertex>', 'vec3 transformed = rsAt;');
    // (Its triangles face any way: its normal is always out of the snow.)
    shader.fragmentShader = `#define ROOF_BLANKET\n${shader.fragmentShader}`
      .replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0;\nvec3 normal = normalize(vNormal);\nvec3 nonPerturbedNormal = normal;');
  };
  mat.customProgramCacheKey = () => `roof-snow${lid ? '-lid' : ''}`;
  return addSnowCover(mat, { roofs: true });
}

/** How far a polygon's corners move to bring its sides in by `by` (m). */
function inset(pts, by) {
  const n = pts.length;
  let area = 0;
  for (let i = 0; i < n; i++) area += pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1];
  const side = area > 0 ? 1 : -1;
  const normal = (i) => {
    const [x0, z0] = pts[i];
    const [x1, z1] = pts[(i + 1) % n];
    const l = Math.hypot(x1 - x0, z1 - z0) || 1;
    return [(-side * (z1 - z0)) / l, (side * (x1 - x0)) / l];
  };
  return pts.map(([x, z], i) => {
    const [ax, az] = normal((i + n - 1) % n);
    const [bx, bz] = normal(i);
    // (Not far out along a sharp corner's bisector.)
    const k = by / Math.max(0.35, 1 + ax * bx + az * bz);
    return [x + (ax + bx) * k, z + (az + bz) * k];
  });
}

/** The snow near the camera, over a site's RoofPlanes. */
export class RoofSnow {
  constructor(planes, quality) {
    this.radius = Math.min(170, quality.nearRadius * 0.42);
    this.reach = { value: this.radius };
    this.at = new Vector3(Infinity, 0, 0);
    this.pieces = [];
    for (const { a, b, c, d, seed } of planes.slopes) {
      const long = Math.max(Math.hypot(b[0] - a[0], b[2] - a[2]), Math.hypot(d[0] - c[0], d[2] - c[2]));
      this.#strip(a, b, c, d, long, long, seed);
    }
    const lids = { pos: [], roofAt: [], middle: [] };
    for (const { pts, y, seed } of planes.flats) {
      const inner = inset(pts, 0.7);
      pts.forEach((p, i) => {
        const j = (i + 1) % pts.length;
        const long = Math.hypot(pts[j][0] - p[0], pts[j][1] - p[1]);
        if (long < 0.05) return;
        this.#strip([inner[i][0], y, inner[i][1]], [inner[j][0], y, inner[j][1]], [p[0], y, p[1]], [pts[j][0], y, pts[j][1]], long, -long, seed);
      });
      const ring = pts.map(([x, z]) => new Vector2(x, z));
      const xs = pts.map((p) => p[0]);
      const zs = pts.map((p) => p[1]);
      const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
      const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
      const r = Math.max(...pts.map(([x, z]) => Math.hypot(x - cx, z - cz)));
      for (const tri of ShapeUtils.triangulateShape(ring, [])) {
        for (const k of tri) {
          lids.pos.push(pts[k][0], y, pts[k][1]);
          lids.roofAt.push(pts[k][0], pts[k][1], -1, seed);
          lids.middle.push(cx, y, cz, r);
        }
      }
    }

    this.capacity = Math.max(1, Math.min(this.pieces.length, Math.round(quality.nearRadius * 2)));
    const { at, lip, index } = grid();
    const g = new InstancedBufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(at, 3));
    g.setAttribute('lip', new Float32BufferAttribute(lip, 2));
    g.setIndex(new BufferAttribute(new Uint16Array(index), 1));
    this.attrs = {};
    for (const [name, size] of [['ridgeA', 3], ['ridgeB', 3], ['eaveA', 3], ['eaveB', 3], ['piece', 4]]) {
      this.attrs[name] = new InstancedBufferAttribute(new Float32Array(this.capacity * size), size);
      g.setAttribute(name, this.attrs[name]);
    }
    g.instanceCount = 0;
    this.slopes = this.#mesh(g, false);
    this.group = new Group();
    this.group.add(this.slopes);
    if (lids.pos.length) {
      const l = new BufferGeometry();
      l.setAttribute('position', new Float32BufferAttribute(lids.pos, 3));
      l.setAttribute('roofAt', new Float32BufferAttribute(lids.roofAt, 4));
      l.setAttribute('middle', new Float32BufferAttribute(lids.middle, 4));
      this.lids = this.#mesh(l, true);
      this.group.add(this.lids);
    }
    this.group.visible = false;
  }

  #mesh(geometry, lid) {
    geometry.boundingSphere = new Sphere(new Vector3(), Infinity);
    const m = new Mesh(geometry, blanket(lid, this.reach));
    m.frustumCulled = false; // (it's put in place by its shader)
    m.receiveShadow = true;
    m.userData.kind = 'roofSnow';
    m.raycast = () => {}; // (the editor picks the building)
    return m;
  }

  // A roof plane, in pieces along it.
  #strip(a, b, c, d, long, of, seed) {
    const n = Math.max(1, Math.round(long / PIECE));
    const mix = (p, q, k) => p.map((v, i) => v + (q[i] - v) * k);
    for (let i = 0; i < n; i++) {
      const [k, l] = [i / n, (i + 1) / n];
      const p = { ridgeA: mix(a, b, k), ridgeB: mix(a, b, l), eaveA: mix(c, d, k), eaveB: mix(c, d, l), piece: [k * long, l * long, of, seed] };
      const mid = mix(mix(p.ridgeA, p.eaveB, 0.5), mix(p.ridgeB, p.eaveA, 0.5), 0.5);
      p.mid = mid;
      p.r = Math.max(V.fromArray(p.ridgeA).distanceTo({ x: mid[0], y: mid[1], z: mid[2] }), V.fromArray(p.eaveB).distanceTo({ x: mid[0], y: mid[1], z: mid[2] }));
      this.pieces.push(p);
    }
  }

  /** The pieces round the camera (only when there's snow, and it has moved). */
  update(camera, zoom = 1) {
    const snowing = snowUniforms.uSnow.value > 0.05 || snowUniforms.uSnowLine.value < 9e4;
    this.group.visible = snowing;
    if (!snowing) return;
    const range = this.radius * Math.min(1.6, Math.max(0.75, zoom));
    if (this.at.distanceToSquared(camera) < 25 && Math.abs(range - this.range) < 3) return;
    this.at.copy(camera);
    this.range = range;
    const near = [];
    for (const p of this.pieces) {
      const d = Math.hypot(p.mid[0] - camera.x, p.mid[1] - camera.y, p.mid[2] - camera.z) - p.r;
      if (d < range + 5) near.push([d, p]);
    }
    this.reach.value = range;
    if (near.length > this.capacity) {
      // The nearest, and none sticking up where the rest are left out.
      near.sort((x, y) => x[0] - y[0]);
      this.reach.value = Math.max(5, Math.min(range, near[this.capacity][0] - 5));
      near.length = this.capacity;
    }
    near.forEach(([, p], i) => {
      for (const name in this.attrs) this.attrs[name].array.set(p[name], i * this.attrs[name].itemSize);
    });
    this.slopes.geometry.instanceCount = near.length;
    for (const name in this.attrs) this.attrs[name].needsUpdate = true;
  }

  dispose() {
    for (const m of this.group.children) {
      m.geometry.dispose();
      m.material.dispose();
    }
  }
}
