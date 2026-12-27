import { SCAN_GLSL, villageUniform } from './scans.js';
import { Float32BufferAttribute, ExtrudeGeometry, Matrix4, Mesh, MeshLambertMaterial, Shape } from 'three';
import { span, houses, quay, yard, wallX, roadHalf } from '../sim/bohinj.js';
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
    const width = -roadHalf-x;
    s.box(x+width/2,-3,z,width,5.82,d,'#998b76');
    s.box(x+width/2,-.04,z,width,.15,d,'#b7ae9e');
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
  for (const [x,z,w,d] of yard) {
    s.box(x,.59,z,w,1.18,d,'#e3ddc3');
    s.box(x,1.25,z,w+.12,.16,d+.12,slate);
  }
  for (const z of [-53,-48.5]) {
    s.box(wallX,.95,z,.6,1.9,.58,plaster);
    s.box(wallX,1.95,z,.78,.16,.78,slate);
  }
  s.box(6,.025,-50.75,6,.05,3.8,'#c1b39d');
  s.box(3.38,.04,-60,.76,.08,43,'#b8ae99');
}

function chalet(s,[x,z,w,d,h],i) {
  const timber = ['#583626','#774d32','#554135'][i%3];
  const stucco = ['#f8e9d4','#ead6b1','#f6eee3','#c99c76','#fff7df'][i%5];
  const roof = [slate,'#854431','#6e5142',slate][i%4];
  const turn = i%3 === 2;
  const half = turn ? w : d, length = turn ? d : w;
  s.at.makeRotationY(turn ? 0 : Math.PI/2).setPosition(x,0,z);
  gable(s,0,0,2*half,2*length,h,3.6,stucco,roof);
  s.box(1.8,h+2.45,2,.84,3,.9,plaster);
  s.box(1.8,h+4,2,1,.2,1.1,slate);
  // Projecting timber balconies, shuttered end windows and attic vents.
  for (const side of [-1,1]) {
    const end = side*(length+.08);
    s.box(0,1.25,end,1.55,2.5,.17,timber);
    s.box(0,h+.83,end,1.22,1.32,.17,dark);
    for (const a of [-1,1]) {
      const u = a*half*.57;
      s.box(u,1.72,end,1.45,1.58,.17,'#384245');
      s.box(u,h-1.36,end,1.45,2.23,.17,dark);
      for (const k of [-1,1]) s.box(u+k*.96,1.72,end,.4,1.69,.21,timber);
    }
    s.box(0,h-2.42,end+side*.56,half*1.8,.21,1.48,timber);
    s.box(0,h-1.89,end+side*1.22,half*1.8,.88,.16,timber);
    s.box(0,h-1.4,end+side*1.22,half*1.83,.12,.23,'#996e46');
    if (i%3!==1) s.box(0,h-1.77,end+side*1.4,half*.93,.26,.28,i%2?'#b23c40':'#bf572f');
  }
  // Hotel galleries run along the long faces overlooking the lake.
  if (h >= 7) for (const a of [-1,1]) {
    for (let floor=h-2.8; floor>2; floor-=2.8) {
      s.box(a*(half+.65),floor,0,1.55,.22,length*2,timber);
      s.box(a*(half+1.36),floor+.55,0,.14,.89,length*2,timber);
      for (let k=-2;k<=2;k++) {
        const v = k*length*.38;
        s.box(a*(half+.06),floor+1.09,v,.18,1.96,1.42,'#293535');
        s.box(a*(half+1.45),floor+.95,v,.31,.26,1.6,k%2?'#a43632':'#ab493b');
      }
    }
  }
  s.box(0,.012,0,2*half+2,.024,2*length+3,'#ae9d83');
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
  houses.forEach((home,i) => chalet(s,home,i));
  s.at.identity();
  s.box(0,.02,-135,2*roadHalf,.04,222,'#817e78');
  s.box(0,.02,110,6,.04,172,'#817e78');
  // Narrow lanes linking the two rows behind the waterfront.
  s.box(49,.015,125,98,.03,4,'#817e78');
  s.box(72,.015,183,144,.03,4,'#817e78');
  s.box(73,.015,154,4,.03,58,'#817e78');
  s.box(142,.015,166,4,.03,34,'#817e78');
  s.box(77,.02,94,185,.04,7,'#817e78',[0,-.56,0]);
  // Pavement, footpaths and a few links between the village lanes.
  s.box(4.08,.05,114,2,.1,161,'#bab1a3');
  s.box(33,.014,98,2,.028,54,'#bbaa92');
  s.box(97,.014,70,2,.028,66,'#bbaa92');
  s.box(131,.014,87,3,.028,76,'#bbaa92',[0,-.56,0]);
  s.box(77,.014,94,185,.028,10,'#afa89b',[0,-.56,0]);
  const mesh = new Mesh(s.geometry(),material());
  mesh.receiveShadow = mesh.castShadow = true;
  return mesh;
}
