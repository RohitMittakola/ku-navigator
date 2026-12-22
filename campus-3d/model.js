import * as T from 'three';
import { places } from './places.js';
import plan from './plan.json';
import { landmark } from './landmarks.js';

const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
export function makeCampus(scene) {
  let seed = 584;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const choose = (list) => list[Math.floor(rand() * list.length)];
  const material = new T.MeshLambertMaterial({ flatShading: true });
  const shapes = {
    box: new T.BoxGeometry(),
    round: new T.CylinderGeometry(0.5, 0.5, 1, 12),
    tree: new T.IcosahedronGeometry(0.5, 0),
    crown: new T.DodecahedronGeometry(0.5, 0),
    cone: new T.CylinderGeometry(0.08, 0.5, 1, 8),
  };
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
  function put(shape, x, y, z, w, h, d, color, angle = 0, rz = 0, rx = 0) {
    const X = ox + x * cos(yaw) + z * sin(yaw),
      Z = oz + z * cos(yaw) - x * sin(yaw);
    obj.position.set(X, y, Z);
    obj.rotation.set(rx, yaw + angle, rz, 'YXZ');
    obj.scale.set(w, h, d);
    obj.updateMatrix();
    const key = shape + ':' + Math.floor(X / 250) + ':' + Math.floor(Z / 250);
    if (!batches.has(key)) batches.set(key, { shape, ms: [], colors: [] });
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
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1024, canvas.height);
    ctx.fillStyle = ink;
    ctx.font = 'bold ' + Math.round(canvas.height * 0.67) + 'px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 512, canvas.height * 0.53, 967);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
    m.position.set(ox + x * cos(yaw) + z * sin(yaw), y, oz + z * cos(yaw) - x * sin(yaw));
    m.rotation.y = yaw + angle;
    scene.add(m);
  }
  // A metre-based ground texture keeps the curved road network in a single draw.
  const ground = document.createElement('canvas'),
    span = 2600;
  ground.width = ground.height = 4096;
  const c = ground.getContext('2d', { alpha: false, willReadFrequently: true });
  c.scale(ground.width / span, ground.height / span);
  c.translate(span / 2, span / 2 + 160);
  c.fillStyle = '#d6d4b7';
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
  fill(plan.boundary, '#abbe7a');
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
  const roads = plan.roads.map(([type, p]) => ({
    p,
    w: { trunk: 9, secondary: 10, tertiary: 8, residential: 7.5, track: 3, path: 2 }[type] || 5.5,
    type,
  }));
  // Short approach for the navigator's original first gate.
  roads.push({
    p: [
      [466, 500],
      [473, 460],
      [478, 415],
      [482, 384],
    ],
    w: 7,
    type: 'service',
  });
  for (const { p, w } of roads)
    for (let i = 1; i < p.length; i++) {
      const [x, z] = p[i - 1],
        [u, v] = p[i];
      reserve((x + u) / 2, (z + v) / 2, w + 3, Math.hypot(x - u, z - v), Math.atan2(x - u, z - v));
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
      [-55, -220],
      [-51, -199],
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
      [151, -141],
      [143, -113],
      [126, -51],
    ],
    [
      [-117, -93],
      [-118, -80],
    ],
    [
      [145, -236],
      [141, -221],
    ],
    [
      [220, -226],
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
      [-287, -428],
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
      [-622, -16],
      [-606, -4],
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
      [83, 314],
      [83, 329],
      [119, 360],
      [153, 381],
    ],
    [
      [-250, 496],
      [-236, 520],
      [-220, 556],
    ],
    [
      [449, 343],
      [444, 375],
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
  for (const { p, w } of roads) line(p, '#e6d5af', w + 4);
  for (const { p, w } of roads) line(p, w > 3 ? '#898b82' : '#cba77d', w);
  c.setLineDash([4, 6]);
  for (const { p, w } of roads) if (w >= 7) line(p, '#fff5d6', 0.55);
  c.setLineDash([]);
  function shadow(x, z, r) {
    const g = c.createRadialGradient(x, z, 0, x, z, r);
    g.addColorStop(0, '#25331888');
    g.addColorStop(1, '#26351500');
    disc(x, z, r, r, g);
  }
  function tree(x, z, s = 1, floral = false) {
    const h = s * (5.8 + rand() * 4.5),
      w = s * (5 + rand() * 4);
    shadow(x, z, w * 0.8);
    cyl(x, h * 0.31, z, 0.5 * s, h * 0.62, 0.5 * s, '#77523a');
    const colors = floral
      ? choose([
          ['#c25438', '#e66b3e', '#f78a49'],
          ['#c97499', '#dc8ea5', '#eda6bc'],
        ])
      : choose([
          ['#39705a', '#41804e', '#68a353'],
          ['#4f8541', '#76a345', '#97b852'],
          ['#567837', '#749140', '#90ae4b'],
          ['#376749', '#518454', '#669451'],
          ['#618c42', '#8aa944', '#abbe51'],
        ]);
    put('crown', x, h * 0.67, z, w, h * 0.57, w, colors[0], rand() * 6, rand());
    for (let j = 0; j < 3; j++) {
      const a = j * 2.094 + rand() * 0.8;
      put(
        'tree',
        x + w * 0.22 * cos(a),
        h * (0.68 + rand() * 0.23),
        z + w * 0.22 * sin(a),
        w * 0.79,
        h * 0.52,
        w * 0.77,
        colors[j === 2 ? 2 : 1],
        a,
        rand(),
      );
    }
  }
  function palm(x, z, s = 1) {
    const h = s * (8 + rand() * 2);
    cyl(x, h / 2, z, 0.43, h, 0.43, '#998268');
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        t = i % 2 ? 0.38 : -0.32;
      put(
        'tree',
        x + sin(a) * 1.45 * s,
        h + t * 1.5,
        z + cos(a) * 1.45 * s,
        1.3 * s,
        0.55,
        4.3 * s,
        i % 2 ? '#618933' : '#315c38',
        a,
        0,
        -t,
      );
    }
  }
  function shrub(x, z, w, d, color = '#558440') {
    box(x, 0.58, z, w, 1.08, d, color);
    box(x, 1.14, z, w + 0.04, 0.16, d + 0.04, '#8aa943');
  }
  function car(x, z, a) {
    box(x, 0.68, z, 1.92, 0.91, 4.34, choose(['#fcf6ed', '#c2493a', '#3b667b', '#f0c36a', '#ece7da']), a);
    box(x, 1.23, z, 1.75, 0.64, 2.56, '#405662', a);
    box(x, 1.57, z, 1.72, 0.13, 2.41, '#e4e2db', a);
    for (const i of [-1, 1])
      for (const j of [-1, 1])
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
  }
  function lamp(x, z) {
    cyl(x, 2.6, z, 0.14, 5.2, 0.14, '#374a42');
    cyl(x, 5.33, z, 0.52, 0.49, 0.52, '#fff7ce');
    cyl(x, 5.65, z, 0.8, 0.16, 0.8, '#31473f');
  }
  for (const p of places) {
    const { x, z, a, w, d, id } = p;
    const extra =
      id === 'auditorium'
        ? 42
        : id === 'library'
          ? 40
          : id === 'gate1' || id === 'gate2'
            ? 4
            : id === 'ground'
              ? 0
              : 17;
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
    landmark(p, { put, box, cyl, sign, c, palm, shrub, lamp, car, disc, rand });
    c.restore();
  }
  frame();
  // Retain other campus footprints as quieter context behind the landmarks.
  for (const polygon of plan.buildings) {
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
      new T.MeshLambertMaterial({ color: choose(['#e4c99d', '#eee1bc', '#d8c4ac']) }),
    );
    mass.castShadow = mass.receiveShadow = true;
    scene.add(mass);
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
          if (clear(j, k, 1) && rand() < 0.84) tree(j, k, 0.65 + rand() * 0.5, rand() < 0.09);
        }
        if (w > 4 && l % 40 < 16) lamp(X + cos(a) * (w / 2 + 0.8), Z - sin(a) * (w / 2 + 0.8));
        if (rand() < 0.09 && w > 5) car(X + cos(a) * 1.6, Z - sin(a) * 1.6, a);
      }
    }
  // Frame the front of each building without blocking the comparison view.
  for (const { x, z, a, d, w, id } of places) {
    if (id === 'ground') continue;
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
  for (let i = 0; i < 6850; i++) {
    const x = rand() * 2160 - 1060,
      z = rand() * 1590 - 940;
    if (!clear(x, z, 3) || Math.sin(x * 0.035) + Math.cos(z * 0.049) + rand() < 0.12) continue;
    tree(x, z, 0.75 + rand() * 0.7, rand() < 0.034);
    if (rand() < 0.24 && clear(x + 6, z + 5, 3)) tree(x + 6, z + 5, 0.8);
  }

  // Slight pigment variation on the terrain.
  const grain = document.createElement('canvas');
  grain.width = grain.height = 256;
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
  const land = new T.Mesh(new T.PlaneGeometry(span, span), new T.MeshLambertMaterial({ map: tex }));
  land.rotation.x = -pi / 2;
  land.position.z = -160;
  land.receiveShadow = true;
  scene.add(land);
  const horizon = new T.Mesh(
    new T.PlaneGeometry(40000, 40000),
    new T.MeshLambertMaterial({ color: '#d6d4b7' }),
  );
  horizon.rotation.x = -pi / 2;
  horizon.position.y = -2;
  scene.add(horizon);
  for (const { shape, ms, colors } of batches.values()) {
    const mesh = new T.InstancedMesh(shapes[shape], material, ms.length / 16);
    for (let i = 0; i < mesh.count; i++) {
      mesh.setMatrixAt(i, temp.fromArray(ms, i * 16));
      mesh.setColorAt(i, col.fromArray(colors, i * 3));
    }
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }
}
