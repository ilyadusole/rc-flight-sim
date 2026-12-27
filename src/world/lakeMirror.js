// Reflection-only geometry for Lake Bohinj. The camera stays in place and
// the three batches are inverted about lake level. No recursive scene pass.
import { BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, PlaneGeometry, Scene, ShaderMaterial, WebGLRenderTarget } from 'three';
import { heightAt } from '../sim/terrain.js';
import { LAKE } from '../sim/lake.js';

function valley() {
  // Spend most samples close to the outlet. Distant ridges need only a silhouette.
  const axis = [0];
  for (const [end,step] of [[48,6],[208,20],[1600,116],[8800,600]]) {
    for (let i = axis.at(-1)+step; i<=end; i+=step) axis.push(i);
  }
  const grid = [...axis.slice(1).reverse().map(x => -x), ...axis];
  const g = new PlaneGeometry(1,1,grid.length-1,grid.length-1);
  const p = g.attributes.position;
  const colours = [];
  for (let i=0; i<p.count; i++) {
    const x = grid[i%grid.length], z = grid[Math.floor(i/grid.length)];
    const y = heightAt(x,z);
    p.setXYZ(i,x,y,z);
    colours.push(...(y>1000 ? [.26,.25,.22] : y>13 ? [.045,.085,.036] : [.13,.18,.071]));
  }
  g.setAttribute('color',new Float32BufferAttribute(colours,3));
  g.computeVertexNormals();
  return g;
}

// Two triangles per nearby crown. In the small reflection buffer fine
// branches would be subpixel and flicker as the camera moves.
function woods(trees) {
  const xyz = [], colours = [], offsets = [], indices = [];
  for (const t of trees) {
    if (Math.abs(t.x)>510 || Math.abs(t.z)>510) continue;
    const w = t.crownW ?? t.h*.23;
    const base = xyz.length/3;
    for (const [dx,dy] of [[-1,0],[1,0],[-1,1],[1,1]]) {
      xyz.push(t.x,t.y,t.z);
      offsets.push(dx*w,dy*t.h,dx,dy);
      colours.push(t.conifer ? .044 : .105,t.light*.57,.047);
    }
    indices.push(base,base+1,base+2,base+2,base+1,base+3);
  }
  const g = new BufferGeometry();
  g.setIndex(indices);
  g.setAttribute('position',new Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new Float32BufferAttribute(colours,3));
  g.setAttribute('offset',new Float32BufferAttribute(offsets,4));
  return g;
}

// Drop trim, railings and small window frames from the reflection. The
// index references the original vertex buffers, without copying them.
function skyline(source) {
  const g = new BufferGeometry();
  for (const key of ['position','normal','color']) g.setAttribute(key,source.attributes[key]);
  const p = g.attributes.position.array;
  const indices = [];
  for (let i=0; i<p.length; i+=9) {
    const ax=p[i+3]-p[i], ay=p[i+4]-p[i+1], az=p[i+5]-p[i+2];
    const bx=p[i+6]-p[i], by=p[i+7]-p[i+1], bz=p[i+8]-p[i+2];
    const area2 = (ay*bz-az*by)**2 + (az*bx-ax*bz)**2 + (ax*by-ay*bx)**2;
    // Keep the narrow stones around each arch intact at water level.
    const bridge = Math.abs(p[i]) < 4.25 && Math.abs(p[i+2]) <= 24;
    if (area2>1 || bridge) indices.push(i/3,i/3+1,i/3+2);
  }
  g.setIndex(indices);
  return g;
}

export function lakeMirror(water, town, trees, width, light) {
  const scene = new Scene();
  const target = new WebGLRenderTarget(width, Math.round(width*9/16));
  const clear = new Color();
  water.userData.reflection = target.texture;
  function add(geometry, crowns=false) {
    const mat = new ShaderMaterial({
      vertexColors:true, side: DoubleSide, uniforms:light,
      vertexShader: `
        uniform vec3 uSunDir;
        varying vec3 tint;
        varying float height;
        ${crowns ? 'attribute vec4 offset; varying vec2 leaf;' : ''}
        void main() {
          vec3 p = position;
          ${crowns ? `
            p.xz += vec2(viewMatrix[0].x,viewMatrix[2].x)*offset.x;
            p.y += offset.y;
            leaf = offset.zw;
            tint = color * (.6 + .55*leaf.y);` : `
            tint = color * (.62 + .52*max(0.,dot(normal,uSunDir)));`}
          height = p.y - (${LAKE.level.toFixed(1)});
          p.y -= 2.*height;
          gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
        }`,
      fragmentShader: `
        varying vec3 tint;
        varying float height;
        uniform vec3 uSkyHorizon;
        ${crowns ? 'varying vec2 leaf;' : ''}
        void main() {
          if (height < 0.) discard;
          ${crowns ? 'if(length(vec2(leaf.x,(leaf.y-.58)*2.3))>1.) discard;' : ''}
          float haze = smoothstep(180.,7200.,1./gl_FragCoord.w);
          gl_FragColor = vec4(mix(tint*clamp(uSkyHorizon.g*1.55,.12,1.15),uSkyHorizon,haze),1.);
        }`,
    });
    const mesh = new Mesh(geometry,mat);
    // The vertex shader reflects positions outside the source bounding sphere.
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  add(valley());
  add(woods(trees),true);
  add(skyline(town.geometry));
  water.onBeforeRender = (renderer, _, camera) => {
    const previous = renderer.getRenderTarget();
    const alpha = renderer.getClearAlpha();
    renderer.getClearColor(clear);
    const shadow = renderer.shadowMap.autoUpdate;
    try {
      renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(target);
      renderer.state.buffers.depth.setMask(true);
      renderer.setClearColor(0,0);
      if (!renderer.autoClear) renderer.clear();
      renderer.render(scene,camera);
    } finally {
      renderer.setRenderTarget(previous);
      renderer.setClearColor(clear,alpha);
      renderer.shadowMap.autoUpdate = shadow;
    }
  };
  water.geometry.addEventListener('dispose', () => {
    target.dispose();
    for (const child of scene.children) {
      child.material.dispose();
      child.geometry.dispose();
    }
  });
}

export const bohinjReflection = `
  vec2 uvMirror = .5 + .5 * mirrorClip.xy/mirrorClip.w;
  vec2 distortion = vec2(dot(sl,vec2(viewMatrix[0].x,viewMatrix[2].x)),dot(sl,v.xz));
  vec4 reflected = texture2D(lakeView, clamp(uvMirror+distortion*vec2(.23,.62),0.,1.));
  sky = sky*(1.-reflected.a) + reflected.rgb*.84 + uSkyHorizon*.09*reflected.a;
  body = mix(body,vec3(.019,.166,.153)*uSkyHorizon, .21);
  body *= .52+.48*smoothstep(3.,6.,abs(xz.x)+max(0.,abs(xz.y)-23.));
`;
