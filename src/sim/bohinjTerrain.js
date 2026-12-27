// 64/128 m samples of AWS Terrain Tiles (Terrarium z12, 2204–2207/1451–1453).
// Relative to 526 m ASL. Near-water artefacts blend into modelled banks.
import { LOCATION } from './location.js';
import { shoreQ } from './bohinj.js';
const heights = LOCATION.layout.bohinj ? (await import('./bohinjHeights.json')).default : null;

const fade = x => {
  const t = Math.max(0, Math.min(1, x));
  return t*t*(3-2*t);
};
const index = v => 85 + Math.sign(v) * (Math.min(1920,Math.abs(v))/64 + Math.max(0,Math.abs(v)-1920)/128);
export function valley(x,z) {
  const a = index(x), b = index(z);
  const i = Math.min(169,Math.floor(a)), j = Math.min(169,Math.floor(b));
  const row = k => heights[k][i]*(1-a+i)+heights[k][i+1]*(a-i);
  const h = row(j)*(1-b+j)+row(j+1)*(b-j);
  const town = Math.hypot(Math.max(0,Math.abs(x-48)-180),Math.max(0,Math.abs(z+32)-226));
  return h * fade(town/138) * fade((shoreQ(x,z)-1.3)/1.6);
}
