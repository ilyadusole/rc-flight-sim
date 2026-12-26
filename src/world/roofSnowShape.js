// The shape of the snow on a roof (GLSL), for its two drawings: the buildings'
// own roofs (snow.js) and the blanket over those nearby (roofSnow.js, which
// says what roofAt is).

/** (After SNOW_GLSL.) */
export const ROOF_SNOW_GLSL = /* glsl */ `
uniform float uRoofDepth; // how deep it gets here (1: a lowland winter)
float rsHouse(float seed) { return uRoofDepth * 0.85 + 0.3 * snHash(vec2(seed, 8.0)); }
// Nothing disturbs it: it lies even, only a little deeper here than there,
// over metres (0-1).
float rsSwell(vec2 p) {
  return 0.65 * snNoise(mat2(0.8, -0.6, 0.6, 0.8) * p / 7.0) + 0.35 * snNoise(mat2(0.28, -0.96, 0.96, 0.28) * p / 3.6 + 7.3);
}
// How far down the roof (m from the ridge) it reaches, s along it: to a
// gently wandering edge just over the eaves (D).
float rsEdge(float s, float D, float seed) {
  return D + 0.06 - 0.09 * snNoise(vec2(s / 3.4 + seed * 3.1, seed));
}
// How deep it lies (m) at p (world x, z); none or less: bare (a thin cover
// goes in patches, their edges soft).
float rsDepth(vec2 p, vec4 r, float cover) {
  float h = (0.26 + 0.08 * rsSwell(p + r.w * 1.7)) * cover * rsHouse(r.w);
  float thin = 1.0 - cover;
  return h - thin * (0.02 + 0.2 * snNoise(p / 2.7 + r.w) * thin);
}
// The even depth a flat roof's snow is drawn at.
float rsFlat(float seed, float cover) { return 0.24 * cover * rsHouse(seed) - (1.0 - cover) * 0.09; }
`;

/**
 * For addSnowCover's fragment shader, on roofs: `s` how much is snow here,
 * and `normal` leant to its swell. ROOF_BLANKET: on the near drawing.
 */
export const ROOF_SNOW = /* glsl */ `
          if (vRoofAt.z != 0.0) {
            float cover = snowHere;
            float seed = vRoofAt.w;
            vec2 rdx = dFdx(sp), rdy = dFdy(sp);
            float px = max(length(rdx), length(rdy));
            float deep = rsDepth(sp, vRoofAt, cover);
            float gone = 0.0;
            if (vRoofAt.z > 0.0) {
              // Short of the eaves.
              float past = vRoofAt.y - rsEdge(vRoofAt.x, vRoofAt.z, seed);
              gone = smoothstep(-0.5 * px - 0.015, 0.5 * px + 0.015, past);
              // Thin, the rows of tiles show through.
              deep -= 0.03 * (1.0 - cover) * smoothstep(0.55, 1.0, fract(vRoofAt.y / 0.32)) * (1.0 - smoothstep(0.08, 0.3, px));
            }
            #ifdef ROOF_BLANKET
              if (deep < 0.0) discard;
              s = 1.0;
            #else
              s = smoothstep(0.0, 0.03 + 0.1 * px, deep) * (1.0 - gone);
            #endif
            // It leans with its own swell, seen from any distance...
            const float E = 0.35;
            float swell = rsSwell(sp + seed * 1.7);
            vec2 lean = 0.16 * vec2(rsSwell(sp + seed * 1.7 + vec2(E, 0.0)) - swell, rsSwell(sp + seed * 1.7 + vec2(0.0, E)) - swell) / E;
            // ...and close by it has the grain of fresh snow.
            float close = 1.0 - smoothstep(0.01, 0.05, px);
            if (close > 0.0) lean += close * 0.07 * (textureGrad(snowRelief, sp / 0.9, rdx / 0.9, rdy / 0.9).rg - 0.502);
            #ifndef ROOF_BLANKET
              normal = normalize(mix(normal, SNOW_NORMAL, s));
            #endif
            vec3 leanV = mat3(viewMatrix) * vec3(-lean.x, 0.0, -lean.y) * s;
            normal = normalize(normal + leanV - normal * dot(leanV, normal));
            snowCol = vec3(1.1, 1.13, 1.19) * (0.93 + 0.04 * swell);
            #ifdef ROOF_BLANKET
              // The more it curves over, the less sky it sees: its thickness
              // shows in the shade too.
              vec3 wayUp = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
              float sky = dot(normal, wayUp);
              snowCol *= mix(vec3(0.50, 0.55, 0.64), vec3(1.0), smoothstep(-0.55, 0.78, sky));
            #endif
          }`;
