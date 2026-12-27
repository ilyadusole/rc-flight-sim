// Ribčev Laz, metres east and south from Janezov most. Generalised by hand
// from © OpenStreetMap contributors (ODbL), https://osm.org/copyright.
// Stations are [east, north bank z, south bank z], including the Jezernica.
export const banks = [
  [-4280,-715,-715],[-4210,-850,-600],[-4010,-898,-605],[-3930,-862,-475],
  [-3800,-901,-425],[-3730,-900,-205],[-3630,-926,-173],[-3400,-910,-284],
  [-3220,-948,-315],[-3090,-1030,-444],[-2850,-1040,-368],[-2700,-1080,-365],
  [-2400,-1022,-242],[-2150,-979,-181],[-1950,-987,-68],[-1660,-1054,-80],
  [-1490,-995,-150],[-1250,-1074,-110],[-935,-1075,-85],[-700,-1116,-36],
  [-538,-1097,-6],[-435,-1120,54],[-382,-1080,133],[-320,-970,164],
  [-279,-735,157],[-255,-585,140],[-226,-543,100],[-186,-488,40],
  [-140,-408,17],[-98,-310,14],[-70,-241,17],[-45,-212,25],
  [-24,-177,21],[-14,-119,19],[-8,-52,17],[-4,-21,17],
  [0,-18,17],[12,-15,18],[32,-12,18],[61,-9,17],[89,-10,11],
  [130,-33,-6],[180,-56,-32],[220,-63,-42],[253,-55,-26],[310,-14,11],
  [390,86,104],[475,173,194],[560,309,325],[604,365,365],
];

export function shoreQ(x, z) {
  let lo = 0, hi = banks.length - 1;
  while (hi - lo > 1) {
    const i = (lo + hi) >> 1;
    if (x < banks[i][0]) hi = i;
    else lo = i;
  }
  const [a, n, s] = banks[lo], [b, m, t] = banks[hi];
  const f = (x - a) / (b - a);
  return Math.max(0, 1 + Math.max(n + (m - n) * f - z, z - s - (t - s) * f) / 48);
}

// Generate the same binary search for water, snow and ground shading.
export function shoreShader(lo = 0, hi = banks.length - 1) {
  if (hi - lo > 1) {
    const i = (lo + hi) >> 1;
    return 'if(p.x < ' + banks[i][0] + '.0){' + shoreShader(lo,i) + '}else{' + shoreShader(i,hi) + '}';
  }
  const [a,n,s] = banks[lo], [b,m,t] = banks[hi];
  return `edge=mix(vec2(${n}.,${s}.),vec2(${m}.,${t}.),(p.x-(${a}.))/${b-a}.);`;
}

export const span = { centres: [-9,9], radius: 10, spring: -11, halfWidth: 4, halfLength: 24 };
// Stepped retaining wall along the churchyard bank.
// [west face, centre z, length]. The inner face meets the west verge.
export const quay = [[-7.5,-30,12],[-9.6,-46,20],[-11.4,-66,20],[-13,-85,18]];
export const chapel = [
  // [x, z, half width, half depth, top]
  [12,-49,3,3,29], [10,-60,6,9,13], [10,-72,4.5,4,9],
];
// Road runs along x=0. Keep the coping east of the verge, with a
// pedestrian gate beside the tower. Each entry is [x,z,width,depth].
export const roadHalf = 3;
export const wallX = roadHalf + 1.1;
export const yard = [
  [wallX,-66.25,.44,26.5], [wallX,-44.75,.44,8.5], [21,-60,.44,39],
  ...[-79.5,-40.5].map(z => [(wallX+21)/2,z,21-wallX,.44]),
];

// Varied gables along Triglavska cesta and the lanes behind the lakeside inns.
// Half-extents also drive the collision boxes and garden exclusions.
export const houses = [
  [33,45,7,5,6], [59,67,8,5,8], [84,82,6,5,5], [113,100,8,5,7],
  [139,117,7,5,5], [167,135,8,5,7], [194,168,6,5,5], [108,137,7,5,6],
  [59,151,7,5,5], [17,-93,7,5,6], [74,-209,7,5,6], [83,-234,7,5,5],
  [19,80,11,7,9], [46,93,9,6,7], [78,112,8,5,6], [113,59,6,5,5],
  [132,74,7,5,6], [160,85,6,4,5], [151,164,8,5,6], [32,144,7,5,5],
  [92,165,6,4,5], [24,174,7,5,6], [124,178,7,5,5], [45,-184,6,4,5],
];
export function villageShapes() {
  const box = (name,x,z,w,d,top,base=-12) => ({ name, type:'box', min:[x,base,z-d], max:[x+w,top,z+d] });
  const b = span;
  return [
    ...b.centres.map(z => ({ ...box('Janezov most',-4,z,8,9,0), bohinjArch:z })),
    ...[-1,1].flatMap(s => [box('the parapet',s*3.75-.25,0,.5,b.halfLength,1,0),
      box('the abutment',-4,s*21,8,3,0)]),
    ...quay.map(([x,z,d]) => box('the stone bank',x,z,-roadHalf-x,d/2,0)),
    ...chapel.map(([x,z,w,d,h]) => box('St John the Baptist',x-w,z,2*w,d,h)),
    ...yard.map(([x,z,w,d]) => box('the churchyard wall',x-w/2,z,w,d/2,1.33,0)),
    ...houses.map(([x,z,w,d,h]) => box('a village house',x-w,z,2*w,d,h+3.6,0)),
  ];
}

// Groves around the churchyard, river bends and village gardens. Gaps
// preserve the bridge approaches and the three grass launch corridors.
export const groves = [
  [29,-53,10],[38,-77,12],[27,-108,10],[15,-32,6],
  [-8,-103,5],[-18,-165,7],[-36,-202,11],[-71,-265,16],[-103,-361,22],
  [78,-57,12],[176,-80,9],[192,-80,8],[111,-31,9],
  [62,33,10],[95,28,11],[137,45,13],[171,59,15],[195,86,12],
  [20,54,6],[44,68,6],[24,109,10],[55,111,8],[93,145,6],[49,167,10],
  [130,151,8],[180,178,11],[205,127,8],[99,191,9],
  [-31,64,8],[-76,55,10],[-117,63,11],[-139,52,10],
  [-93,178,13],[-53,186,11],[-134,187,14],
];

export function gardenSpace(x,z) {
  if (Math.abs(x)<5 || (x>0 && z>0 && Math.abs(z-46-x*.627)<7)) return false;
  if (x>0 && (Math.abs(z-125)<5 || Math.abs(z-183)<5 || (z>120 && Math.abs(x-73)<5))) return false;
  if (x>0 && x<25 && z>-83 && z<-37) return false;
  return !houses.some(([u,v,w,d]) => Math.abs(x-u)<w+3 && Math.abs(z-v)<d+3);
}
