"""The gravel tracks and paths of a mountain site without a river or railway
(tools/bake_reiteralm.py), from OpenStreetMap, added to its baked file:

  python3 tools/bake_tracks.py reiteralm --osm /tmp/reiteralm-data/osm.xml

  roads  as tools/bake_routes.py has them, drawn by src/world/roads.js

What is drawn is painted out of the aerial photo, where it was a pale blur
(1.25 m a pixel), and trees standing on it are dropped. Run it on a freshly
baked file: it won't paint the photo twice.
"""
import argparse
import base64
import io
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from pyproj import Transformer
from scipy import ndimage

from bake_routes import HERE, classify, join, smooth, ways

ap = argparse.ArgumentParser()
ap.add_argument('site')
ap.add_argument('--osm', required=True)
ap.add_argument('--clear', type=float, nargs=5, default=[5, 95, 14, -82, 0],
                help='the strip, kept free: along from, to, half width, its angle')
a = ap.parse_args()
path = os.path.join(HERE, '..', 'src', 'locations', f'{a.site}.json')
d = json.load(open(path))
if 'roads' in d:
    sys.exit('its tracks are already baked: bake the site afresh first')
o = d['origin']
tr = Transformer.from_crs(4326, f'+proj=aeqd +lat_0={o["lat"]} +lon_0={o["lon"]} +ellps=GRS80 +units=m +no_defs', always_xy=True)
HALF = d['size'] / 2 - 40


def to_local(lon, lat):
    x, y = tr.transform(lon, lat)
    return (x, -y)


def inside(p):
    """The parts of a line on the map."""
    out, run = [], []
    for q in p:
        if max(abs(q[0]), abs(q[1])) < HALF:
            run.append(q)
        else:
            out.append(run)
            run = []
    return [r for r in out + [run] if len(r) > 1]


# Where the photo knows better than the map: a track the map has running
# roughly up the middle of a meadow (left out inside this box), and where it
# really goes, traced from the photo.
TRACED = {'reiteralm': dict(
    box=(-85, -262, 10, 38),
    tracks=[('gravel', 3.4, [(-34, -253), (-47, -234), (-60, -217), (-97, -195), (-113, -184), (-120, -169), (-120, -127), (-115, -107),
                             (-120, -85), (-124, -67), (-142, -39), (-195, -34), (-247, -20), (-270, -14), (-276, -6), (-268, 4), (-232, 4),
                             (-187, 5), (-190, 24)])])}
fix = TRACED.get(a.site, dict(box=None, tracks=[]))

groups = {}
for t, p in ways(a.osm, to_local):
    c = classify(t)
    if not c or t.get('tunnel') == 'yes' or t.get('highway') == 'steps':
        continue
    kind, w, marks, rank = c
    # Up here an unmarked service road is a gravel track to a hut or a lift,
    # and a track nobody graded is one too.
    high = min(math.hypot(*q) for q in p) < 900
    if kind == 'worn' and high and t.get('surface') not in ('asphalt', 'paved', 'concrete'):
        kind, w, rank = 'gravel', 3.2, 3
    if kind == 'gravel':
        w = max(w, 3.2)
        if fix['box']:
            x0, z0, x1, z1 = fix['box']
            hit = [i for i, (x, z) in enumerate(p) if x0 < x < x1 and z0 < z < z1]
            if len(hit) > 3:
                p = p[hit[-1] + 1:]  # (it starts at the station)
                print('traced instead:', [tuple(round(v) for v in q) for q in p[:4]])
    groups.setdefault((kind, w, marks, rank), []).append(p)
for kind, w, p in fix['tracks']:
    groups.setdefault((kind, w, 0, 3), []).append(p)
ang = math.radians(a.clear[3])
roads = []
for (kind, w, marks, rank), ls in sorted(groups.items(), key=lambda g: (g[0][3], g[0][1])):
    for p in join(ls):
        for part in inside(smooth(p, 4)):
            q = np.asarray(part)
            along, across = q[:, 0] * math.cos(ang) + q[:, 1] * math.sin(ang), -q[:, 0] * math.sin(ang) + q[:, 1] * math.cos(ang)
            if ((along > a.clear[0]) & (along < a.clear[1]) & (abs(across) < a.clear[2])).any():
                print('left out, over the strip:', kind, w, q[0].round(), q[-1].round())
                continue
            roads.append({'kind': kind, 'w': w, 'marks': marks, 'pts': [round(float(v), 1) for v in q.ravel()]})
length = lambda r: sum(math.dist(r['pts'][i - 2:i], r['pts'][i:i + 2]) for i in range(2, len(r['pts']), 2))
for kind in sorted({r['kind'] for r in roads}):
    print(kind, sum(r['kind'] == kind for r in roads), f'{sum(length(r) for r in roads if r["kind"] == kind) / 1000:.1f} km')

n, k = d['size'], 2
im = Image.open(io.BytesIO(base64.b64decode(d['ground']['jpg']))).convert('RGB')
px = im.size[0]
road = Image.new('L', (n * k, n * k))
paint = Image.new('L', (n * k, n * k))
dr, dp = ImageDraw.Draw(road), ImageDraw.Draw(paint)
for r in roads:
    line = [((x + n / 2) * k, (z + n / 2) * k) for x, z in zip(r['pts'][::2], r['pts'][1::2])]
    dr.line(line, fill=1, width=round((r['w'] + 0.6) * k), joint='curve')
    if r['kind'] != 'path':
        dp.line(line, fill=1, width=round((r['w'] + 9) * k), joint='curve')
road = np.asarray(road, bool)
t = np.array(d['trees']).reshape(-1, 4)
keep = [not road[int((z + n / 2) * k), int((x + n / 2) * k)] for x, z, *_ in t]
d['trees'] = [v for q, ok in zip(t.tolist(), keep) if ok for v in q]
d['treeKinds'] = ''.join(c for c, ok in zip(d['treeKinds'], keep) if ok)
print(f'{len(keep) - sum(keep)} trees on them dropped')

# Painted out: the pale pixels on and near the middle of a track (the map
# runs a few metres off the photo in places), filled from the ground beside.
rgb = np.asarray(im).astype(np.float32)
near = np.asarray(Image.fromarray(np.asarray(paint) * 255).resize((px, px), Image.BOX)) > 40
lum = rgb.mean(2)
pale = ndimage.binary_dilation((lum > 92) & (rgb[..., 1] - np.maximum(rgb[..., 0], rgb[..., 2]) < 9), iterations=1)
core = np.asarray(Image.fromarray(road.astype(np.uint8) * 255).resize((px, px), Image.BOX)) > 60
m = ndimage.binary_dilation(near & (pale | core), iterations=1)
idx = ndimage.distance_transform_edt(m, return_distances=False, return_indices=True)
fill = rgb[tuple(idx)]
soft = np.stack([ndimage.gaussian_filter(fill[..., c], 2.5) for c in range(3)], 2)
out = np.where(m[..., None], soft + np.random.default_rng(1).normal(0, 4, (px, px, 1)), rgb)
buf = io.BytesIO()
res = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
res.save(buf, 'JPEG', quality=82, optimize=True)
d['ground']['jpg'] = base64.b64encode(buf.getvalue()).decode()
d['roads'] = roads
with open(path, 'w') as f:
    f.write(json.dumps(d, separators=(',', ':'), ensure_ascii=False) + '\n')
print(f'{os.path.getsize(path) / 1e6:.1f} MB')
