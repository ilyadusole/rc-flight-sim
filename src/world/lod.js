// Level of detail for leafy crowns and bushes: the ones near the camera are
// drawn leafy (src/world/fluffy.js), the rest as multi-angle pictures, which
// cost far less to draw. Re-sorted as the camera moves (not every frame:
// only once it has gone a little way), so flying FPV past a far wood brings
// its trees in leafy.
import { SOLID, byDistance } from './layers.js';
import { InstancedMesh, Color, Frustum, Matrix4, InstancedBufferAttribute, Sphere, Vector3, Box3 } from 'three';
import { leafState, leafName } from './species.js';
import { LEAF_ROWS } from './fluffy.js';

const _c = new Color();
/**
 * The change between a tree's picture and its leafy crown, over FADE_TIME
 * seconds: the picture is blended smoothly away over the top of the leafy
 * crown, which stays solid (blended itself, its leaves would all show
 * through one another). The leafy crown arrives while the picture still
 * hides it: only what sticks out past the picture's outline is seen to
 * come, pixel by pixel. Changing back is the same in reverse.
 */
export const FADE_TIME = 1.4;
/** The leafy crown has arrived by this share of the time; from here the picture goes. */
const HIDDEN = 0.3;
/** At most this many trees (or bushes) are blended at once (more: they just change). */
export const FADE_MOST = 400;
/** When a tree last changed, if it isn't changing: long ago. */
const LONG_AGO = -1e9;
/** The ground under a tree, as a plane [nx, ny, nz, d], where there's none to hide it. */
const ANYWHERE = [0, 0, 0, 1];
/** The clock the fades run by (seconds), shared by every faded material. */
export const lodFadeUniforms = { uLodTime: { value: 0 } };

/**
 * The close tier: trees nearer the camera than this (m) get detailed trunks
 * and branches. The switch is made per vertex, by the camera's live
 * position (addCloseSwitch), so the plain and detailed never both show.
 */
export const closeUniforms = { uCloseR: { value: 0 } };
/** The plain and detailed wood fade into each other over this either side of uCloseR (m). */
const CLOSE_BAND = 1.5;

/**
 * Draw a material's instances only near the camera (`near` true: the
 * detailed wood), or only away from it (the plain wood): the others fold
 * away to nothing.
 */
export function addCloseSwitch(material, near) {
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    prev?.(shader, renderer);
    Object.assign(shader.uniforms, closeUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uCloseR;\nvarying float vCloseD;')
      .replace('#include <project_vertex>', `
        #ifdef USE_INSTANCING
        {
          float d = length(cameraPosition - (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz);
          vCloseD = d;
          // Out of its range (and the fade band): folded away to nothing.
          if (${near ? 'd > uCloseR + CLOSE_BAND' : 'd < uCloseR - CLOSE_BAND'}) transformed = vec3(0.0);
        }
        #else
          vCloseD = 1e6;
        #endif
        #include <project_vertex>`)
      .replace('#include <common>', `#define CLOSE_BAND ${CLOSE_BAND.toFixed(1)}\n#include <common>`);
    // Across the band, plain and detailed share it pixel by pixel.
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform float uCloseR;\nvarying float vCloseD;\n#define CLOSE_BAND ${CLOSE_BAND.toFixed(1)}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        {
          float farK = smoothstep(uCloseR - CLOSE_BAND, uCloseR + CLOSE_BAND, vCloseD); // 0 close .. 1 far
          float n = fract(sin(dot(floor(gl_FragCoord.xy), vec2(91.345, 47.853))) * 24634.6345);
          ${near ? 'if (n < farK) discard;' : 'if (n >= farK) discard;'}
        }`);
  };
  const prevKey = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => `${prevKey ? prevKey() : ''}|close${near ? 'In' : 'Out'}`;
  material.needsUpdate = true;
  return material;
}
const now = () => performance.now() / 1000;

/**
 * Draw a material's instances by their aLod attribute: when they started
 * fading in (positive), or out (negative). `part`:
 *   'leafy'    the leafy crowns and their branches
 *   'picture'  the pictures at rest (left out while they change)
 *   'blend'    the pictures changing, see-through, drawn over the leafy ones
 */
export function addLodFade(material, part) {
  if (part === 'blend') {
    material.transparent = true;
    material.depthWrite = false;
    material.alphaToCoverage = false;
    material.alphaTest = 0;
  }
  const prev = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    prev?.(shader, renderer);
    Object.assign(shader.uniforms, lodFadeUniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aLod;\nflat out float vLodKeep;\nuniform float uLodTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          // How far through the change to leafy it is (from leafy: backwards).
          float t = clamp((uLodTime - abs(aLod)) / ${FADE_TIME.toFixed(2)}, 0.0, 1.0);
          ${part === 'leafy'
            ? `vLodKeep = clamp((aLod >= 0.0 ? t : 1.0 - t) / ${HIDDEN.toFixed(2)}, 0.0, 1.0);`
            : part === 'picture' // at rest: changed to a picture a while ago, or not yet begun to change
              ? 'vLodKeep = aLod >= 0.0 ? step(1.0, t) : 1.0 - step(0.0, uLodTime + aLod);'
              : `vLodKeep = t >= 1.0 ? 0.0 : 1.0 - smoothstep(${HIDDEN.toFixed(2)}, 1.0, aLod >= 0.0 ? 1.0 - t : t);`}
        }`);
    if (part === 'picture') {
      shader.vertexShader = shader.vertexShader
        .replace('#include <project_vertex>', 'if (vLodKeep < 0.5) transformed = vec3(0.0);\n#include <project_vertex>');
    }
    if (part === 'blend') {
      // Drawn as if it stood in front of the whole crown, not through its
      // middle: but not in front of the ground, which still hides what it
      // did (aGround: the slope the tree stands on).
      shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        #ifdef USE_INSTANCING
        {
          float reach = 1.4 * length(instanceMatrix[0].xyz);
          vec4 front = projectionMatrix * vec4(mvPosition.xyz * (1.0 - min(0.7, reach / max(length(mvPosition.xyz), 0.01))), 1.0);
          gl_Position.z = front.z / front.w * gl_Position.w;
          vAboveGround = dot(aGround, instanceMatrix * vec4(transformed, 1.0));
        }
        #endif`)
        .replace('#include <common>', '#include <common>\nattribute vec4 aGround;\nvarying float vAboveGround;');
    }
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nflat in float vLodKeep;${part === 'blend' ? '\nvarying float vAboveGround;' : ''}`);
    if (part === 'leafy') {
      shader.fragmentShader = shader.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vLodKeep < 0.999 && fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) >= vLodKeep) discard;`);
    } else if (part === 'blend') {
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        if (vLodKeep <= 0.0 || vAboveGround < 0.0) discard;`)
        .replace('#include <opaque_fragment>', 'diffuseColor.a = clamp(diffuseColor.a, 0.0, 1.0) * vLodKeep;\n#include <opaque_fragment>');
    }
  };
  const prevKey = material.customProgramCacheKey?.bind(material);
  material.customProgramCacheKey = () => `${prevKey ? prevKey() : ''}|lodFade-${part}`;
  material.needsUpdate = true;
  return material;
}

/** Send only the first `count` instances of an attribute to the GPU, not its whole (site-sized) buffer. */
function send(attribute, count) {
  // (None: leave it. To WebGL a length of 0 means all of it.)
  if (!attribute || !count) return;
  attribute.clearUpdateRanges();
  attribute.addUpdateRange(0, count * attribute.itemSize);
  attribute.needsUpdate = true;
}

const _pv = new Matrix4();
const _v = new Vector3();
/**
 * What a camera sees, to leave out the detailed trees that are out of view
 * (three.js can only leave out a whole mesh: every tree of a kind at once).
 */
export class ViewCone {
  constructor() {
    this.frustum = new Frustum();
    this.dir = new Vector3(); // the way it faces
    this.focus = new Vector3(); // ... and the way you're looking: at the plane
  }

  /** `subject`: what you're watching (the plane), if it's some way off. */
  set(camera, subject = null) {
    _pv.copy(camera.matrixWorld).invert().premultiply(camera.projectionMatrix);
    this.frustum.setFromProjectionMatrix(_pv);
    this.dir.setFromMatrixColumn(camera.matrixWorld, 2).normalize().negate();
    this.focus.copy(this.dir);
    if (subject) {
      _v.setFromMatrixPosition(camera.matrixWorld).subVectors(subject, _v);
      const d = _v.length();
      // (Not if it's beside or behind you, as for a moment after a crash.)
      if (d > 10 && _v.dot(this.dir) > 0.7 * d) this.focus.copy(_v).divideScalar(d);
    }
    return this;
  }

  /** Is any of a ball in view? (The four sides: the first planes.) */
  sees(x, y, z, r) {
    const { planes } = this.frustum;
    for (let k = 0; k < 4; k++) {
      const { normal: n, constant } = planes[k];
      if (n.x * x + n.y * y + n.z * z + constant < -r) return false;
    }
    return true;
  }
}

/**
 * The trees drawn in detail are those in view and a bit beyond (this share
 * of their distance, and a few metres), so turning needn't re-sort them
 * every frame: only when one that was left out comes into view, or after
 * turning further than TURN (its cosine).
 */
const BEYOND = 0.25;
const TURN = Math.cos((10 * Math.PI) / 180);

/**
 * Trees are drawn in detail furthest out round the plane, where you're
 * looking, and not so far towards the edge of the view: [cosine of the angle
 * from there, times the usual range].
 */
const FOCUS = [[Math.cos((9 * Math.PI) / 180), 1.25], [Math.cos((22 * Math.PI) / 180), 1], [Math.cos((42 * Math.PI) / 180), 0.6]];
const REFOCUS = Math.cos((5 * Math.PI) / 180); // looking this much further round: choose again
export function focusRange(cos) {
  for (let k = 1; k < FOCUS.length; k++) {
    const [c0, r0] = FOCUS[k - 1];
    const [c1, r1] = FOCUS[k];
    if (cos >= c0) return r0;
    if (cos > c1) return r1 + ((r0 - r1) * (cos - c1)) / (c0 - c1);
  }
  return FOCUS.at(-1)[1];
}

export class CrownLod {
  /**
   * @param {object[]} items     trees or bushes
   * @param {object} o
   * @param {(item: object, out: Matrix4) => Matrix4} o.matrix  its crown's matrix
   * @param {(item: object, out: Color) => Color} o.color       its leaf colour
   * @param {(item: object) => number} o.shape                  which shape (index)
   * @param {import('three').BufferGeometry[]} o.leafy   leafy shapes
   * @param {import('three').BufferGeometry[]} o.solid   solid shapes
   * @param {import('three').Material} o.leafyMat
   * @param {import('three').Material} o.solidMat
   * @param {number} o.radius    maximum nominal range for leaf cards (m)
   * @param {(item, mesh, slot) => void} o.onDraw  where an item is now drawn
   */
  constructor(items, o) {
    this.items = items;
    this.o = o;
    this.radius = o.radius;
    const n = Math.max(1, items.length);
    this.leafy = o.leafy.map((g) => new InstancedMesh(g, o.leafyMat, n));
    this.solid = o.solid.map((g) => new InstancedMesh(g, o.solidMat, n));
    this.meshes = [...this.leafy, ...this.solid];
    for (const m of this.meshes) {
      m.setColorAt(0, _c); // (its shader is made while loading, and has to know there are colours)
      m.count = 0;
      // Per instance: when it began fading in (+) or out (-).
      m.geometry.setAttribute('aLod', new InstancedBufferAttribute(new Float32Array(n), 1));
      // Per instance: how bare its leaves are (its species' own year).
      m.geometry.setAttribute('aBare', new InstancedBufferAttribute(new Float32Array(n), 1));
      // ... and its leaf shape (row of the leaf atlas, by species).
      m.geometry.setAttribute('aSpecies', new InstancedBufferAttribute(new Float32Array(n), 1));
    }
    // Each item's matrix, colour and shape, worked out once.
    this.m = items.map((it) => o.matrix(it, new Matrix4()));
    this.col = items.map((it) => o.color(it, new Color()).clone());
    this.shape = items.map((it) => o.shape(it));
    // Species (src/world/species.js): colours and leaf fall through the year.
    this.who = o.species ? items.map((it) => o.species(it)) : null;
    this.bare = new Float32Array(items.length);
    this.leafRow = items.map((_, i) => Math.max(0, LEAF_ROWS.indexOf(leafName(this.who?.[i]?.name))));
    // Bark colours (the branches drawn with the leafy crowns, by species).
    this.bark = items.map((it) => (o.bark ? o.bark(it, new Color()) : new Color(0x5a4632)));
    // A four-metre crown radius uses the full quality range at 45° vertical FOV.
    // Cache its squared relative size so zoom changes need no matrix work.
    this.pos = this.m.map(m => {
      const e = m.elements;
      return [e[12], e[14], e[13], (m.getMaxScaleOnAxis() / 4) ** 2];
    });
    // How far each reaches from there (m), down to the foot of its trunk.
    this.reach = this.m.map((m, i) => 1.4 * m.getMaxScaleOnAxis()
      + (o.wood?.trunkMatrix ? Math.max(0, m.elements[13] - o.wood.trunkMatrix(items[i], new Matrix4()).elements[13]) : 0));
    this.ground = []; // the slope each stands on (o.ground), once it's needed
    this.near = []; // the ones drawn in detail (or fading), in view or not
    this.shown = new Uint8Array(items.length).fill(1); // ... and those of them drawn
    this.facing = null; // which way the camera faced when they were chosen
    this.focus = null; // which way you were looking when the levels were
    // Where each one's picture is drawn (its slot, or -1), as sent to the GPU:
    // when a few trees change, only theirs are sent again.
    this.farSlot = new Int32Array(items.length).fill(-1);
    this.farLod = new Float64Array(items.length);
    this.farList = this.solid.map(() => []); // by shape: the item in each slot
    // Bounds of the whole set, for culling: worked out once (re-sorting
    // often, recomputing them each time would be the slow part).
    const box = new Box3();
    const v = new Vector3();
    for (const m of this.m) {
      v.setFromMatrixPosition(m);
      box.expandByPoint(v);
    }
    let big = 1;
    for (const m of this.m) big = Math.max(big, m.getMaxScaleOnAxis());
    this.sphere = box.isEmpty() ? new Sphere(new Vector3(), 1) : box.getBoundingSphere(new Sphere());
    this.sphere.radius += big * 1.6;
    // The wood (o.wood), by crown shape and species (each grows its own):
    // plain branches with the leafy crowns (they fade with them), and close
    // to the camera detailed branches and trunks instead.
    const w = o.wood;
    this.woodMeshes = [];
    if (w) {
      this.closeR = w.closeRadius ?? 0;
      this.spName = items.map((_, i) => this.who?.[i]?.name ?? '');
      this.tm = w.trunkMatrix ? items.map((it) => w.trunkMatrix(it, new Matrix4())) : null;
      this.trunkKind = items.map((it) => w.trunkKind?.(it) ?? 0);
      // (Its geometry is only made when a tree first needs it: woodMesh.)
      const make = (map, key, geo, mat, role) => {
        if (!map.has(key)) {
          map.set(key, { geo, mat, role, n: 0 });
        }
        map.get(key).n++;
      };
      const plain = new Map();
      const close = new Map();
      const trunks = new Map();
      this.plainKey = [];
      this.closeKey = [];
      this.trunkKey = [];
      items.forEach((_, i) => {
        const sp = this.spName[i];
        const shape = this.shape[i];
        const kp = `${shape}|${sp}`;
        this.plainKey[i] = kp;
        make(plain, kp, () => w.plain(shape, sp), w.plainMat, 'twigs');
        if (w.close) {
          this.closeKey[i] = kp;
          make(close, kp, () => w.close(shape, sp), w.closeMat, 'closeWood');
        }
        if (w.trunk) {
          const kt = `${this.trunkKind[i]}|${sp}`;
          this.trunkKey[i] = kt;
          make(trunks, kt, () => w.trunk(this.trunkKind[i], sp), w.trunkMat, 'closeTrunk');
        }
      });
      this.plainWood = plain;
      this.closeWood = close;
      this.closeTrunk = trunks;
    }
    this.nextTier = new Uint8Array(items.length);
    this.isLeafy = items.map(() => false);
    this.since = items.map(() => LONG_AGO); // when it last changed (long ago: no fade)
    this.fadingUntil = 0;
    this.at = null;
  }

  /**
   * The mesh drawing one kind of wood (a crown shape and species, plain or
   * close up; or a trunk), made the first time a tree needs it: most kinds
   * are never needed (close-up wood only for trees right by the camera).
   * o.wood.added(mesh) puts a new one in the scene.
   */
  woodMesh(map, key) {
    const e = map.get(key);
    if (!e) return null;
    if (!e.mesh) {
      const geo = e.geo();
      const m = new InstancedMesh(geo, e.mat, e.n);
      m.setColorAt(0, _c); // (as above)
      m.count = 0;
      m.userData.role = e.role;
      // (Fades with its crown, for the plain branches.)
      geo.setAttribute('aLod', new InstancedBufferAttribute(new Float32Array(e.n), 1));
      m.boundingSphere = this.sphere;
      e.mesh = m;
      this.woodMeshes.push(m);
      this.o.wood.added?.(m);
    }
    return e.mesh;
  }

  /**
   * Make one kind of wood that hasn't been needed yet, those standing nearest
   * first: it takes long enough to be a hitch in the middle of a flight.
   * Returns false once they're all made.
   */
  prepare() {
    if (!this.o.wood) return false;
    if (!this.toMake) {
      const near = new Map(); // entry -> how far off the nearest is
      const [x, z] = this.at ?? [0, 0];
      for (const [map, keys] of [[this.plainWood, this.plainKey], [this.closeWood, this.closeKey], [this.closeTrunk, this.trunkKey]]) {
        this.pos.forEach(([px, pz], i) => {
          const e = map.get(keys[i]);
          if (!e) return;
          const d = (px - x) ** 2 + (pz - z) ** 2;
          if (d < (near.get(e)?.d ?? Infinity)) near.set(e, { d, map, key: keys[i] });
        });
      }
      this.toMake = [...near.values()].sort((a, b) => b.d - a.d);
    }
    while (this.toMake.length) {
      const { map, key } = this.toMake.pop();
      if (map.get(key).mesh) continue;
      this.preparing = true;
      this.woodMesh(map, key);
      this.preparing = false;
      return true;
    }
    return false;
  }

  /** The time of year (day 1-366): each tree's colour and leaf fall, for its species. */
  setSeason(day) {
    if (!this.who) return;
    for (let i = 0; i < this.items.length; i++) this.bare[i] = leafState(this.who[i], day, this.col[i]).bare;
    if (this.at) this.update(this.at[0], this.at[1], true);
  }

  /** Has the view turned so the trees drawn in detail need choosing again? */
  #turned(view) {
    if (!view) return !!this.facing;
    if (!this.facing || this.facing.dot(view.dir) < TURN) return true;
    for (const i of this.near) {
      const p = this.pos[i];
      if (!this.shown[i] && view.sees(p[0], p[2], p[1], this.reach[i])) return true;
    }
    return false;
  }

  /**
   * Re-sort on camera movement, a change of focal length, or fade completion.
   * `view` (ViewCone): what the camera sees; the detailed trees out of it are
   * left out, and the detail reaches furthest where you're looking. Without
   * it, or with `all`, none are left out (for the editor; the shadow map).
   * Returns whether any tree changed its level of detail.
   */
  update(x, z, force = false, y = this.at?.[2] ?? 0, zoom = this.at?.[3] ?? 1, view = null, all = !view) {
    const t = now();
    lodFadeUniforms.uLodTime.value = t;
    const moved = !this.at || Math.hypot(x - this.at[0], z - this.at[1], y - this.at[2]) > this.radius * 0.03
      || Math.abs(zoom - this.at[3]) > 0.08 * this.at[3]
      || !view !== !this.focus || (view && view.focus.dot(this.focus) < REFOCUS);
    const clip = all ? null : view;
    // (Fades run in the shaders by the clock: one more re-sort when they've
    // finished, to drop the faded-out copies, not one every frame.)
    const fadeDone = this.fadingUntil > 0 && t > this.fadingUntil + 0.05;
    if (!force && !moved && !fadeDone) {
      if (this.near.length && this.#turned(clip)) this.#fillNear(t, clip);
      return false;
    }
    // (A jump, to another camera or place: nothing to fade from.)
    const jumped = !!this.at && Math.hypot(x - this.at[0], z - this.at[1], y - this.at[2]) > this.radius * 0.3;
    if (moved || force) {
      this.at = [x, z, y, zoom];
      this.focus = view ? (this.focus ?? new Vector3()).copy(view.focus) : null;
    }
    if (fadeDone) this.fadingUntil = 0;
    const [cx, cz, cy, scale] = this.at;
    // A little either way, so a tree on the edge doesn't keep swapping.
    const r2in = (this.radius * 0.97) ** 2;
    const r2out = (this.radius * 1.03) ** 2;
    const closeSort2 = ((this.closeR ?? 0) + this.radius * 0.04 + 5) ** 2;
    // Preserve close detail even at wide FOV. Cap zoom at the original
    // range so tracking a distant plane never expands the instance budget.
    const minScale2 = Math.max(0.42 ** 2, closeSort2 / r2in);
    const zoom2 = scale * scale;
    const f = this.focus;
    const most2 = r2out * (f ? FOCUS[0][1] ** 2 : 1); // none beyond this
    // First, just see whether anything changes tier: rewriting every
    // instance (and sending it all to the GPU again) only when one does.
    this.isClose ||= this.items.map(() => false);
    let changed = force || fadeDone;
    for (let i = 0; i < this.items.length; i++) {
      const p = this.pos[i];
      const dx = p[0] - cx, dz = p[1] - cz, dy = p[2] - cy;
      const horizontal = dx * dx + dz * dz;
      const d2 = horizontal + dy * dy;
      let leafy = false;
      if (d2 < most2) {
        let size2 = Math.min(1, p[3] * zoom2);
        if (f) size2 *= focusRange((dx * f.x + dy * f.y + dz * f.z) / (Math.sqrt(d2) || 1)) ** 2;
        leafy = d2 < (this.isLeafy[i] ? r2out : r2in) * Math.max(minScale2, size2);
      }
      // The trunk and crown shaders switch at their respective origins.
      const close = d2 < closeSort2 || !!(this.tm && horizontal + (this.tm[i].elements[13] - cy) ** 2 < closeSort2);
      // Keep the decision for the upload pass, without per-frame allocations.
      this.nextTier[i] = (leafy ? 1 : 0) | (close ? 2 : 0);
      if (leafy !== this.isLeafy[i] || close !== this.isClose[i]) changed = true;
    }
    if (!changed) {
      if (this.near.length && this.#turned(clip)) this.#fillNear(t, clip);
      return false;
    }
    this.near.length = 0;
    if (jumped) this.since.fill(LONG_AGO);
    let changing = 0;
    for (let i = 0; i < this.items.length; i++) {
      const leafy = !!(this.nextTier[i] & 1);
      // (At the start, or after an edit, everything starts where it is.)
      if (leafy !== this.isLeafy[i] && !force && !jumped) {
        // Changing back part way: from where it had got to.
        const left = Math.max(0, FADE_TIME - (t - this.since[i]));
        this.since[i] = t - left;
        this.fadingUntil = Math.max(this.fadingUntil, t - left + FADE_TIME);
      }
      if (t - this.since[i] < FADE_TIME && ++changing > FADE_MOST) this.since[i] = LONG_AGO;
      this.isLeafy[i] = leafy;
      this.isClose[i] = !!(this.nextTier[i] & 2);
      if (this.nextTier[i] || t - this.since[i] < FADE_TIME) this.near.push(i);
    }
    this.#fillFar(t, force);
    this.#fillNear(t, clip);
    return true;
  }

  #put(meshes, counts, i, lod) {
    const k = this.shape[i];
    const mesh = meshes[k];
    const slot = counts[k]++;
    this.#write(mesh, slot, i, lod);
    return slot;
  }

  #write(mesh, slot, i, lod) {
    mesh.setMatrixAt(slot, this.m[i]);
    mesh.setColorAt(slot, _c.copy(this.col[i]));
    const { aLod, aBare, aSpecies } = mesh.geometry.attributes;
    aLod.array[slot] = lod;
    aBare.array[slot] = this.bare[i];
    aSpecies.array[slot] = this.leafRow[i];
  }

  #send(meshes, counts) {
    meshes.forEach((m, k) => {
      m.count = counts[k];
      const { aLod, aBare, aSpecies } = m.geometry.attributes;
      for (const a of [aLod, aBare, aSpecies, m.instanceMatrix, m.instanceColor]) send(a, m.count);
      m.boundingSphere = this.sphere;
    });
  }

  /**
   * The pictures: every tree further off, whichever way you look (they cost
   * next to nothing). `all`: write every one afresh (their colours changed).
   */
  #fillFar(t, all) {
    if (all) {
      for (const list of this.farList) list.length = 0;
      this.farSlot.fill(-1);
    }
    this.touched ??= this.solid.map(() => new Set()); // slots to send
    for (const s of this.touched) s.clear();
    for (let i = 0; i < this.items.length; i++) {
      const leafy = this.isLeafy[i];
      const s = this.since[i];
      const slot = this.farSlot[i];
      if (leafy && t - s >= FADE_TIME) {
        if (slot >= 0) this.#dropFar(i, slot);
        continue;
      }
      const lod = leafy ? -s : s;
      if (slot >= 0 && this.farLod[i] === lod) continue;
      const k = this.shape[i];
      const list = this.farList[k];
      const at = slot >= 0 ? slot : list.length;
      list[at] = i;
      this.#putFar(i, at, lod);
    }
    this.solid.forEach((m, k) => {
      m.count = this.farList[k].length;
      m.boundingSphere = this.sphere;
      const { aLod, aBare, aSpecies } = m.geometry.attributes;
      const parts = [aLod, aBare, aSpecies, m.instanceMatrix, m.instanceColor];
      // (Many at once: quicker all together.)
      if (all || this.touched[k].size > 60) for (const a of parts) send(a, m.count);
      else if (this.touched[k].size) {
        for (const a of parts) {
          for (const at of this.touched[k]) if (at < m.count) a.addUpdateRange(at * a.itemSize, a.itemSize);
          a.needsUpdate = true;
        }
      }
    });
  }

  #putFar(i, at, lod) {
    const k = this.shape[i];
    const mesh = this.solid[k];
    this.farSlot[i] = at;
    this.farLod[i] = lod;
    this.#write(mesh, at, i, lod);
    this.touched[k].add(at);
    // Where the editor moves it: the one it is becoming.
    if (!this.isLeafy[i]) this.o.onDraw(this.items[i], mesh, at);
  }

  /** A picture no longer drawn: the last one takes its place. */
  #dropFar(i, slot) {
    const list = this.farList[this.shape[i]];
    const last = list.pop();
    this.farSlot[i] = -1;
    if (last === i) return;
    list[slot] = last;
    this.#putFar(last, slot, this.farLod[last]);
  }

  /** The ones drawn in detail, with their wood: those in view. */
  #fillNear(t, view) {
    const counts = this.leafy.map(() => 0);
    const woodCounts = new Map();
    const putWood = (mesh, m, i, lod = LONG_AGO) => {
      const slot = woodCounts.get(mesh) ?? 0;
      woodCounts.set(mesh, slot + 1);
      first(mesh, i, slot);
      mesh.setMatrixAt(slot, m);
      mesh.setColorAt(slot, this.bark[i]);
      mesh.geometry.attributes.aLod.array[slot] = lod;
    };
    const [cx, cz, cy] = this.at;
    this.facing = view ? (this.facing ?? new Vector3()).copy(view.dir) : null;
    // Nearest first, so those behind are hidden before they're drawn
    // (src/world/layers.js): the trees of each kind, and the kinds.
    this.off ??= new Float32Array(this.items.length);
    for (const i of this.near) this.off[i] = Math.hypot(this.pos[i][0] - cx, this.pos[i][2] - cy, this.pos[i][1] - cz);
    this.near.sort((a, b) => this.off[a] - this.off[b]);
    const first = (mesh, i, slot) => { if (!slot) mesh.renderOrder = SOLID.trees + byDistance(this.off[i]); };
    for (const i of this.near) {
      if (view) {
        const [x, z, y] = this.pos[i];
        const beyond = 3 + BEYOND * Math.hypot(x - cx, y - cy, z - cz);
        this.shown[i] = view.sees(x, y, z, this.reach[i] + beyond) ? 1 : 0;
      } else this.shown[i] = 1;
      if (!this.shown[i]) continue;
      const leafy = this.isLeafy[i];
      const s = this.since[i];
      if (leafy || t - s < FADE_TIME) {
        const slot = this.#put(this.leafy, counts, i, leafy ? s : -s);
        first(this.leafy[this.shape[i]], i, slot);
        if (leafy) this.o.onDraw(this.items[i], this.leafy[this.shape[i]], slot);
        // Plain branches with the leafy crown (fading with it).
        if (this.plainWood) putWood(this.woodMesh(this.plainWood, this.plainKey[i]), this.m[i], i, leafy ? s : -s);
      }
      // Close: detailed wood (sorted generously: the shader makes the
      // switch at exactly closeR from where the camera is now).
      if (this.plainWood && this.isClose[i]) {
        if (this.closeKey[i]) putWood(this.woodMesh(this.closeWood, this.closeKey[i]), this.m[i], i);
        if (this.tm && this.trunkKey[i]) putWood(this.woodMesh(this.closeTrunk, this.trunkKey[i]), this.tm[i], i);
      }
    }
    for (const m of this.woodMeshes) {
      m.count = woodCounts.get(m) ?? 0;
      for (const a of [m.instanceMatrix, m.instanceColor, m.geometry.attributes.aLod]) send(a, m.count);
      m.boundingSphere = this.sphere;
    }
    this.#send(this.leafy, counts);
    this.#fillFades(t);
  }

  /** The pictures of those in view that are changing. */
  #fillFades(t) {
    this.o.fades?.set(this, this.near.filter((i) => this.shown[i] && t - this.since[i] < FADE_TIME).map((i) => {
      const [x, z, y] = this.pos[i];
      const s = this.since[i];
      return {
        x, y, z, matrix: this.m[i], color: this.col[i], lod: this.isLeafy[i] ? -s : s, bare: this.bare[i], leafRow: this.leafRow[i],
        shape: this.solid[this.shape[i]].geometry.attributes.aShape?.array[0] ?? 0,
        ground: this.ground[i] ??= this.o.ground?.(x, z) ?? ANYWHERE,
      };
    }), this.at);
  }
}

/**
 * The pictures of all the trees and bushes that are changing, blended over
 * the leafy ones. They're see-through, so they're drawn furthest first: all
 * together, whatever their kind or shape.
 */
export class ChangingPictures {
  /** `card`: a picture's card (impostor.js impostorGeometry); `material`: addLodFade's 'blend'. */
  constructor(card, material, most = FADE_MOST * 3) {
    const m = this.mesh = new InstancedMesh(card.clone(), material, most);
    m.setColorAt(0, _c); // (as the pictures)
    m.count = 0;
    for (const name of ['aLod', 'aBare', 'aSpecies', 'aShape']) m.geometry.setAttribute(name, new InstancedBufferAttribute(new Float32Array(most), 1));
    m.geometry.setAttribute('aGround', new InstancedBufferAttribute(new Float32Array(most * 4), 4));
    m.renderOrder = -0.4; // after the sky and clouds, before the smoke
    m.frustumCulled = false; // (only those in view are here)
    m.raycast = () => {};
    this.sets = new Map(); // CrownLod -> its trees that are changing
  }

  clear() {
    this.sets.clear();
    this.mesh.count = 0;
    return this;
  }

  /** The trees of one CrownLod that are changing, seen from [x, z, y]. */
  set(lod, list, [cx, cz, cy]) {
    if (!list.length && !this.sets.get(lod)?.length) return;
    this.sets.set(lod, list);
    const all = [...this.sets.values()].flat();
    for (const e of all) e.d2 = (e.x - cx) ** 2 + (e.y - cy) ** 2 + (e.z - cz) ** 2;
    all.sort((a, b) => b.d2 - a.d2);
    const m = this.mesh;
    const { aLod, aBare, aSpecies, aShape, aGround } = m.geometry.attributes;
    m.count = Math.min(all.length, m.instanceMatrix.count);
    for (let k = 0; k < m.count; k++) {
      const e = all[k + all.length - m.count]; // (too many: the nearest)
      m.setMatrixAt(k, e.matrix);
      m.setColorAt(k, e.color);
      aLod.array[k] = e.lod;
      aBare.array[k] = e.bare;
      aSpecies.array[k] = e.leafRow;
      aShape.array[k] = e.shape;
      aGround.array.set(e.ground, k * 4);
    }
    for (const a of [aLod, aBare, aSpecies, aShape, aGround, m.instanceMatrix, m.instanceColor]) send(a, m.count);
  }
}
