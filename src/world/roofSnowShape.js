// The shape of the snow on a roof (GLSL), for its two drawings: the buildings'
// own roofs (snow.js) and the blanket over those nearby (roofSnow.js, which
// says what roofAt is).

/** (After SNOW_GLSL.) */
export const ROOF_SNOW_GLSL = /* glsl */ `
// Lumps, 0-1, from a couple of metres down to a hand's breadth.
float rsLumps(vec2 p) {
  return 0.52 * snNoise(mat2(0.8, -0.6, 0.6, 0.8) * p / 2.4)
       + 0.31 * snNoise(mat2(0.28, -0.96, 0.96, 0.28) * p / 0.95 + 7.3)
       + 0.17 * snNoise(mat2(-0.5, -0.87, 0.87, -0.5) * p / 0.38 + 3.1);
}
float rsHouse(float seed) { return 0.8 + 0.35 * snHash(vec2(seed, 8.0)); }
// How far down the roof (m from the ridge) the snow reaches, s along it:
// a wavy edge at the eaves (D), and where some has slid off, well short.
float rsEdge(float s, float D, float seed) {
  float slides = snHash(vec2(seed, 3.0));
  float need = mix(1.01, 0.42, smoothstep(0.1, 0.8, slides));
  float n = 0.9 * snNoise(vec2(s / 3.1 + seed * 3.1, seed)) + 0.1 * snNoise(vec2(s / 0.9, seed + 2.0));
  float slip = smoothstep(need, need + 0.13, n) * D * (0.2 + 0.65 * snNoise(vec2(s / 4.3, seed + 9.0)));
  float ragged = 0.15 * snNoise(vec2(s / 0.9, seed + 5.0)) + 0.06 * snNoise(vec2(s / 0.27, seed + 6.0));
  return D + 0.08 - slip - ragged * (1.0 + step(0.05, slip) * 1.6);
}
// How deep it lies (m) at p (world x, z); none or less: bare.
float rsDepth(vec2 p, vec4 r, float cover) {
  float h = 0.03 + 0.36 * rsLumps(p + r.w * 1.7);
  if (r.z > 0.0) {
    h *= 0.5 + 0.5 * smoothstep(0.0, 1.3, r.y);
    // (Blown right off the ridge in places.)
    h -= 0.3 * smoothstep(0.15, 0.9, snHash(vec2(r.w, 6.0))) * (1.0 - smoothstep(0.0, 0.7, r.y)) * smoothstep(0.5, 0.8, snNoise(vec2(p.x - p.y, p.x + p.y) / 2.1 + r.w));
  }
  return h * cover * rsHouse(r.w) - (1.0 - cover) * 0.12;
}
// The even depth a flat roof's snow is drawn at.
float rsFlat(float seed, float cover) { return 0.17 * cover * rsHouse(seed) - (1.0 - cover) * 0.09; }
`;

/**
 * For addSnowCover's fragment shader, on roofs: `s` how much is snow here,
 * and `normal` leant to its lumps. ROOF_BLANKET: on the near drawing.
 */
export const ROOF_SNOW = /* glsl */ `
          if (vRoofAt.z != 0.0) {
            float cover = snowHere;
            float seed = vRoofAt.w;
            vec2 rdx = dFdx(sp), rdy = dFdy(sp);
            float px = max(length(rdx), length(rdy));
            float deep = rsDepth(sp, vRoofAt, cover);
            float lump = rsLumps(sp + seed * 1.7);
            float gone = 0.0;
            if (vRoofAt.z > 0.0) {
              // Slid off, or short of the eaves.
              float past = vRoofAt.y - rsEdge(vRoofAt.x, vRoofAt.z, seed);
              gone = smoothstep(-0.5 * px - 0.015, 0.5 * px + 0.015, past);
              // Thin, the rows of tiles show through.
              deep -= 0.03 * smoothstep(0.55, 1.0, fract(vRoofAt.y / 0.32)) * (1.0 - smoothstep(0.08, 0.3, px));
            } else {
              // Blown off a flat roof here and there, or melted by the warmth below.
              deep -= 0.5 * max(0.0, snNoise(sp / 4.7 + seed) + 0.25 * snNoise(sp / 0.8) - 0.98 + 0.1 * snHash(vec2(seed, 4.0)));
            }
            #ifdef ROOF_BLANKET
              if (deep < 0.0) discard;
              s = 1.0;
            #else
              s = smoothstep(0.0, 0.03 + 0.1 * px, deep) * (1.0 - gone);
            #endif
            // Which way it leans: the lumps' slope, as far off as they show.
            float fine = 1.0 - smoothstep(0.12, 0.6, px);
            vec2 lean = vec2(0.0);
            if (fine > 0.0) {
              const float E = 0.07;
              vec2 q = sp + seed * 1.7;
              lean = 0.4 * cover * fine * vec2(rsLumps(q + vec2(E, 0.0)) - lump, rsLumps(q + vec2(0.0, E)) - lump) / E;
            }
            // (Broad drifts, seen from any distance.)
            vec2 b = sp / 3.8 + seed;
            float b0 = snNoise(b);
            lean += 0.22 * vec2(snNoise(b + vec2(0.3, 0.0)) - b0, snNoise(b + vec2(0.0, 0.3)) - b0) / 0.3;
            float close = 1.0 - smoothstep(0.02, 0.1, px);
            if (close > 0.0) lean += close * 0.45 * (textureGrad(snowRelief, sp / 1.9, rdx / 1.9, rdy / 1.9).rg - 0.502);
            normal = normalize(mix(normal, SNOW_NORMAL, s));
            vec3 leanV = mat3(viewMatrix) * vec3(-lean.x, 0.0, -lean.y) * s;
            normal = normalize(normal + leanV - normal * dot(leanV, normal));
            snowCol *= (0.8 + 0.28 * lump) * (0.93 + 0.1 * b0);
          }`;
