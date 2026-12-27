import { SCAN_GLSL, villageUniform } from './scans.js';
import { Float32BufferAttribute, ExtrudeGeometry, Matrix4, Mesh, MeshLambertMaterial, Shape } from 'three';
import { span, houses, quay } from '../sim/bohinj.js';
import { Solids } from './solids.js';
import { addCloudShadows } from './clouds.js';
import { addSnowCover } from './snow.js';

const slate = '#454344', plaster = '#fff5dc', trim = '#b56640', dark = '#362b27';
const stone = ['#9d9589','#b9ad98','#cfbfaa','#a69788','#c5bfb3'];

function bridge(s) {
  // Work in the vertical section, then rotate the span onto the north-south road.
  s.at.makeRotationY(-Math.PI/2);
  const { radius:r, spring:y } = span;
  for (const centre of span.centres) {
    const sec = new Shape();
    const a = Math.acos(.85);
    sec.moveTo(-9,-14);
    sec.lineTo(-8.5,-14);
    sec.absarc(0,y,r,Math.PI-a,a,true);
    sec.lineTo(8.5,-14);
    sec.lineTo(9,-14);
    sec.lineTo(9,0);
    sec.lineTo(-9,0);
    sec.closePath();
    s.add(new ExtrudeGeometry(sec,{depth:8,bevelEnabled:false}), new Matrix4().makeTranslation(centre,0,-4),'#978877');
    const step = (Math.PI-2*a)/33;
    for (let i=0; i<33; i++) {
      const angle = a + (i+.5)*step;
      s.box(centre+10.3*Math.cos(angle),y+10.3*Math.sin(angle),0,
        i===16?.86:.61,step*9.92,8.14,stone[i*3%5],[0,0,angle]);
    }
  }
  for (const sign of [-1,1]) {
    s.box(21*sign,-6,0,6,12,8,'#958879');
    s.box(0,.43,3.75*sign,48,.86,.5,'#a29484');
    for (let i=0;i<48;i++) s.box(i-23.5,.92,3.75*sign,.985,.17,.61,stone[i%5]);
    for (let i=0;i<26;i++) {
      const u = (i-12.5)*1.71;
      for (let j=0;j<2;j++) s.box(u,.24+.38*j,4*sign,1.68,.36,.032,stone[(i+j*3)%5]);
    }
  }
  s.box(0,.02,0,48,.05,7.02,'#777372');
  s.at.identity();
  // Stone retaining wall below the churchyard and the landing.
  for (const [x,z,d] of quay) {
    s.box(x,-3,z,2,5.5,d,'#998b76');
    s.box(x,-.32,z,2.15,.17,d,'#b7ae9e');
  }
}

function gable(s,x,z,w,d,h,rise,wall,roof) {
  s.box(x,(h-1)/2,z,w,h+1,d,wall);
  const lo = [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+a*w/2,h,z+b*d/2]);
  s.prism(lo,lo.map(([u,,v])=>[x+(u-x)*.001,h+rise,v]),wall);
  for (const sign of [-1,1]) {
    const a = Math.atan2(rise,w/2);
    s.box(x+sign*w/4,h+rise/2,z,Math.hypot(w/2,rise)+1,.29,d+1.15,roof,[0,0,-sign*a]);
    for (let k=-1;k<=1;k++) {
      const v = z+k*d*.29;
      s.box(x+sign*w*.5,h*.51,v,.16,h*.34,1.15,dark);
      s.box(x+sign*w*.51,h*.51,v,.18,h*.34,.07,wall);
    }
  }
  s.box(x,h+rise+.12,z,.29,.25,d+1.28,roof);
}

function church(s) {
  gable(s,10,-60,11,17,6.3,6.4,plaster,slate);
  gable(s,10,-72,8,8,5.2,3.9,'#eedec1',slate);
  s.box(10,3,-76,.16,3,.2,dark);
  s.box(10,3,-76,1.2,2.8,.16,dark);
  s.box(12,9.3,-49,5.8,19,5.8,plaster);
  for (const h of [7,12.5,18.7]) s.box(12,h,-49,6.05,.23,6.05,'#b88864');
  for (let i=0;i<4;i++) {
    s.at.makeRotationY(i*Math.PI/2).setPosition(12,0,-49);
    for (let j=0;j<37;j++) {
      const w=j%2?.54:.32;
      s.box(2.92-w/2,j*.5+.23,2.92,w,.39,.09,trim);
      s.box(-2.92+w/2,j*.5+.23,2.92,w,.39,.09,trim);
    }
    for (const x of [-.64,.64]) {
      s.box(x,15.75,2.93,1,2.35,.13,trim);
      s.box(x,15.75,3,.72,2.16,.12,dark);
      for (let j=0;j<7;j++) s.box(x,14.87+j*.29,3.08,.74,.08,.08,'#735343');
    }
    s.box(0,10,2.92,.46,.92,.1,dark);
  }
  s.at.identity();
  const stack = [[18.75,5.25],[19.4,3.85],[20.7,2.25],[21.1,1.48],[21.8,2.08],
    [22.6,2.16],[23.35,1.86],[24,1.11],[24.4,.82],[24.55,1.24],[25.7,1.1],
    [26.1,1.46],[26.6,.69],[27.9,.06]];
  for (let i=1;i<stack.length;i++) {
    const [a,r]=stack[i-1], [b,t]=stack[i];
    s.bar([12,a,-49],[12,b,-49],r,i===10?dark:slate,i<=3?4:12,t);
  }
  s.bar([12,27.8,-49],[12,29.6,-49],.064,'#967539');
  s.box(12,29,-49,.1,.1,1.13,'#967539');
  s.ball(12,27.93,-49,.26,'#e7b64c');
  for (const sign of [-1,1]) {
    s.box(10+sign*11,.45,-60,.55,1.5,39,'#e3ddc3');
    s.box(10+sign*11,1.24,-60,.7,.18,39,slate);
    s.box(10,.45,-60+sign*19.5,22,1.5,.55,'#e3ddc3');
  }
}

// Tag each solid with a scan layer, tile size in metres and relief ratio.
// The bridge, church and houses still draw in one batch.
class VillageSolids extends Solids {
  surface = [];
  masonry = true;
  add(geometry, placement, colour) {
    super.add(geometry, placement, colour);
    const fabric = colour === '#817e78' || colour === '#777372' ? [3,2,.004]
      : this.masonry ? [0,3.3,.012]
      : [slate,'#854431','#6e5142'].includes(colour) ? [1,3.6,.014]
      : [2,2.6,.003];
    while (this.surface.length < this.pos.length) this.surface.push(...fabric);
    return this;
  }
  geometry() {
    return super.geometry().setAttribute('surface', new Float32BufferAttribute(this.surface,3));
  }
}

function material() {
  const m = new MeshLambertMaterial({vertexColors:true});
  m.onBeforeCompile = shader => {
    shader.uniforms.scans = villageUniform();
    const vars = 'varying vec3 fabric, localPoint, faceNormal;\n';
    shader.vertexShader = vars + 'attribute vec3 surface;\n' + shader.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfabric=surface; localPoint=position; faceNormal=normal;');
    shader.fragmentShader = vars + shader.fragmentShader
      .replace('#include <common>', '#include <common>\n'+SCAN_GLSL)
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        vec3 side = abs(faceNormal.y)>.999 ? vec3(1.,0.,0.) : normalize(vec3(faceNormal.z,0.,-faceNormal.x));
        vec3 rise = cross(faceNormal,side);
        vec2 tile = vec2(dot(localPoint,side),dot(localPoint,rise))/fabric.y;
        vec2 relief;
        vec4 sampleColour = scanAt(tile,fabric.x,dFdx(tile),dFdy(tile),relief);
        diffuseColor.rgb *= mix(vec3(1.),sampleColour.rgb,fabric.x==2. ? .58 : .91);
        diffuseColor.rgb *= .57+.43*smoothstep(-5.,-1.,localPoint.y);
      `)
      .replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        normal = scanTilt(normal,mat3(viewMatrix)*side,mat3(viewMatrix)*rise,relief,fabric.z);
      `);
  };
  m.customProgramCacheKey = () => 'bohinj-masonry';
  return addSnowCover(addCloudShadows(m));
}

export function village() {
  const s = new VillageSolids();
  bridge(s);
  s.masonry = false;
  church(s);
  houses.forEach(([x,z],i)=>{
    s.at.makeRotationY(Math.PI/2).setPosition(x,0,z);
    gable(s,0,0,9,14,6,3.6,['#f2dec1','#d7c7ac','#fffbe1'][i%3],['#854431',slate,'#6e5142'][i%3]);
    s.box(2,8,3,.86,3,.9,plaster);
    s.box(4.8,3.6,0,1.6,.25,12,dark);
    for (let j=-10;j<=10;j++) s.box(5.52,4.1,j*.56,.12,1,.49,'#704d35');
  });
  s.at.identity();
  s.box(0,.02,-135,6,.04,222,'#817e78');
  s.box(0,.02,47,6,.04,46,'#817e78');
  s.box(77,.02,94,185,.04,7,'#817e78',[0,-.56,0]);
  const mesh = new Mesh(s.geometry(),material());
  mesh.receiveShadow = mesh.castShadow = true;
  return mesh;
}

// Approximate the reflected elevation of the village along the east bank.
// Uses the perturbed reflection ray so wind and floats break up the image.
export const bohinjReflection = `
  float dx = abs(r.x)<.001 ? .001 : r.x;
  float along = (-sign(dx)*4.-xz.x)/dx;
  vec2 hit = vWaterWorld.zy + r.zy*along;
  float b = abs(hit.x);
  if (along>0. && b<24. && hit.y<1. && length(vec2(b-9.,hit.y+11.))>10.)
    sky = vec3(.23,.205,.17);
  float churchRay = (9.-xz.x)/dx;
  vec2 wall = vWaterWorld.zy + r.zy*churchRay;
  float tower = abs(wall.x+49.);
  if (churchRay>0. && xz.x<0. && wall.x < -24. && wall.x > -96. && wall.y <= 0.)
    sky=vec3(.17,.157,.125);
  if (churchRay>0. && wall.y>0. && xz.x<0.) {
    if (abs(wall.x+61.)<12. && wall.y<11.) sky=wall.y<5. ? vec3(.51,.44,.34) : vec3(.12,.11,.1);
    if (tower<3. && wall.y<19.) sky=vec3(.73,.69,.6);
    if (tower<1.9 && wall.y>14. && wall.y<17.) sky=vec3(.14,.1,.08);
    if (tower<3.6-.34*(wall.y-19.) && wall.y>19.) sky=vec3(.082,.078,.065);
  }
  body *= .52+.48*smoothstep(3.,6.,abs(xz.x)+max(0.,abs(xz.y)-23.));
`;
