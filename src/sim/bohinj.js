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
export const quay = [[-4,-30,12],[-6,-46,20],[-8,-66,20],[-9.5,-85,18]];
export const chapel = [
  // [x, z, half width, half depth, top]
  [12,-49,3,3,29], [10,-60,6,9,13], [10,-72,4.5,4,9],
];
export const houses = [[33,45],[64,72],[85,90],[132,124],[169,139],[192,169],[104,143],[60,157],[15,-90],[74,-209],[83,-234]];
export function villageShapes() {
  const box = (name,x,z,w,d,top,base=-12) => ({ name, type:'box', min:[x,base,z-d], max:[x+w,top,z+d] });
  const b = span;
  return [
    ...b.centres.map(z => ({ ...box('Janezov most',-4,z,8,9,0), bohinjArch:z })),
    ...[-1,1].flatMap(s => [box('the parapet',s*3.75-.25,0,.5,b.halfLength,1,0),
      box('the abutment',-4,s*21,8,3,0)]),
    ...quay.map(([x,z,d]) => box('the stone bank',x-1,z,2,d/2,-.25)),
    ...chapel.map(([x,z,w,d,h]) => box('St John the Baptist',x-w,z,2*w,d,h)),
    ...houses.map(([x,z]) => box('a village house',x-7,z,14,5,10)),
  ];
}
