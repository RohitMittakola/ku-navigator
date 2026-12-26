import { receiveFootShadows } from './shadows.js';
import { streetlife } from './streetlife.js';
import { leafFan, branchCloud, meadow } from './greenery.js';
import { engineeringRoads, waterway, landscape } from './landscape.js';
import { asphalt, court, canopy, finish, glazing, makeNoise, roadsidePlanting } from './surfaces.js';
import * as T from 'three';
import { places } from './places.js';
import plan from './plan.json';
import { landmark } from './landmarks.js';

function makeRockGeo() {
  const base = new T.DodecahedronGeometry(0.5, 1);
  const pos = base.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const h = Math.sin(x * 14.3 + y * 23.7 + z * 19.1) * 0.5 + Math.cos(x * 9.1 - y * 17.5 + z * 27.3) * 0.5;
    const s = 1 + h * 0.14;
    pos.setXYZ(i, x * s, y * (0.94 + h * 0.1), z * s);
  }
  const faceted = base;
  faceted.computeVertexNormals();
  return faceted;
}

const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
export function makeCampus(scene, collision) {
  let owner = null;
  const objects = [];
  const selectable = [];
  const outlines = [];
  function addObject(mesh, place) {
    scene.add(mesh);
    if (place) {
      mesh.userData.place = place;
      selectable.push(mesh);
    }
    objects.push({ mesh, place });
  }
  let seed = 584;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const choose = (list) => list[Math.floor(rand() * list.length)];
  const material = new T.MeshStandardMaterial({ roughness: 0.87, metalness: 0.03 });
  const archProfile = new T.Shape();
  archProfile.absellipse(0, 0, 0.5, 1, 0, Math.PI, false, 0);
  archProfile.closePath();
  const shapes = {
    leaves: branchCloud(),
    pinnae: leafFan(),
    smooth: new T.SphereGeometry(0.5, 16, 12),
    rock: makeRockGeo(),
    arch: new T.ExtrudeGeometry(archProfile, { depth: 1, bevelEnabled: false }),
    box: new T.BoxGeometry(),
    round: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    tree: new T.IcosahedronGeometry(0.5, 0),
    crown: new T.DodecahedronGeometry(0.5, 0),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 8),
  };
  const planting = roadsidePlanting();
  shapes.trunk = planting.trunk;
  shapes.sedge = planting.sedge;
  const glazingColors = new Set([
    '#324e5c',
    '#24303b',
    '#435466',
    '#54616d',
    '#247598',
    '#35465a',
    '#4878ac',
  ]);
  const bronzeColors = new Set(['#f4bd42', '#ae6b21', '#ffde73']);
  shapes.bronze = shapes.smooth;
  shapes.glass = shapes.step = shapes.box;
  shapes.stage = new T.CylinderGeometry(0.5, 0.5, 1, 40, 1, false, -pi / 2, pi);
  shapes.glow = shapes.box;
  shapes.lantern = shapes.round;
  shapes.pool = new T.PlaneGeometry();
  const batches = new Map(),
    obj = new T.Object3D(),
    temp = new T.Matrix4(),
    col = new T.Color();
  let ox = 0,
    oz = 0,
    yaw = 0;
  function frame(x = 0, z = 0, a = 0) {
    ox = x;
    oz = z;
    yaw = a;
  }
  let groundOffset = 0;
  function put(shape, x, y, z, w, h, d, color, angle = 0, rz = 0, rx = 0) {
    const X = ox + x * cos(yaw) + z * sin(yaw),
      Z = oz + z * cos(yaw) - x * sin(yaw);
    obj.position.set(X, y + groundOffset, Z);
    obj.rotation.set(rx, yaw + angle, rz, 'YXZ');
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    if (y - h / 2 < 1.75 && y + h / 2 > 0.83 && (shape === 'box' || shape === 'round'))
      collision.box(X, Z, w, d, yaw + angle);
    if (shape === 'trim') shape = 'box';
    else if (shape === 'box' && glazingColors.has(color)) shape = 'glass';
    // Keep the original trunk footprints for both walking and route tests.
    else if (shape === 'round' && color === '#77523a') shape = 'trunk';
    else if (shape === 'smooth' && bronzeColors.has(color)) shape = 'bronze';
    const group = owner?.id === 'library' && z > owner.d / 2 + 14 ? null : owner;
    const key = (group?.id || '') + ':' + shape + ':' + Math.floor(X / 250) + ':' + Math.floor(Z / 250);
    if (!batches.has(key)) batches.set(key, { shape, owner: group, ms: [], colors: [] });
    const b = batches.get(key);
    obj.matrix.toArray(b.ms, b.ms.length);
    col.set(color).toArray(b.colors, b.colors.length);
  }
  const box = (...v) => put('box', ...v),
    cyl = (...v) => put('round', ...v);
  // Text is a real plane attached to each façade.
  function sign(text, y, z, w, h, bg = '#214664', ink = '#fffdf0', x = 0, angle = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = Math.max(64, Math.round((1024 * h) / w));
    const ctx = canvas.getContext('2d');
    if (typeof text === 'function') {
      text(ctx, 1024, canvas.height);
    } else {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1024, canvas.height);
      ctx.fillStyle = ink;
      ctx.font = 'bold ' + Math.round(canvas.height * 0.67) + 'px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 512, canvas.height * 0.53, 967);
    }
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshStandardMaterial({
        map,
        roughness: 0.54,
        metalness: 0.04,
        polygonOffset: true,
        polygonOffsetFactor: -0.5,
        polygonOffsetUnits: -1,
      }),
    );
    m.receiveShadow = true;
    m.position.set(ox + x * cos(yaw) + z * sin(yaw), y, oz + z * cos(yaw) - x * sin(yaw));
    m.rotation.y = yaw + angle;
    addObject(m, owner);
  }
  // A metre-based ground texture keeps the curved road network in a single draw.
  const ground = document.createElement('canvas'),
    span = 2600;
  ground.width = ground.height = 4096;
  const c = ground.getContext('2d', { alpha: false, willReadFrequently: true });
  c.scale(ground.width / span, ground.height / span);
  c.translate(span / 2, span / 2 + 160);
  c.fillStyle = '#c8bf9f';
  c.fillRect(-1400, -1600, 2800, 3000);
  function path(p) {
    c.beginPath();
    p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  }
  function fill(p, color) {
    path(p);
    c.fillStyle = color;
    c.fill();
  }
  function line(p, color, w) {
    path(p);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function disc(x, z, w, d, color) {
    c.beginPath();
    c.ellipse(x, z, w, d, 0, 0, pi * 2);
    c.fillStyle = color;
    c.fill();
  }
  c.lineCap = 'round';
  c.lineJoin = 'round';
  fill(plan.boundary, '#7e8f53');
  disc(821, -125, 103, 102, '#b4aa75');
  disc(821, -125, 84, 90, '#919c5c');
  fill(
    [
      [803, -980],
      [825, -1093],
      [1012, -1102],
      [1033, -961],
      [1013, -735],
      [885, -718],
      [825, -841],
    ],
    '#a6a66d',
  );
  line(plan.boundary, '#e7ddaa', 4);
  c.save();
  path(plan.boundary);
  c.clip();
  for (let i = 0; i < 6200; i++)
    disc(
      rand() * 2200 - 1100,
      rand() * 1600 - 950,
      rand() * 31 + 4,
      rand() * 24 + 4,
      choose(['#eed88c18', '#60824310', '#76934c10', '#fcdf9412']),
    );
  c.restore();

  const occupied = [];
  function reserve(x, z, w, d, a = 0) {
    const C = cos(a),
      S = sin(a);
    occupied.push(
      (u, v, r) =>
        Math.abs((u - x) * C - (v - z) * S) < w / 2 + r && Math.abs((v - z) * C + (u - x) * S) < d / 2 + r,
    );
  }
  function clear(x, z, r = 1) {
    return !occupied.some((f) => f(x, z, r));
  }
  // The open field east of Women's Engineering, visible beside the approach.
  disc(-124, 391, 73, 66, '#be925f');
  disc(-124, 391, 69, 62, '#c7a06e');
  reserve(-124, 391, 138, 124);
  const roads = plan.roads.map(([type, p]) => ({
    p,
    w: { trunk: 9, secondary: 10, tertiary: 8, residential: 7.5, track: 3, path: 2 }[type] || 5.5,
    type,
  }));
  // Access drives at the east hostel, plus the link north of the auditorium garden.
  roads.push({
    type: 'service',
    w: 5,
    p: [
      [772.9, -199.3],
      [801, -191],
      [837, -180],
      [874, -170],
      [889, -157],
      [862, -68],
      [850, -61],
      [744.8, -99.7],
    ],
  });
  engineeringRoads(roads);
  const canalPath = waterway(roads);
  for (let i = 1; i < canalPath.length; i++) {
    const [x, z] = canalPath[i - 1],
      [u, v] = canalPath[i];
    reserve((x + u) / 2, (z + v) / 2, 32, Math.hypot(x - u, z - v) + 2, Math.atan2(u - x, v - z));
  }
  // Keep parked vehicles and light poles off through lanes, including at junctions.
  const lanes = [];
  for (const { p, w } of roads)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i];
      const length = Math.hypot(x - u, z - v);
      if (!length) continue;
      reserve((x + u) / 2, (z + v) / 2, w + 3, length, Math.atan2(x - u, z - v));
      lanes.push((a, b, margin) => {
        const t = T.MathUtils.clamp(((a - x) * (u - x) + (b - z) * (v - z)) / (length * length), 0, 1);
        return (a - x - t * (u - x)) ** 2 + (b - z - t * (v - z)) ** 2 < (w / 2 + margin) ** 2;
      });
    }
  // Illustrated paths tie the front courtyards to nearby roads. They are
  // deliberately kept separate from OSM data and have no routing role.
  const paths = [
    [
      [-91, -355],
      [-98, -324],
      [-105, -292],
    ],
    [
      [-142, -361],
      [-97, -354],
    ],
    [
      [-18, -297],
      [-23, -269],
    ],
    [
      [-76, -214],
      [-76, -189],
      [-43, -189],
    ],
    [
      [9, -167],
      [4, -150],
      [-30, -158],
      [-43, -125],
      [-52, -84],
    ],
    [
      [173, -173],
      [182, -209],
    ],
    [
      [169, -173],
      [153, -178],
      [163, -213],
    ],
    [
      [296, -134],
      [323, -138],
      [335, -165],
    ],
    [
      [177, -114],
      [198, -112],
      [204, -108],
    ],
    [
      [183.7, -85.2],
      [196.8, -82],
    ],
    [
      [-335, 204],
      [-305, 204],
    ],
    [
      [-335, 218],
      [-335, 232],
    ],
    [
      [209, 270],
      [193, 252],
      [181, 245],
    ],
    [
      [112, -55],
      [126, -51],
    ],
    [
      [-111, -121],
      [-115, -101],
    ],
    [
      [145, -236],
      [141, -221],
    ],
    [
      [234, -225],
      [214, -200],
    ],
    [
      [362, -198],
      [356, -161],
    ],
    [
      [439, -213],
      [429, -140],
    ],
    [
      [593, -114],
      [585, -95],
    ],
    [
      [-311, -462],
      [-282, -418],
    ],
    [
      [-301, -333],
      [-301, -307],
    ],
    [
      [-383, -338],
      [-351, -321],
      [-340, -303],
    ],
    [
      [-610, -171],
      [-597, -165],
    ],
    [
      [-630, -42],
      [-620, -53],
    ],
    [
      [-364, 280],
      [-338, 282],
      [-305, 282],
    ],
    [
      [-360, 239],
      [-331, 232],
      [-305, 232],
    ],
    [
      [-250, 496],
      [-236, 520],
      [-220, 556],
    ],
    [
      [445, 360],
      [441, 379],
    ],
    [
      [487, -312],
      [520, -308],
      [551, -298],
      [554, -223],
    ],
  ];
  for (const pts of paths) {
    line(pts, '#d7b993', 4.5);
    line(pts, '#edd5af', 3.3);
    for (let i = 1; i < pts.length; i++) {
      const [x, z] = pts[i - 1],
        [u, v] = pts[i];
      reserve((x + u) / 2, (z + v) / 2, 4, Math.hypot(x - u, z - v), Math.atan2(x - u, z - v));
    }
  }
  for (const { p, w } of roads) line(p, '#c1a17e', w + 4);
  for (const { p, w } of roads) line(p, w > 3 ? '#898b82' : '#cba77d', w);

  function shadow(x, z, r) {
    const g = c.createRadialGradient(x, z, 0, x, z, r);
    g.addColorStop(0, '#25331888');
    g.addColorStop(1, '#26351500');
    disc(x, z, r, r, g);
  }
  let terrain = () => 0;
  function tree(x, z, s = 1, floral = false, verge = false) {
    // Leave the photo view from the auditorium road clear of random planting.
    if (!ox && !oz && x < -273 && x > -311 && Math.abs(z - 413 - (x + 241) * 0.167) < 7) {
      // Preserve the rest of the seeded forest.
      for (let j = 0; j < 4; j++) rand();
      return;
    }
    groundOffset = terrain(x, z);
    const h = s * (5.8 + rand() * 4.5),
      w = s * (5 + rand() * 4);
    shadow(x, z, w * 0.8);
    cyl(x, h * 0.31, z, 0.5 * s, h * 0.62, 0.5 * s, '#77523a');
    const colors = floral
      ? choose([
          ['#b84228', '#d65630', '#e87240'],
          ['#b8687e', '#cc7c90', '#dc96a8'],
        ])
      : choose([
          ['#2b5438', '#34663c', '#4e8040'],
          ['#3a6632', '#558038', '#709442'],
          ['#42602c', '#587233', '#6f8a3d'],
          ['#2a5036', '#3d6840', '#507a42'],
          ['#476c34', '#63843a', '#7e9943'],
        ]);
    const turn = rand() * 6;
    if (verge) {
      put(
        'sedge',
        x,
        0.014,
        z,
        s,
        s * (0.9 + 0.2 * sin(turn)),
        s,
        turn < 2 ? '#afad5e' : turn < 4 ? '#819648' : '#93a854',
        turn,
      );
    }
    if (h > 7.25) {
      cyl(x, 0.55, z, 0.51 * s, 1.1, 0.51 * s, '#e0d2b9');
      cyl(x, 0.89, z, 0.52 * s, 0.24, 0.52 * s, '#aa5742');
    }
    for (let j = 0; j < 3; j++) {
      const a = turn + 2.094 * j;
      cyl(
        x + sin(a) * w * 0.106,
        h * 0.479,
        z + cos(a) * w * 0.106,
        0.21 * s,
        h * 0.36,
        0.23 * s,
        '#624631',
        a,
        0,
        0.61,
      );
      const u = x + sin(a) * w * 0.208,
        v = z + cos(a) * w * 0.208;
      put('leaves', u, h * (0.68 + 0.045 * j), v, w * 1.07, h * 0.86, 1, colors[j], a, 0, 0.25);
      put('leaves', u, h * (0.72 + 0.036 * j), v, w * 1.05, h * 0.88, 1, colors[j], a + 1.5, 0, -0.68);
    }
    put('leaves', x, h * 0.8, z, w * 1.12, w * 0.97, 1, colors[1], turn, 0, -1.01);
    groundOffset = 0;
  }
  function palm(x, z, s = 1) {
    const h = s * (7.5 + rand() * 2.4);
    cyl(x, h / 2, z, 0.37 * s, h, 0.37 * s, '#8d8374');
    for (let i = 0; i < 24; i++) cyl(x, (h * (i + 0.5)) / 24, z, 0.402 * s, 0.044, 0.402 * s, '#756c5e');
    put('smooth', x, h, z, 0.95 * s, 1.36 * s, 0.95 * s, '#6d6245');
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        reach = s * (3.3 + rand() * 0.8),
        rise = (i % 3) * 0.52 + 0.84;
      const point = (u) => h + s * (rise * 1.9 * u - 3.07 * u * u);
      const color = ['#375722', '#4d732c', '#638934'][i % 3];
      for (let j = 0; j < 6; j++) {
        const u = (j + 0.5) / 6,
          dy = point((j + 1) / 6) - point(j / 6),
          len = Math.hypot(reach / 6, dy);
        const X = x + sin(a) * reach * u,
          Z = z + cos(a) * reach * u;
        const tilt = -Math.atan2(dy, reach / 6),
          width = 0.97 * s * Math.sin(u * 2.98);
        box(X, point(u), Z, 0.087 * s, 0.065 * s, len * 1.14, '#76723e', a, 0, tilt);
        put('pinnae', X, point(u), Z, width * 1.23, width, len, color, a, 0.13 * sin(i * 4.12), tilt);
      }
    }
  }
  function shrub(x, z, w, d, color = '#558440') {
    box(x, 0.58, z, w, 1.08, d, color);
    const n = Math.ceil(Math.max(w, d) / 0.63);
    for (let j = 0; j < n; j++) {
      const u = (j + 0.5) / n - 0.5;
      put(
        'leaves',
        x + (w > d ? u * w : 0),
        1.03,
        z + (w > d ? 0 : u * d),
        2,
        1.65,
        1,
        j % 2 ? '#659139' : '#57832d',
        j * 2.4,
        0,
        -0.72,
      );
    }
  }
  function car(x, z, a) {
    // Keep the sightline open from the new KUCET approach.
    if (!ox && !oz && Math.hypot(x - 960, z + 931) < 12) {
      rand();
      return;
    }

    const paint = choose(['#fcf6ed', '#c2493a', '#3b667b', '#f0c36a', '#ece7da']);
    box(x, 0.68, z, 1.92, 0.91, 4.34, paint, a);
    box(x, 1.23, z, 1.75, 0.64, 2.56, '#324e5c', a);
    box(x, 1.57, z, 1.72, 0.13, 2.41, paint, a);
    const detail = (i, y, j, width, height, depth, color, pitch = 0, shape = 'trim') =>
      put(
        shape,
        x + i * cos(a) + j * sin(a),
        y,
        z - i * sin(a) + j * cos(a),
        width,
        height,
        depth,
        color,
        a,
        0,
        pitch,
      );
    // Small trim shares the existing car's collision footprint and geometry batches.
    for (const s of [-1, 1]) {
      detail(0, 1.33, s * 1.44, 1.68, 0.064, 0.605, '#384453', s * 0.78, 'glass');
      detail(0, 0.39, s * 2.165, 1.83, 0.175, 0.097, '#343b40');
      detail(0, 0.62, s * 2.183, 0.57, 0.14, 0.042, '#f3eee0');
      detail(s * 0.964, 0.706, 0, 0.02, 0.78, 0.018, '#444846');
      detail(s * 0.88, 1.32, 0, 0.057, 0.426, 0.102, '#262f36');
      detail(s * 1.012, 1.133, 0.98, 0.24, 0.108, 0.175, paint);
      for (const end of [-1, 1]) {
        detail(s * 0.87, 1.33, end * 1.445, 0.092, 0.093, 0.62, paint, end * 0.78);
        detail(s * 0.965, 0.94, 0.19 + (end < 0 ? -1.23 : 0), 0.036, 0.047, 0.227, '#414648');
        detail(s * 0.639, 0.91, end * 2.176, 0.485, 0.167, 0.065, end < 0 ? '#af2517' : '#e7e8d7');
      }
    }
    for (let i = 0; i < 4; i++) detail(0, 0.771 + i * 0.064, 2.182, 0.72, 0.043, 0.045, '#19222a');
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        cyl(
          x + i * 0.93 * cos(a) + j * 1.35 * sin(a),
          0.39,
          z - i * 0.93 * sin(a) + j * 1.35 * cos(a),
          0.72,
          0.22,
          0.72,
          '#323939',
          a,
          pi / 2,
        );
        cyl(
          x + i * 1.041 * cos(a) + j * 1.35 * sin(a),
          0.39,
          z - i * 1.041 * sin(a) + j * 1.35 * cos(a),
          0.422,
          0.03,
          0.422,
          '#b4b8b4',
          a,
          pi / 2,
        );
      }
  }
  function lamp(x, z) {
    cyl(x, 2.6, z, 0.14, 5.2, 0.14, '#374a42');
    cyl(x, 0.29, z, 0.28, 0.58, 0.28, '#293630');
    cyl(x, 5.07, z, 0.49, 0.095, 0.49, '#293630');
    put('lantern', x, 5.33, z, 0.52, 0.49, 0.52, '#fff7ce');
    put('pool', x, 0.052, z, 12, 12, 1, '#ffba68', 0, 0, -pi / 2);
    cyl(x, 5.65, z, 0.8, 0.16, 0.8, '#31473f');
  }
  for (const p of places) {
    const { x, z, a, w, d, id } = p;
    const extra =
      id === 'admin'
        ? 39
        : id === 'auditorium'
          ? 42
          : id === 'library'
            ? 40
            : id === 'gate1' || id === 'gate2'
              ? 4
              : id === 'ground'
                ? 0
                : 17;
    if (['babu', 'vidya', 'ambedkar'].includes(id)) reserve(x - 9 * sin(a), z - 9 * cos(a), w + 2, 31, a);
    if (id === 'babu') reserve(x - 20 * sin(a), z - 20 * cos(a), 68, 44, a);
    if (id === 'engineering') reserve(910, -865, 100, 50, 0);
    if (id === 'pothana') reserve(x - 14, z - 23, 20, 31, a);
    if (id === 'mess') {
      // Reserve Common Mess annexes, East gate courtyard, handwash shed and north shed.
      reserve(x + 8.5 * sin(a) - 3.75 * cos(a), z + 8.5 * cos(a) + 3.75 * sin(a), 37, 78, a);
    }
    reserve(x + (sin(a) * extra) / 2, z + (cos(a) * extra) / 2, w + 6, d + extra + 6, a);
    frame(x, z, a);
    c.save();
    c.translate(x, z);
    c.rotate(-a);
    if (id === 'ground') {
      // OSM gives the outer edge, the interior markings are illustrative.
      const oval = plan.ground.map(([u, v]) => [
        (u - x) * cos(a) - (v - z) * sin(a),
        (u - x) * sin(a) + (v - z) * cos(a),
      ]);
      fill(oval, '#bc7043');
      path(oval);
      c.clip();
    }
    owner = p;
    const scenery =
      (fn) =>
      (...args) => {
        owner = null;
        fn(...args);
        owner = p;
      };
    landmark(p, {
      put,
      box,
      cyl,
      sign,
      c,
      block: (u, v, width, depth, b) =>
        collision.box(x + u * cos(a) + v * sin(a), z + v * cos(a) - u * sin(a), width, depth, a + b),
      tree: scenery(tree),
      palm: scenery(palm),
      shrub: scenery(shrub),
      lamp: scenery(lamp),
      car: scenery(car),
      disc,
      rand,
    });
    owner = null;
    c.restore();
  }
  frame();
  // Retain other campus footprints as quieter context behind the landmarks.
  for (const [index, polygon] of plan.buildings.entries()) {
    // Roof overhangs and annexes already modelled as part of the mess and Informatics.
    if ([0, 32, 48, 49, 57].includes(index)) continue;
    const xs = polygon.map((p) => p[0]),
      zs = polygon.map((p) => p[1]);
    const w = Math.max(...xs) - Math.min(...xs),
      d = Math.max(...zs) - Math.min(...zs);
    const x = Math.min(...xs) + w / 2,
      z = Math.min(...zs) + d / 2;
    if (
      polygon.length < 3 ||
      places.some((p) => {
        const C = cos(p.a),
          S = sin(p.a);
        return [...polygon, [x, z]].some(
          ([u, v]) =>
            Math.abs((u - p.x) * C - (v - p.z) * S) < p.w / 2 + 1 &&
            Math.abs((u - p.x) * S + (v - p.z) * C) < p.d / 2 + 3,
        );
      })
    )
      continue;
    reserve(x, z, w, d);
    const h = choose([5, 8, 9, 11]);
    const shape = new T.Shape(polygon.map(([u, v]) => new T.Vector2(u, -v)));
    const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false });
    g.rotateX(-pi / 2);
    const mass = new T.Mesh(
      g,
      new T.MeshStandardMaterial({
        color: choose(['#e4c99d', '#eee1bc', '#d8c4ac']),
        roughness: 0.88,
        metalness: 0.02,
      }),
    );
    mass.castShadow = mass.receiveShadow = true;
    const number = outlines.length + 1;
    owner = {
      id: 'outline-' + number,
      name: 'Campus building ' + number,
      category: 'Building',
      x,
      z,
      w,
      d,
      h,
      a: 0,
      note: 'The footprint comes from the campus map. Its name, height and entrance have not been verified. The number identifies it within this model.',
      confidence: 'Mapped outline',
      index: outlines.length,
      outline: true,
    };
    outlines.push(owner);
    addObject(mass, owner);
    collision.polygon(polygon);
    for (let i = 0; i < polygon.length; i++) {
      const [u, v] = polygon[i],
        [j, k] = polygon[(i + 1) % polygon.length];
      const length = Math.hypot(j - u, k - v),
        a = Math.atan2(v - k, j - u);
      box((u + j) / 2, h, (v + k) / 2, length, 0.7, 0.55, '#fff1d2', a);
      if (length > 6)
        for (let f = 2.6; f < h - 1; f += 3.5)
          box((u + j) / 2, f, (v + k) / 2, length - 2, 1.5, 0.23, '#637779', a);
    }
  }
  owner = null;
  let nSeed = 918273;
  const noiseMap = makeNoise(() => (nSeed = (Math.imul(1664525, nSeed) + 1013904223) >>> 0) / 4294967296);
  const grain = document.createElement('canvas');
  grain.width = grain.height = 256;
  const grainMap = new T.CanvasTexture(grain);
  grainMap.wrapS = grainMap.wrapT = T.RepeatWrapping;
  const nearRoad = (x, z, r) => lanes.some((test) => test(x, z, r));
  terrain = landscape(
    { box, c, put, rand, canalPlace: places.find((p) => p.id === 'canal'), bank: plan.roads[72][1] },
    plan.boundary,
    canalPath,
    nearRoad,
    clear,
    grainMap,
    collision,
    addObject,
    noiseMap,
  );
  // Street planting, vehicles and light poles follow mapped road tangents.
  for (const { p, w } of roads)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i],
        len = Math.hypot(x - u, z - v),
        a = Math.atan2(u - x, v - z);
      for (let l = 5; l < len; l += 12 + rand() * 6) {
        const X = x + l * sin(a),
          Z = z + l * cos(a);
        if (Math.abs(X) > 1100 || Math.abs(Z + 175) > 810) continue;
        for (const s of [-1, 1]) {
          const off = s * (w / 2 + 4 + rand() * 1.5),
            j = X + cos(a) * off,
            k = Z - sin(a) * off;
          if (clear(j, k, 1) && rand() < 0.84) tree(j, k, 0.65 + rand() * 0.5, rand() < 0.09, true);
        }
        const poleX = X + cos(a) * (w / 2 + 0.9),
          poleZ = Z - sin(a) * (w / 2 + 0.9);
        if (
          w > 4 &&
          Math.hypot(poleX - 815, poleZ + 691) > 42 &&
          Math.hypot(poleX - 112, poleZ + 549) > 16 &&
          Math.hypot(poleX - 469, poleZ - 479) > 28 &&
          Math.hypot(poleX + 738, poleZ + 44) > 28 &&
          Math.hypot(X + 300, Z + 333) > 40 &&
          l % 40 < 16 &&
          !lanes.some((test) => test(poleX, poleZ, 0.55))
        )
          lamp(poleX, poleZ);
        if (rand() < 0.09 && w > 5) {
          const gate = places.some((p) => p.category === 'Entrance' && Math.hypot(X - p.x, Z - p.z) < 32);
          const cx = X - cos(a) * (w / 2 + 1.45),
            cz = Z + sin(a) * (w / 2 + 1.45);
          if (
            !gate &&
            !lanes.some((test) => [-2, 0, 2].some((k) => test(cx + k * sin(a), cz + k * cos(a), 1.2))) &&
            clear(cx, cz, -0.15)
          )
            car(cx, cz, a);
          else rand(); // Keep the seeded planting sequence independent of parking.
        }
      }
    }
  // Frame the front of each building without blocking the comparison view.
  for (const { x, z, a, d, w, id } of places) {
    if (['ground', 'rocks', 'statue', 'mast', 'garden', 'stop', 'canal', 'buddha'].includes(id)) continue;
    reserve(x + sin(a) * (d / 2 + 24), z + cos(a) * (d / 2 + 24), 18, 48, a);
    for (const side of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const u = side * (w / 2 + 8 + rand() * 5),
          v = (rand() - 0.5) * (d + 30);
        const X = x + u * cos(a) + v * sin(a),
          Z = z + v * cos(a) - u * sin(a);
        if (clear(X, Z, 2)) tree(X, Z, 0.85 + rand() * 0.5, i === 0);
      }
  }
  for (let i = 0; i < 7650; i++) {
    const x = rand() * 2160 - 1060,
      z = rand() * 1750 - 1100;
    if (!clear(x, z, 3) || Math.sin(x * 0.035) + Math.cos(z * 0.049) + rand() < 0.12) continue;
    tree(x, z, 0.75 + rand() * 0.7, rand() < 0.034);
    if (rand() < 0.24 && clear(x + 6, z + 5, 3)) tree(x + 6, z + 5, 0.8);
  }

  // Wooded slopes, an unpaved edge behind Babu's play area and canal-side scrub.
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 1730 - 670,
      z = rand() * 1460 - 1040;
    if (!clear(x, z, 2.5)) continue;
    if (terrain(x, z) > 1.1 || z < -690 || (x < 72 && x > 15 && z < -517 && z > -597))
      tree(x, z, 0.7 + rand() * 0.86);
  }
  streetlife({ addObject, collision, terrain, lanes, c });
  // Slight pigment variation on the terrain.

  const ink = grain.getContext('2d');
  const pixels = ink.createImageData(256, 256);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const noise = rand() * 255;
    for (let j = 0; j < 3; j++) pixels.data[i + j] = noise;
    pixels.data[i + 3] = 12;
  }
  ink.putImageData(pixels, 0, 0);
  c.resetTransform();
  c.fillStyle = c.createPattern(grain, 'repeat');
  c.fillRect(0, 0, 4096, 4096);
  const tex = new T.CanvasTexture(ground);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  // Preserve crisp turf, soil and gravel micro-detail right down at 1.67 m eye height.
  const groundMaterial = new T.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0.0 });

  groundMaterial.onBeforeCompile = (shader) => {
    receiveFootShadows(shader);
    shader.uniforms.fineGrain = { value: noiseMap };
    shader.vertexShader =
      'varying vec3 vGroundPos;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        'vGroundPos = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>',
      );
    shader.fragmentShader =
      'uniform sampler2D fineGrain; varying vec3 vGroundPos;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
     #include <map_fragment>
     vec3 broad=texture2D(fineGrain, vGroundPos.xz * 0.018).rgb;
     vec3 clump=texture2D(fineGrain, vGroundPos.xz * 0.14).rgb;
     vec3 speck=texture2D(fineGrain, vGroundPos.xz * 1.35).rgb;
     float isTurf=smoothstep(.005,.057,diffuseColor.g-diffuseColor.r);
     float weather=clump.r*.5+clump.g*.25+broad.r*.25;
     float dry=smoothstep(.49,.7,weather+speck.b*.09);
     float grit=texture2D(fineGrain, vGroundPos.zx*3.9).b;
     float micro=.99+.42*(speck.b-.5)+.35*(clump.r-.5)+.26*(grit-.5);
     diffuseColor.rgb *= (.84+.32*broad.r)*micro;
     // Dry yellow blades and mottled red earth soften the edge of the turf.
     diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.78,.94,.73),vec3(1.45,1.02,.8),dry),isTurf);
     diffuseColor.rgb+=vec3(.095,.071,.042)*smoothstep(.71,.91,grit)*(.9-.65*isTurf);
    `,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
     #include <roughnessmap_fragment>
     roughnessFactor=clamp(roughnessFactor - 0.08 + 0.12 * clump.r, 0.82, 0.99);
    `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `
     #include <normal_fragment_maps>
     normal=normalize(normal+mat3(viewMatrix)*vec3(speck.r-grit,0.,speck.b-clump.b)*.27);
    `,
        );
  };
  const glass = glazing(noiseMap),
    foliage = canopy(rand),
    rockMat = new T.MeshStandardMaterial({ roughness: 0.94, metalness: 0.02, flatShading: true }),
    smoothMat = new T.MeshStandardMaterial({ roughness: 0.45, metalness: 0.06 }),
    bronzeMat = new T.MeshStandardMaterial({ roughness: 0.27, metalness: 0.86 });
  finish(material, noiseMap);
  finish(rockMat, noiseMap, true);
  asphalt(scene, roads, noiseMap, box);
  const library = places.find((p) => p.id === 'library');
  const walkLength = 42.3,
    offset = library.d / 2 + walkLength / 2;
  const paving = court(
    scene,
    noiseMap,
    library.x + offset * sin(library.a),
    library.z + offset * cos(library.a),
    library.a,
    9.4,
    walkLength,
  );
  objects.push({ mesh: paving, place: library });
  const land = new T.Mesh(new T.PlaneGeometry(span, span), groundMaterial);
  land.rotation.x = -pi / 2;
  land.position.z = -160;
  land.receiveShadow = true;
  scene.add(land);
  const grass = meadow(tex, span);
  scene.add(grass);
  const horizon = new T.Mesh(
    new T.PlaneGeometry(40000, 40000),
    new T.MeshStandardMaterial({ color: '#d6d4b7', roughness: 0.98, metalness: 0.0 }),
  );
  horizon.rotation.x = -pi / 2;
  horizon.position.y = -2;
  scene.add(horizon);
  const pinnae = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  const glow = new T.MeshBasicMaterial();
  const lantern = new T.MeshBasicMaterial();
  const pool = new T.MeshBasicMaterial({
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    fog: true,
  });
  pool.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec2 vRadius;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRadius=uv*2.-1.;');
    shader.fragmentShader =
      'varying vec2 vRadius;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      diffuseColor.a*=.24*pow(max(0.,1.-dot(vRadius,vRadius)),3.);`,
      );
  };
  // Keep high polygon foliage and stone in the near field. Billboards still cast
  // shadows on the distant canopy. Batches keep colours and collision data.
  const simplified = {
    leaves: new T.PlaneGeometry(),
    rock: new T.DodecahedronGeometry(0.5),
    smooth: new T.IcosahedronGeometry(0.5, 1),
    round: new T.CylinderGeometry(0.5, 0.5, 1, 6),
  };
  const detail = [];
  for (const { shape, owner, ms, colors } of batches.values()) {
    const mesh = new T.InstancedMesh(
      shapes[shape],
      {
        glass,
        glow,
        lantern,
        pool,
        pinnae,
        leaves: foliage,
        rock: rockMat,
        smooth: smoothMat,
        bronze: bronzeMat,
        trunk: planting.bark,
        sedge: planting.grass,
      }[shape] ?? material,
      ms.length / 16,
    );
    for (let i = 0; i < mesh.count; i++) {
      mesh.setMatrixAt(i, temp.fromArray(ms, i * 16));
      mesh.setColorAt(i, col.fromArray(colors, i * 3));
    }
    mesh.castShadow = shape !== 'sedge' && shape !== 'pool';
    mesh.receiveShadow = true;
    addObject(mesh, owner);
    mesh.computeBoundingSphere();
    detail.push({
      mesh,
      shape,
      original: mesh.geometry,
      proxy: simplified[shape],
      bounds: mesh.boundingSphere,
    });
  }
  let isolation = null;
  return {
    grass,
    detailAt(eye, distance) {
      const cutoff = Math.max(670, distance * 6);
      for (const { mesh, shape, original, proxy, bounds } of detail) {
        if (isolation && mesh.userData.place !== isolation) continue;
        const d = eye.distanceTo(bounds.center) - bounds.radius;
        mesh.visible = d < cutoff && (shape !== 'sedge' || d < 105);
        if (proxy) mesh.geometry = d > 125 ? proxy : original;
      }
    },
    lighting(dusk) {
      lantern.color.setScalar(dusk ? 6 : 1);
      glow.color.setScalar(dusk ? 2.6 : 1.05);
      pool.visible = !!dusk;
    },
    ground,
    terrain,
    grainMap,
    noiseMap,
    span,
    outlines,
    roads,
    canalPath,
    selectable,
    isolate(place) {
      isolation = place;
      for (const item of objects) item.mesh.visible = !place || place === item.place;
    },
  };
}
