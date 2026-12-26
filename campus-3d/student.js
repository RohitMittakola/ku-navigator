import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Tween, Easing } from '@tweenjs/tween.js';

const boxGeo = new T.BoxGeometry(),
  rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.15),
  sphere = new T.SphereGeometry(0.5, 14, 10),
  cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 20);
const materials = new Map();
export function node(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function mesh(parent, geo, x, y, z, w, h, d, color) {
  if (!materials.has(color)) materials.set(color, new T.MeshStandardMaterial({ color, roughness: 0.82 }));
  const m = new T.Mesh(geo, materials.get(color));
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.receiveShadow = m.castShadow = true;
  parent.add(m);
  return m;
}
export const box = (g, ...a) => mesh(g, boxGeo, ...a),
  soft = (g, ...a) => mesh(g, rounded, ...a),
  oval = (g, ...a) => mesh(g, sphere, ...a),
  tube = (g, ...a) => mesh(g, cylinder, ...a);
export function label(g, x, y, z, w, h, words, bg = '#12483e', color = '#fff8d4', size = 0.64) {
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = Math.max(68, Math.round((768 * h) / w));
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 ' + Math.floor(c.height * size) + 'px Segoe UI, Arial';
  ctx.fillText(words, 384, c.height * 0.5, 725);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  const plate = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map }));
  plate.position.set(x, y, z);
  g.add(plate);
  return plate;
}
export function pack(g, x, y, z) {
  const b = node(g, x, y, z);
  soft(b, 0, 0, 0, 0.41, 0.5, 0.18, 0x172c46);
  soft(b, 0, 0.01, 0.078, 0.38, 0.455, 0.076, 0x28506b);
  soft(b, 0, -0.081, 0.115, 0.334, 0.188, 0.072, 0xc56b38);
  soft(b, 0, -0.026, 0.154, 0.305, 0.016, 0.011, 0xf8cc77);
  soft(b, 0, 0.113, 0.12, 0.1, 0.061, 0.009, 0xe3b780);
  for (let s of [-1, 1]) soft(b, s * 0.056, 0.267, 0, 0.021, 0.08, 0.04, 0x131e29);
  soft(b, 0, 0.298, 0, 0.12, 0.019, 0.038, 0x131e29);
  return b;
}
// Student geometry uses metres and faces local +Z. Body sections are lofted through
// measured cross sections instead of scaling the same primitive at each joint.
const { sin, cos, PI, abs, exp, sqrt, min, max } = Math;
const clamp = T.MathUtils.clamp,
  rad = PI * 2,
  cache = new Map();
const cached = (id, make) => {
  if (!cache.has(id)) cache.set(id, make());
  return cache.get(id);
};
const colored = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.83 });
function addMesh(g, geo, mat) {
  const m = new T.Mesh(geo, mat);
  g.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function surface(key, u, v, point, closed = false) {
  return cached('geo' + key, () => {
    const p = [],
      uv = [],
      index = [];
    for (let j = 0; j <= v; j++)
      for (let i = 0; i <= u; i++) {
        const [x, y, z, s = i / u, t = j / v] = point(i / u, j / v, j);
        p.push(x, y, z);
        uv.push(s, t);
        if (i && j) {
          const n = j * (u + 1) + i;
          index.push(n - u - 2, n - u - 1, n, n - u - 2, n, n - 1);
        }
      }
    const b = new T.BufferGeometry();
    b.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    b.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    b.setIndex(index);
    b.computeVertexNormals();
    if (closed) {
      const normal = b.attributes.normal,
        first = new T.Vector3(),
        last = new T.Vector3();
      for (let j = 0; j <= v; j++) {
        const i = j * (u + 1);
        first
          .fromBufferAttribute(normal, i)
          .add(last.fromBufferAttribute(normal, i + u))
          .normalize();
        normal.setXYZ(i, first.x, first.y, first.z);
        normal.setXYZ(i + u, first.x, first.y, first.z);
      }
    }
    return b;
  });
}
// Each ring: height, lateral radius, depth radius, forward offset, fabric folds.
function loft(parent, id, rows, color, period = 0.095) {
  const geo = surface(
    id,
    28,
    rows.length - 1,
    (u, v, i) => {
      const [y, w, d, z = 0, r = 0] = rows[i],
        a = (u - 0.5) * rad;
      const crease = 1 + r * (cos(9 * a + y * 0.9) + 0.53 * sin(15 * a + y * 4));
      return [sin(a) * w * crease, y, z + cos(a) * d * crease, u * period * 100, y / 0.104];
    },
    true,
  );
  return mesh(parent, geo, 0, 0, 0, 1, 1, 1, color);
}
// Batch all opaque, rigid pieces on a bone into one draw. All students of
// the same appearance share the resulting buffers, including profile previews.
export function batch(parent, id) {
  const parts = parent.children.filter(
    (m) => m.isMesh && !m.material.map && !m.material.vertexColors && !m.material.transparent,
  );
  if (parts.length < 2) return;
  const geo = cached('batch' + id, () => {
    const xyz = [],
      n = [],
      rgb = [],
      idx = [],
      v = new T.Vector3(),
      normal = new T.Matrix3();
    for (const part of parts) {
      part.updateMatrix();
      normal.getNormalMatrix(part.matrix);
      const { position, normal: normals } = part.geometry.attributes,
        offset = xyz.length / 3;
      const ix = part.geometry.index,
        c = part.material.color;
      for (let i = 0; i < position.count; i++) {
        v.fromBufferAttribute(position, i).applyMatrix4(part.matrix);
        xyz.push(v.x, v.y, v.z);
        v.fromBufferAttribute(normals, i).applyNormalMatrix(normal);
        n.push(v.x, v.y, v.z);
        rgb.push(c.r, c.g, c.b);
      }
      for (let i = 0; i < (ix?.count ?? position.count); i++) idx.push(offset + (ix ? ix.getX(i) : i));
    }
    const b = new T.BufferGeometry();
    for (const [key, data] of [
      ['position', xyz],
      ['normal', n],
      ['color', rgb],
    ])
      b.setAttribute(key, new T.Float32BufferAttribute(data, 3));
    b.setIndex(idx);
    return b;
  });
  parent.remove(...parts);
  return addMesh(parent, geo, colored);
}
function paint(id, draw) {
  return cached('tex' + id, () => {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const ctx = c.getContext('2d');
    draw(ctx);
    const m = new T.CanvasTexture(c);
    m.colorSpace = T.SRGBColorSpace;
    m.anisotropy = 4;
    m.wrapS = m.wrapT = T.RepeatWrapping;
    return m;
  });
}
function plaid() {
  return cached(
    'plaid',
    () =>
      new T.MeshStandardMaterial({
        roughness: 0.86,
        map: paint('plaid', (c) => {
          c.fillStyle = '#aa3e2f';
          c.fillRect(0, 0, 512, 512);
          for (let i = 0; i < 2; i++) {
            for (const [x, w, color] of [
              [6, 198, '#1a2735c0'],
              [24, 5, '#141a2d'],
              [158, 7, '#e4c7a9'],
              [128, 11, '#fed187d9'],
              [326, 21, '#27313c'],
              [360, 8, '#252d3e'],
              [451, 3, '#ffc890'],
            ]) {
              c.fillStyle = color;
              c.fillRect(x, 0, w, 512);
            }
            c.fillStyle = '#ffffff11';
            for (let j = 0; j < 512; j += 4) c.fillRect(j, 0, 1, 512);
            c.translate(512, 0);
            c.rotate(PI / 2);
          }
        }),
      }),
  );
}
function face(female, blink) {
  const skin = female ? '#f4bd95' : '#c88760',
    id = 'face' + female + blink;
  return cached(
    id,
    () =>
      new T.MeshStandardMaterial({
        roughness: 0.81,
        map: paint(id, (c) => {
          c.fillStyle = skin;
          c.fillRect(0, 0, 512, 512);
          const egg = (x, y, w, h, col) => {
            c.fillStyle = col;
            c.beginPath();
            c.ellipse(x, y, w, h, 0, 0, rad);
            c.fill();
          };
          const shadow = (x, y, w, h, col) => {
            c.save();
            c.translate(x, y);
            c.scale(w, h);
            const grad = c.createRadialGradient(0, 0, 0, 0, 0, 1);
            grad.addColorStop(0, col);
            grad.addColorStop(1, 'rgba(148,54,39,0)');
            egg(0, 0, 1, 1, grad);
            c.restore();
          };
          const arc = (x, y, a, b, j, k, width, col) => {
            c.strokeStyle = col;
            c.lineWidth = width;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(x, y);
            c.quadraticCurveTo(a, b, j, k);
            c.stroke();
          };
          for (const s of [-1, 1]) {
            c.save();
            c.translate(256, 0);
            c.scale(s, 1);
            shadow(93, 296, 76, 59, '#ab352a3b');
            shadow(75, 229, 75, 43, '#67332266');
            shadow(84, 249, 57, 20, '#73321d44');
            arc(32, 200, 83, 173, 126, 199, female ? 9 : 13, '#322323');
            arc(32, 197, 86, 167, 136, 198, 5, '#362525');
            if (!blink) {
              egg(78, 232, 36, 13, '#f6e9dc');
              egg(76, 232, 15, 15, '#412824');
              egg(76, 231, 10, 11, '#18151a');
              egg(71, 226, 4, 4, 'white');
              arc(40, 233, 72, 202, 117, 230, 6, '#271920');
              arc(48, 237, 73, 255, 112, 235, 2, '#5c2f24');
              if (female) arc(96, 220, 117, 232, 124, 220, 5, '#301b23');
            } else arc(43, 233, 76, 246, 117, 231, 5, '#48201c');
            shadow(22, 303, 21, 16, '#6c271c73');
            egg(15, 307, 6, 3, '#6c3228');
            c.restore();
          }
          shadow(256, 313, 36, 7, '#80280b55');
          shadow(256, 366, 42, 11, '#78292159');
          if (!female) shadow(256, 384, 135, 82, '#29223743');
          if (female) egg(256, 191, 6, 6, '#a51933');
          arc(209, 339, 256, 361, 303, 339, 12, female ? '#b24a45' : '#954d3c');
          arc(206, 338, 256, 352, 306, 338, 5, '#612d2b');
        }),
      }),
  );
}
function makeHead(head, female, skin) {
  const hair = 0x221b21,
    shade = 0x32252a;
  const g = surface(
    'skull' + female,
    48,
    42,
    (u, v) => {
      const a = (u - 0.5) * rad,
        lat = (v - 0.5) * PI;
      const y = 0.129 * sin(lat),
        jaw = clamp((y + 0.129) / 0.099, 0, 1);
      const x = 0.096 * sin(a) * cos(lat) ** 0.82 * (0.82 + 0.18 * jaw);
      const relief = (cx, cy, sx, sy) => exp(-(((abs(x) - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
      let z = 0.109 * cos(a) * cos(lat) ** 0.84 + 0.026 * (1 - jaw);
      if (cos(a) > 0)
        z +=
          0.022 * relief(0, -0.018, 0.014, 0.032) +
          0.011 * relief(0, -0.023, 0.016, 0.012) +
          0.006 * relief(0.042, -0.016, 0.026, 0.021) -
          0.005 * relief(0.037, 0.012, 0.019, 0.013) +
          0.004 * relief(0.034, 0.03, 0.028, 0.014) +
          0.008 * relief(0, -0.048, 0.027, 0.022);
      return [x, y, z, cos(a) > 0 ? 0.5 + x / 0.22 : 0.009, 0.5 + y / 0.267];
    },
    true,
  );
  const skinMesh = addMesh(head, g, face(female, false));
  for (const s of [-1, 1]) {
    oval(head, 0.095 * s, -0.008, 0.001, 0.031, 0.062, 0.037, skin);
    oval(head, 0.105 * s, -0.007, 0.008, 0.012, 0.036, 0.014, female ? 0xcf8568 : 0x9e5640);
    if (female) {
      oval(head, 0.105 * s, -0.038, 0.01, 0.015, 0.017, 0.018, 0xffd472);
      oval(head, 0.105 * s, -0.053, 0.01, 0.021, 0.017, 0.021, 0xfed277);
      oval(head, 0.105 * s, -0.063, 0.01, 0.01, 0.009, 0.01, 0xffefd8);
    }
  }
  const crown = surface(
    'hair' + female,
    40,
    14,
    (u, v) => {
      const a = (u - 0.5) * rad;
      const edge =
        0.095 + 0.03 * cos(a) - 0.065 * (1 - Math.pow(max(0, cos(a)), 2.3)) - (female ? 0.024 : 0.011);
      const lat = T.MathUtils.lerp(Math.asin(clamp((edge - 0.046) / 0.128, -1, 1)), PI / 2, v);
      return [0.106 * sin(a) * cos(lat), 0.019 + 0.128 * sin(lat), -0.011 + 0.12 * cos(a) * cos(lat)];
    },
    true,
  );
  mesh(head, crown, 0, 0, 0, 1, 1, 1, hair);
  oval(head, 0, 0.031, -0.048, 0.211, 0.22, 0.157, hair);
  for (const s of [-1, 1]) {
    oval(head, 0.089 * s, 0.041, 0.006, 0.035, 0.098, 0.11, hair);
    if (female) {
      oval(head, 0.056 * s, 0.088, 0.055, 0.114, 0.061, 0.104, hair).rotation.z = -s * 0.49;
      oval(head, 0.091 * s, -0.004, -0.055, 0.04, 0.165, 0.12, shade).rotation.z = s * 0.09;
    }
  }
  if (!female) {
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.021;
      oval(
        head,
        x,
        0.103 - x * x * 4 + 0.009 * sin(i),
        0.051,
        0.067,
        0.084,
        0.123,
        i % 3 ? hair : shade,
      ).rotation.z = -0.65;
    }
  }
  batch(head, 'head' + female);
  const open = face(female, false),
    closed = face(female, true);
  return (blink) => {
    skinMesh.material = blink ? closed : open;
  };
}
function scarfFabric() {
  const g = surface('dupatta', 42, 16, (u, t) => {
    const a = (u - 0.5) * PI,
      fold = 0.005 * sin(17 * t + 0.8 * cos(a));
    return [
      (0.117 + t * 0.094) * sin(a),
      0.576 - 0.026 * t - (0.139 + 0.126 * t) * cos(a),
      0.068 + (0.096 + 0.034 * t + fold) * cos(a),
    ];
  });
  return cached(
    'scarf',
    () =>
      new T.MeshStandardMaterial({
        roughness: 0.9,
        side: T.DoubleSide,
        map: paint('scarf', (c) => {
          c.fillStyle = '#d24247';
          c.fillRect(0, 0, 512, 512);
          c.fillStyle = '#fbc664';
          for (const y of [8, 25, 480, 490]) c.fillRect(0, y, 512, y === 490 ? 14 : 5);
        }),
      }),
  );
}
function shadow() {
  const mat = cached(
    'shade',
    () =>
      new T.MeshBasicMaterial({
        map: paint('shade', (c) => {
          const grad = c.createRadialGradient(256, 256, 5, 256, 256, 248);
          grad.addColorStop(0, '#19111a99');
          grad.addColorStop(0.55, '#19111a55');
          grad.addColorStop(1, '#19111a00');
          c.fillStyle = grad;
          c.fillRect(0, 0, 512, 512);
        }),
        transparent: true,
        depthWrite: false,
      }),
  );
  return new T.Mesh(
    cached('shadePlane', () => new T.PlaneGeometry(0.92, 0.6)),
    mat,
  );
}

export function student(parent, look = 'checks') {
  const female = look === 'kurti',
    scale = female ? 0.945 : 1;
  const root = node(parent),
    body = node(root),
    hip = node(body, 0, 0.925, 0),
    chest = node(hip),
    head = node(chest, 0, 0.729, 0.012);
  body.scale.set(scale, scale, scale);
  const skin = female ? 0xf4bd95 : 0xc88760,
    pants = female ? 0xf5deb5 : 0x293849,
    teal = 0x04766f,
    gold = 0xf7c766,
    coral = 0xd24247;
  const shirt = (m) => {
    if (!female) m.material = plaid();
    return m;
  };
  const blink = makeHead(head, female, skin);
  const braid = node(head, 0, -0.02, -0.121),
    tails = node(chest, 0, 0.55, -0.128);
  const kurti = node(hip, 0, 0.054, 0),
    lap = node(hip);
  const width = female ? 0.897 : 1;
  const torso = shirt(
    loft(
      chest,
      'shirt',
      [
        [-0.075, 0.206, 0.15, 0, 0.022],
        [-0.025, 0.204, 0.15, 0, 0.025],
        [0.053, 0.181, 0.132, 0, 0.023],
        [0.12, 0.166, 0.114, 0, 0.035],
        [0.175, 0.16, 0.112, 0, 0.018],
        [0.275, 0.171, 0.119, 0.002, 0.011],
        [0.36, 0.198, 0.129, 0.008, 0.009],
        [0.425, 0.2, 0.124, 0.008, 0.012],
        [0.49, 0.215, 0.108, 0, 0.019],
        [0.527, 0.196, 0.098, 0, 0.017],
        [0.56, 0.105, 0.077, 0, 0.008],
        [0.566, 0.064, 0.066],
      ],
      teal,
    ),
  );
  torso.scale.x = width;
  tube(chest, 0, 0.599, 0, 0.118, 0.135, 0.121, skin);
  tube(chest, 0, 0.56, 0, 0.156, 0.036, 0.151, female ? gold : 0x3a3034);
  if (female) {
    loft(
      kurti,
      'kurti',
      [
        [-0.5, 0.282, 0.213, 0.01, 0.044],
        [-0.398, 0.252, 0.192, 0.01, 0.046],
        [-0.267, 0.23, 0.159, 0.012, 0.038],
        [-0.13, 0.212, 0.157, 0, 0.023],
        [-0.075, 0.207, 0.15, 0, 0.02],
        [0.035, 0.152, 0.117],
      ],
      teal,
    );
    loft(
      kurti,
      'kurtiTrim',
      [
        [-0.496, 0.284, 0.216, 0.01, 0.042],
        [-0.478, 0.28, 0.212, 0.01, 0.043],
      ],
      gold,
    );
    loft(
      kurti,
      'kurtiPiping',
      [
        [-0.464, 0.277, 0.211, 0.01, 0.041],
        [-0.457, 0.276, 0.21, 0.01, 0.042],
      ],
      gold,
    );
    const scarf = scarfFabric();
    addMesh(chest, cache.get('geodupatta'), scarf);
    for (const s of [-1, 1]) {
      const len = s > 0 ? 1.025 : 0.911;
      oval(chest, s * 0.148, 0.532, -0.006, 0.124, 0.087, 0.307, coral);
      const sc = loft(
        tails,
        'tail' + s,
        [
          [-len, 0.088, 0.021, -0.102, 0.055],
          [-len + 0.09, 0.087, 0.024, -0.1, 0.055],
          [-0.61, 0.07, 0.028, -0.067, 0.06],
          [-0.31, 0.062, 0.023, -0.027, 0.072],
          [0, 0.058, 0.023, 0, 0.067],
        ],
        coral,
      );
      sc.position.x = 0.134 * s;
      for (const y of [-len + 0.018, -len + 0.046])
        tube(tails, 0.134 * s, y, -0.101, 0.18, 0.009, 0.05, gold);
      for (let j = 0; j < 7; j++)
        tube(tails, 0.134 * s + (j - 3) * 0.022, -len - 0.014, -0.103, 0.006, 0.041, 0.006, coral);
    }
    batch(tails, 'tails');
    batch(kurti, 'skirt');
    // Follow the thighs when seated, with the hem hanging down over the knees.
    const folds = [
      [0.442, -0.205, 0.232, 0.114, 1.57],
      [0.441, -0.187, 0.228, 0.112, 1.57],
      [0.439, -0.146, 0.224, 0.106, 1.56],
      [0.434, -0.075, 0.216, 0.108, 1.52],
      [0.426, -0.035, 0.209, 0.112, 1.23],
      [0.408, -0.018, 0.205, 0.112, 0.66],
      [0.375, -0.009, 0.202, 0.116, 0.17],
      [0.295, -0.004, 0.201, 0.117, 0],
      [0.18, 0.008, 0.196, 0.119, 0],
      [0.087, 0.011, 0.196, 0.13, 0],
      [0, 0.006, 0.188, 0.127, 0],
      [-0.074, 0.002, 0.16, 0.107, 0],
      [-0.112, 0, 0.013, 0.019, 0],
    ];
    const panel = (key, rows, color) => {
      const geometry = surface(
        key,
        36,
        rows.length - 1,
        (u, v, j) => {
          const [z, y, w, d, bend] = rows[j],
            a = (u - 0.5) * rad;
          const fold = 1 + 0.048 * sin(a * 7 + j * 0.19) + 0.026 * cos(a * 11 - 0.37 * j);
          const depth = d * fold * Math.sign(cos(a)) * abs(cos(a)) ** 0.71;
          return [w * sin(a) * fold, y + depth * cos(bend), z + depth * sin(bend)];
        },
        true,
      );
      mesh(lap, geometry, 0, 0, 0, 1, 1, 1, color);
    };
    panel('lap', folds.slice(1), teal);
    panel('hem', folds.slice(0, 2), gold);
    batch(lap, 'seatedKurti');
    for (let j = 0; j < 12; j++) {
      const w = 0.099 - j * 0.004;
      oval(braid, 0.013 * (j % 2 ? 1 : -1), -j * 0.045, -0.028, w, w * 1.25, w, 0x261d22).rotation.z =
        (j % 2 ? 1 : -1) * 0.56;
    }
    tube(braid, 0, -0.466, -0.029, 0.076, 0.019, 0.071, coral);
    batch(braid, 'braid');
  } else {
    for (const s of [-1, 1])
      soft(chest, 0.056 * s, 0.504, 0.102, 0.09, 0.107, 0.026, 0x2a3141).rotation.z = 0.49 * s;
    soft(chest, -0.109, 0.343, 0.113, 0.094, 0.104, 0.024, 0x783831).rotation.y = -0.26;
    soft(chest, -0.109, 0.394, 0.119, 0.1, 0.019, 0.021, 0x2a3141).rotation.y = -0.26;
    oval(chest, -0.108, 0.377, 0.13, 0.011, 0.011, 0.008, 0xdab677);
  }
  for (let i = 0; i < 7; i++) {
    const z = [0.122, 0.14, 0.144, 0.137, 0.127, 0.12, 0.131][i];
    oval(chest, 0, 0.46 - i * 0.068, z, 0.013, 0.014, 0.009, female ? gold : 0xf0d4ad);
  }
  const bag = pack(chest, 0, 0.275, -0.196);
  bag.rotation.y = PI;
  bag.scale.setScalar(0.865);
  const carry = node(chest);
  soft(carry, 0, 0, 0, 0.045, 0.222, 0.157, 0xc04729);
  soft(carry, 0.003, 0, 0.01, 0.038, 0.21, 0.145, 0xfff0d2);
  const pen = node(chest);
  tube(pen, -0.094, 0.414, 0.12, 0.011, 0.089, 0.011, 0x255c91);
  const id = node(chest, 0, 0.538, 0);
  for (const s of [-1, 1]) {
    soft(id, 0.046 * s, -0.144, 0.135, 0.014, 0.295, 0.007, 0x224467).rotation.z = -0.276 * s;
    soft(bag, 0.145 * s, 0.004, -0.216, 0.047, 0.59, 0.384, 0x1a293b).rotation.z = -s * 0.067;
  }
  soft(id, 0, -0.337, 0.152, 0.08, 0.116, 0.008, 0xfff9ea);
  box(id, 0, -0.299, 0.157, 0.078, 0.022, 0.003, 0x20457d);
  box(id, -0.016, -0.337, 0.158, 0.031, 0.035, 0.003, 0x728fa3);
  for (let k = 0; k < 3; k++) box(id, 0.016, -0.327 - k * 0.009, 0.158, 0.022, 0.004, 0.003, 0x183854);
  batch(id, 'id');
  batch(bag, 'bag');
  const openBook = node(chest, 0, 0.24, 0.335);
  for (const s of [-1, 1]) {
    const cover = node(openBook);
    cover.rotation.z = 0.26 * s;
    soft(cover, 0.088 * s, 0, 0, 0.18, 0.014, 0.24, 0xbb4935);
    soft(cover, 0.088 * s, 0.014, 0, 0.174, 0.02, 0.224, 0xffeac1);
    for (let j = 0; j < 11; j++)
      box(cover, 0.088 * s, 0.026, -0.086 + j * 0.014, 0.141, 0.002, 0.003, 0x867f73);
    batch(cover, 'pages' + s);
  }
  const cup = node(chest);
  tube(cup, 0, 0, 0, 0.071, 0.096, 0.071, 0xc56b34);
  tube(cup, 0, 0.049, 0, 0.076, 0.01, 0.076, 0xffe6c4);
  tube(cup, 0, 0.055, 0, 0.069, 0.005, 0.069, 0x81381e);
  batch(cup, 'cupped');
  const phone = node(chest);
  soft(phone, 0, 0, 0, 0.075, 0.15, 0.011, 0x131c29);
  box(phone, 0, 0, -0.006, 0.067, 0.136, 0.003, 0x9bdded);
  for (let i = 0; i < 2; i++) oval(phone, -0.02, 0.058 - i * 0.021, 0.006, 0.017, 0.017, 0.006, 0x414859);
  batch(phone, 'smartphone');
  const sides = [];
  for (const s of [-1, 1]) {
    const arm = node(chest, 0.189 * s * width, 0.483, 0),
      elbow = node(chest),
      hand = node(chest);
    const sleeve = shirt(
      loft(
        arm,
        'sleeve',
        [
          [-0.29, 0.056, 0.061],
          [-0.267, 0.061, 0.065, 0, 0.02],
          [-0.2, 0.062, 0.068, 0, 0.02],
          [-0.11, 0.066, 0.07, 0, 0.016],
          [-0.024, 0.071, 0.077],
          [0.017, 0.063, 0.071],
          [0.05, 0.041, 0.041],
          [0.057, 0.002, 0.002],
        ],
        teal,
        0.043,
      ),
    );
    sleeve.scale.x = width;
    tube(arm, 0, -0.265, 0, 0.13, 0.044, 0.132, female ? gold : 0x293649);
    oval(elbow, 0, 0, 0, 0.098, 0.102, 0.104, skin);
    oval(hand, 0, 0, 0, 0.054, 0.057, 0.067, skin);
    loft(
      elbow,
      'forearm',
      [
        [-0.278, 0.027, 0.035],
        [-0.213, 0.032, 0.039],
        [-0.151, 0.038, 0.045],
        [-0.081, 0.048, 0.051],
        [-0.021, 0.046, 0.048],
        [0.03, 0.034, 0.039],
      ],
      skin,
    );
    if (s < 0 || female) tube(elbow, 0, -0.236, 0, 0.072, 0.023, 0.085, female ? gold : 0x191e25);
    if (!female && s < 0) oval(elbow, -0.032, -0.236, 0, 0.013, 0.044, 0.043, 0x8392a6);
    oval(hand, 0, -0.04, 0.003, 0.046, 0.107, 0.081, skin);
    for (let k = 0; k < 4; k++) {
      const length = [0.063, 0.08, 0.084, 0.077][k];
      oval(
        hand,
        -0.008 * s,
        -0.068 - length * 0.43,
        (k - 1.5) * 0.0175,
        0.02,
        length,
        0.02,
        skin,
      ).rotation.z = -0.21 * s;
    }
    oval(hand, -0.016 * s, -0.044, 0.04, 0.025, 0.072, 0.024, skin).rotation.x = -0.48;
    const thigh = node(hip, s * 0.087, 0, 0),
      shin = node(thigh, 0, -0.422, 0),
      shoe = node(shin, 0, -0.428, 0);
    loft(
      thigh,
      'thigh',
      [
        [-0.457, 0.06, 0.065],
        [-0.409, 0.072, 0.077, 0, 0.035],
        [-0.34, 0.07, 0.083, 0, 0.02],
        [-0.255, 0.077, 0.09],
        [-0.125, 0.092, 0.102],
        [-0.025, 0.09, 0.097],
        [0.043, 0.051, 0.06],
      ],
      pants,
    );
    loft(
      shin,
      'shin',
      [
        [-0.437, 0.055, 0.059],
        [-0.409, 0.058, 0.062, 0, 0.034],
        [-0.374, 0.054, 0.052, 0, 0.038],
        [-0.302, 0.051, 0.057],
        [-0.16, 0.066, 0.079, -0.011],
        [-0.107, 0.069, 0.08, -0.012],
        [-0.03, 0.061, 0.068, 0, 0.024],
        [0.03, 0.06, 0.061],
      ],
      pants,
    );
    oval(shin, 0, 0, 0, 0.144, 0.141, 0.151, pants);
    batch(shin, look + 'shin');
    soft(shoe, 0, -0.063, 0.062, 0.118, 0.034, 0.266, 0xfff5d9);
    oval(shoe, 0, -0.031, 0.084, 0.121, 0.084, 0.224, female ? 0xd67a55 : 0xe4e0cc);
    soft(shoe, 0, -0.011, -0.009, 0.121, 0.09, 0.123, female ? 0xd67a55 : 0xe4e0cc);
    for (let j = 0; j < 4; j++)
      soft(shoe, 0, 0.012 - j * 0.005, 0.057 + j * 0.018, 0.084, 0.009, 0.009, 0xfffbef);
    for (let j = 0; j < 3; j++)
      box(shoe, 0.057 * s, -0.023, 0.011 + j * 0.02, 0.009, 0.044, 0.01, 0x22455b).rotation.x = -0.48;
    batch(hand, look + 'hand' + s);
    batch(elbow, look + 'elbow' + s);
    batch(arm, look + 'upper');
    batch(shoe, look + 'shoe' + s);
    sides.push({ s, arm, elbow, hand, thigh, shin, shoe });
  }
  batch(chest, look + 'torso');
  const blob = shadow();
  blob.rotation.x = -PI / 2;
  root.add(blob);
  let tween,
    walk = 0,
    speed = 0,
    last = 0,
    phase = 0,
    hasBook = false;
  const actions = [
    'sit',
    'study',
    'type',
    'tea',
    'sleep',
    'wave',
    'dance',
    'crouch',
    'namaste',
    'salute',
    'clap',
    'selfie',
    'laugh',
    'heart',
    'stretch',
    'phone',
    'read',
  ];
  const mix = Object.fromEntries(actions.map((key) => [key, 0]));
  function pose(name, instant = false) {
    if (name === 'greet') name = 'namaste';
    const goals = Object.fromEntries(actions.map((key) => [key, +(name === key)]));
    if (name === 'study' || name === 'eat' || name === 'type') goals.sit = 1;
    tween?.stop();
    if (instant) {
      Object.assign(mix, goals);
      tween = null;
    } else tween = new Tween(mix).to(goals, 300).easing(Easing.Quadratic.InOut).start();
  }
  function wear(ready, items = []) {
    id.visible = ready;
    bag.visible = items.includes('bag');
    hasBook = items.includes('book');
    pen.visible = items.includes('pen');
    tails.position.z = bag.visible ? -0.357 : -0.133;
  }

  // Two-link arms track props in chest space. The bend plane is biased
  // outwards and down so the elbows stay on the correct side of the torso.
  const down = new T.Vector3(0, -1, 0),
    axis = new T.Vector3(),
    pole = new T.Vector3(),
    delta = new T.Vector3();
  function reach({ s, arm, elbow, hand }, x, y, z) {
    hand.position.set(x, y, z);
    axis.subVectors(hand.position, arm.position);
    const len = clamp(axis.length(), 0.042, 0.569);
    axis.normalize();
    hand.position.copy(arm.position).addScaledVector(axis, len);
    const along = (len * len + 0.3 ** 2 - 0.27 ** 2) / (2 * len);
    pole.set(s * 0.53, -1, -0.76);
    pole.addScaledVector(axis, -pole.dot(axis)).normalize();
    elbow.position
      .copy(arm.position)
      .addScaledVector(axis, along)
      .addScaledVector(pole, sqrt(max(0, 0.09 - along * along)));
    arm.quaternion.setFromUnitVectors(down, delta.subVectors(elbow.position, arm.position).normalize());
    elbow.quaternion.setFromUnitVectors(down, delta.subVectors(hand.position, elbow.position).normalize());
  }
  const offset = female ? 2.13 : 0;
  function tick(time, step = 0, jump = 0) {
    tween?.update(time);
    const dt = last && time > last ? clamp((time - last) / 1000, 0.003, 0.13) : 0.016;
    last = time;
    speed += (clamp(step / dt, 0, 8) - speed) * (1 - exp(-dt * 10));
    walk += (clamp(speed / 0.58, 0, 1) - walk) * (1 - exp(-dt * 18));
    const run = clamp((speed - 2.75) / 3, 0, 1),
      t = time * 0.001 + offset;
    const air = clamp(jump * 3.8, 0, 1);
    const stride = 1.45 + run * 1.31;
    if (step > 0 && step < 1.35) phase += min((step * rad) / stride, dt * 16);
    const {
      sit,
      study,
      tea,
      sleep,
      wave,
      dance,
      crouch,
      namaste,
      salute,
      clap,
      selfie,
      laugh,
      heart,
      stretch,
      phone: mobile,
      read,
      type,
    } = mix;
    const sway = cos(phase),
      move = walk * (1 - air),
      bounce = abs(sin(phase)),
      breath = sin(t * 2.3);
    const beat = sin(t * 5.5),
      reading = study + read;
    const y =
      0.924 +
      move * (-0.059 + (0.052 + 0.061 * run) * bounce) +
      breath * 0.0019 -
      0.063 * dance * abs(beat) -
      0.328 * crouch;
    hip.position.y = T.MathUtils.lerp(y, 0.53 / scale, sit);
    hip.position.x = 0.019 * move * sin(phase) + 0.041 * dance * beat;
    hip.rotation.x = (-PI / 2) * sleep;
    chest.rotation.x =
      0.011 * breath +
      move * (0.049 + 0.21 * run) +
      0.29 * crouch +
      0.18 * study +
      0.13 * type +
      0.18 * namaste -
      0.165 * laugh;
    chest.rotation.z = 0.018 * breath - 0.036 * move * sin(phase) + 0.18 * dance * beat - 0.097 * selfie;
    chest.rotation.y = -0.127 * move * sway + 0.021 * sin(t) + 0.14 * dance * cos(t * 4);
    head.rotation.x =
      0.021 * sin(t * 2) +
      0.27 * reading +
      0.14 * type +
      0.24 * namaste +
      0.32 * mobile -
      0.21 * laugh -
      0.056 * selfie -
      0.14 * run -
      0.11 * tea +
      0.077 * laugh * sin(t * 12);
    head.rotation.y =
      0.09 * sin(t * 0.84) * (1 - walk) +
      0.078 * move * sway +
      0.16 * selfie +
      0.115 * mobile +
      0.15 * dance * sin(t * 4);
    head.rotation.z = -0.061 * selfie - 0.045 * dance * beat;
    blink((t + 0.23) % 4.63 < 0.124);
    blob.position.y = 0.024 - jump;
    blob.scale.setScalar(1 + air * 0.21);
    blob.visible = sleep < 0.5;
    braid.rotation.x = 0.09 + 0.05 * sin(t * 2.2) + move * (0.09 + 0.086 * run + 0.083 * bounce);
    braid.rotation.z = 0.054 * sin(t * 2) + move * 0.16 * sin(phase - 0.38);
    braid.position.z = bag.visible ? -0.314 : -0.121;
    tails.rotation.x = 0.046 + 0.018 * breath + 0.22 * move + 0.069 * sin(phase) * move;
    tails.rotation.z = -0.085 * move * sin(phase) - 0.064 * dance * beat;
    kurti.rotation.x = -1.46 * sit - 0.67 * crouch - 0.31 * air;
    lap.visible = sit > 0.68;
    kurti.visible = !lap.visible;
    kurti.scale.z = 1 + 0.68 * move + 0.42 * air + 0.32 * crouch;
    id.rotation.x = -0.092 + min(0, -chest.rotation.x) - 0.13 * move * bounce;
    id.rotation.z = 0.056 * move * sin(phase);
    const sip = tea * (0.5 + 0.5 * cos(t * 2));
    cup.visible = tea > 0.28;
    cup.position.set(-0.117 + 0.092 * sip, 0.303 + 0.359 * sip, 0.29 - 0.116 * sip);
    cup.rotation.x = -0.47 * sip;
    phone.visible = mobile + selfie > 0.27;
    phone.position.set(
      0.096 + 0.15 * selfie,
      0.35 + 0.245 * selfie + 0.008 * sin(t * 3),
      0.405 + 0.207 * selfie,
    );
    phone.rotation.x = -0.41 * mobile - 0.14 * selfie;
    phone.rotation.y = 0.15 * selfie;
    openBook.visible = reading > 0.27;
    openBook.position.set(0, 0.24 + 0.054 * read, 0.359);
    openBook.rotation.x = -0.35 - 0.17 * read;
    carry.visible = hasBook && !openBook.visible;
    for (const side of sides) {
      const { s, hand, thigh, shin, shoe } = side;
      // Stance moves the foot backwards at ground speed. Swing raises the
      // heel as it accelerates through, then extends forward for contact.
      const u = (phase / rad + (s > 0 ? 0.5 : 0)) % 1;
      const contact = 0.5 - 0.205 * run,
        flight = clamp((u - contact) / (1 - contact), 0, 1);
      const progress = flight * flight * (3 - 2 * flight);
      const lift = sin(PI * flight) ** 2;
      const lead = u < contact ? 0.5 - u / contact : progress - 0.5;
      const forward = lead * stride * contact * move;
      const heel = lift * (0.136 + 0.249 * run) * move;
      const downDist = hip.position.y - 0.08 - heel;
      const length = clamp(Math.hypot(downDist, forward), 0.14, 0.8499);
      const knee = 2 * Math.acos(length / 0.85);
      const hipAngle = -Math.atan2(forward, downDist) - knee * 0.5;
      thigh.rotation.x =
        hipAngle * (1 - sit - crouch - air) -
        1.51 * sit -
        0.84 * crouch -
        (s > 0 ? 1.23 : 0.42) * air -
        0.29 * dance * max(0, s * beat);
      shin.rotation.x =
        knee * (1 - sit - crouch - air) +
        1.58 * sit +
        1.824 * crouch +
        air * (s > 0 ? 0.91 : 1.23) +
        0.5 * dance * max(0, s * beat);
      shoe.rotation.x =
        -thigh.rotation.x - shin.rotation.x + 0.49 * lift * move - 0.05 * move * cos(phase) + 0.25 * air;
      shoe.rotation.y = 0.052 * s;
      const swing = s * sway * move;
      let x = 0.255 * s * width,
        y = -0.055 + 0.052 * move + 0.145 * run,
        z = 0.048 + swing * (0.299 + 0.114 * run) + 0.136 * run;
      let angle = -0.13 - 0.3 * walk - 0.53 * run,
        roll = 0;
      function aim(k, X, Y, Z, pitch = -1.45, r = 0) {
        x += (X - x) * k;
        y += (Y - y) * k;
        z += (Z - z) * k;
        angle += (pitch - angle) * k;
        roll += (r - roll) * k;
      }
      aim(air, s * 0.416, 0.26 + 0.173 * s, 0.27, -1.18, s * 0.62);
      aim(crouch, s * 0.221, 0.11, 0.385, -1.76);
      aim(sit, s * 0.186, 0.129, 0.348, -1.37);
      aim(type, s * (0.09 + 0.015 * sin(t * 4)), 0.308 + 0.012 * sin(t * 17 + s), 0.424, -1.4);
      aim(reading, s * 0.151, 0.206 + 0.054 * read, 0.284, -1.85);
      aim(namaste, 0.018 * s, 0.325, 0.244, -PI);
      aim(clap, (0.022 + 0.139 * (0.5 + 0.5 * sin(t * 12))) * s, 0.352, 0.354, -2.47);
      aim(heart, 0.074 * s, 0.883, 0.11, -0.7, s * 0.85);
      aim(stretch, 0.109 * s, 0.998, 0.074, -PI, s * 0.18);
      aim(laugh, 0.121 * s, 0.243 + 0.031 * cos(t * 13 + s), 0.176, -1.87, -s * 0.79);
      aim(
        dance,
        (0.334 + 0.064 * beat) * s,
        0.593 + s * 0.245 * beat,
        0.213 + 0.044 * sin(t * 6),
        -2.45,
        s * 0.64,
      );
      if (s > 0) {
        aim(salute, 0.156, 0.727, 0.119, -2.25, 0.96);
        aim(wave, 0.316 + 0.079 * sin(t * 8), 0.716, 0.177, -PI, 0.4 * sin(t * 8));
        aim(
          selfie + mobile,
          phone.position.x + 0.04,
          phone.position.y - 0.075,
          phone.position.z - 0.04,
          -2.46,
        );
      } else {
        aim(tea, cup.position.x - 0.058, cup.position.y - 0.041, cup.position.z - 0.043, -2.05);
        aim(selfie, -0.217, 0.531, 0.212, -PI, -0.38);
        aim(mobile, -0.054, 0.301 + 0.012 * cos(t * 7), 0.311, -1.99, -0.52);
      }
      reach(side, x, y, z);
      hand.rotation.set(angle, 0, roll);
      if (s < 0) carry.position.copy(hand.position).add(delta.set(0.041, -0.101, 0.022));
    }
  }
  wear(true);
  tick(0);
  return { root, wear, pose, tick };
}
