import * as T from 'three';
import { at } from './reunion.mjs';

const { PI, sin, cos } = Math;
const tyre = 0x222126,
  charcoal = 0x323135,
  steel = 0xaeb9bb,
  cream = 0xfff3cd;
const rubber = 0,
  enamel = 1,
  chrome = 2;

// One atlas also packs the surface finishes. Ordinary vertices sample a white
// swatch and use their own colour. Signs use the full decal rectangle.
function streetMaterial() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, 1024, 512);
  function banner(x, y, w, h, bg, text, ink, size) {
    ctx.fillStyle = bg;
    ctx.fillRect(x, y, w, h);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + size + 'px Arial, sans-serif';
    ctx.fillStyle = ink;
    ctx.fillText(text, x + w / 2, y + h * 0.54, w * 0.92);
  }
  banner(0, 0, 1024, 126, '#0e554a', 'లెమన్ సోడా', '#ffde62', 98);
  banner(0, 126, 1024, 86, '#0e554a', 'FRESH LIME SODA   •   ₹20', '#fff5da', 62);
  banner(0, 212, 512, 132, '#ffbd2c', 'TG 03  •  2468', '#19201f', 74);
  banner(512, 212, 512, 132, '#faf6df', 'TS 03  •  4521', '#19201f', 74);
  banner(0, 344, 1024, 84, '#171c21', '★    HANAMKONDA    ★', '#f9d29d', 65);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const finish = new T.DataTexture(
    new Uint8Array([
      0, 220, 0, 255, 0, 92, 32, 255, 0, 69, 162, 255, 0, 200, 0, 255, 0, 200, 0, 255, 0, 200, 0, 255,
    ]),
    3,
    2,
  );
  finish.needsUpdate = true;
  return new T.MeshStandardMaterial({
    map,
    vertexColors: true,
    metalness: 1,
    roughness: 1,
    roughnessMap: finish,
    metalnessMap: finish,
  });
}

// Bake the small parts of each model once. Reuse the resulting indexed
// geometry at all sites, including the separately tintable scooter shells.
function template() {
  const positions = [],
    colors = [],
    normals = [],
    uv = [],
    indices = [];
  const transform = new T.Object3D(),
    color = new T.Color(),
    p = new T.Vector3();
  const cube = new T.BoxGeometry(),
    cylinder = new T.CylinderGeometry(0.5, 0.5, 1, 12),
    sphere = new T.SphereGeometry(0.5, 10, 7),
    sign = new T.PlaneGeometry();
  const up = new T.Vector3(0, 1, 0);
  function part(geo, x, y, z, width, height, depth, tint, surface = rubber, rx = 0, ry = 0, rz = 0) {
    const start = positions.length / 3;
    transform.position.set(x, y, z);
    transform.scale.set(width, height, depth);
    if (rx.isQuaternion) transform.quaternion.copy(rx);
    else transform.rotation.set(rx, ry, rz, 'YXZ');
    transform.updateMatrix();
    const matrix = new T.Matrix3().getNormalMatrix(transform.matrix);
    const { position, normal } = geo.attributes;
    color.set(tint);
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i).applyMatrix4(transform.matrix);
      positions.push(p.x, p.y, p.z);
      p.fromBufferAttribute(normal, i).applyNormalMatrix(matrix);
      normals.push(p.x, p.y, p.z);
      colors.push(color.r, color.g, color.b);
      if (Array.isArray(surface)) {
        const [u, v, w, h] = surface;
        uv.push(
          (u + w * geo.attributes.uv.getX(i)) / 1024,
          1 - (v + h * (1 - geo.attributes.uv.getY(i))) / 512,
        );
      } else uv.push((surface + 0.5) / 3, 0.065);
    }
    for (const i of geo.index.array) indices.push(start + i);
  }
  function rod(a, b, diameter, tint, surface) {
    const line = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
    const length = line.length();
    const midpoint = line.clone().multiplyScalar(0.5).add(new T.Vector3().fromArray(a));
    part(
      cylinder,
      ...midpoint,
      diameter,
      length,
      diameter,
      tint,
      surface,
      new T.Quaternion().setFromUnitVectors(up, line.normalize()),
    );
  }
  // Rounded horizontal sections control wheel arches, cowl tapers and roof curvature.
  function shell(rows, tint, surface, exponent = 0.53) {
    const points = [],
      faces = [],
      segments = 20;
    const bend = (v) => Math.sign(v) * Math.abs(v) ** exponent;
    rows.forEach(([y, w, d, z], j) => {
      for (let i = 0; i < segments; i++) {
        const a = (i * 2 * PI) / segments;
        points.push((w * bend(sin(a))) / 2, y, z + (d * bend(cos(a))) / 2);
        if (!j) continue;
        const k = (j - 1) * segments + i,
          next = k + (i === segments - 1 ? 1 - segments : 1);
        faces.push(k, next, k + segments, next, next + segments, k + segments);
      }
    });
    const end = (rows.length - 1) * segments;
    for (let i = 1; i < segments - 1; i++) faces.push(0, i + 1, i, end, end + i, end + i + 1);
    const shape = new T.BufferGeometry();
    shape.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    shape.setIndex(faces);
    shape.computeVertexNormals();
    part(shape, 0, 0, 0, 1, 1, 1, tint, surface);
  }
  function geometry() {
    const g = new T.BufferGeometry();
    for (const [key, data, size] of [
      ['position', positions, 3],
      ['color', colors, 3],
      ['normal', normals, 3],
      ['uv', uv, 2],
    ])
      g.setAttribute(key, new T.Float32BufferAttribute(data, size));
    g.setIndex(indices);
    return g;
  }
  return {
    part,
    shell,
    rod,
    geometry,
    box: (...args) => part(cube, ...args),
    oval: (...args) => part(sphere, ...args),
    cyl: (...args) => part(cylinder, ...args),
    decal: (x, y, z, w, h, art, angle = 0) => part(sign, x, y, z, w, h, 1, 0xffffff, art, 0, angle),
  };
}

function wheel(t, x, z, radius) {
  const axis = [rubber, 0, 0, PI / 2];
  t.part(
    new T.TorusGeometry(0.375, 0.125, 7, 20),
    x,
    radius,
    z,
    2 * radius,
    2 * radius,
    0.55,
    tyre,
    rubber,
    0,
    PI / 2,
  );
  t.cyl(x, radius, z, radius * 1.2, 0.114, radius * 1.2, 0x838587, chrome, 0, 0, PI / 2);
  t.cyl(x, radius, z, radius * 0.91, 0.118, radius * 0.91, charcoal, ...axis);
  for (let i = 0; i < 4; i++) t.box(x, radius, z, 0.128, 0.022, radius, steel, chrome, (i * PI) / 4);
  t.cyl(x, radius, z, 0.084, 0.149, 0.084, 0x6f7374, ...axis);
}

function scooter() {
  const body = template(),
    t = template();
  for (const s of [-1, 1]) {
    wheel(t, 0, s * 0.61, 0.246);
    t.rod([0.093 * s, 0.24, 0.61], [0.093 * s, 0.71, 0.48], 0.048, steel, chrome);
    t.rod([0.095 * s, 0.24, -0.61], [0.095 * s, 0.45, -0.22], 0.072, charcoal);
    t.rod([0.22 * s, 1.02, 0.4], [0.34 * s, 1.26, 0.39], 0.016, steel, chrome);
    t.oval(0.36 * s, 1.26, 0.39, 0.14, 0.095, 0.06, charcoal);
    t.oval(0.36 * s, 1.26, 0.369, 0.12, 0.078, 0.029, 0xa5bcc3, chrome);
    t.rod([0.13 * s, 1.03, 0.39], [0.35 * s, 1.02, 0.32], 0.044, tyre);
    t.oval(s * 0.154, 1.052, 0.473, 0.097, 0.053, 0.056, 0xff981a, enamel);
    t.rod([0.083 * s, 0.32, -0.2], [0.125 * s, 0.01, -0.1], 0.023, charcoal);
  }
  t.box(0, 0.27, 0.08, 0.41, 0.07, 0.68, charcoal);
  t.rod([0.16, 0.23, -0.32], [0.16, 0.34, -0.8], 0.113, charcoal);
  t.rod([0.187, 0.235, -0.35], [0.187, 0.33, -0.766], 0.09, steel, chrome);
  t.shell(
    [
      [0.68, 0.39, 0.78, -0.37],
      [0.74, 0.46, 0.88, -0.37],
      [0.79, 0.39, 0.79, -0.39],
      [0.806, 0.27, 0.61, -0.42],
    ],
    0x322c2a,
    rubber,
  );
  t.oval(0, 0.656, -0.813, 0.31, 0.099, 0.068, 0xbf2012, enamel);
  t.box(0, 0.477, -0.822, 0.234, 0.103, 0.036, tyre);
  t.decal(0, 0.48, -0.842, 0.214, 0.076, [516, 217, 504, 122], PI);
  t.oval(0, 1.052, 0.51, 0.244, 0.168, 0.096, steel, chrome);
  t.oval(0, 1.052, 0.528, 0.212, 0.142, 0.087, 0xe6f4ee, enamel);
  t.rod([0, 0.9, 0.4], [0, 1.065, 0.4], 0.086, charcoal);
  t.oval(0, 0.79, 0.557, 0.127, 0.16, 0.044, 0x34383a, enamel);
  body.shell(
    [
      [0.27, 0.33, 0.27, -0.3],
      [0.43, 0.46, 0.81, -0.37],
      [0.54, 0.51, 0.92, -0.39],
      [0.684, 0.48, 0.88, -0.39],
      [0.718, 0.42, 0.79, -0.39],
    ],
    0xffffff,
    enamel,
  );
  body.shell(
    [
      [0.27, 0.38, 0.23, 0.35],
      [0.52, 0.45, 0.16, 0.49],
      [0.79, 0.407, 0.18, 0.468],
      [0.968, 0.28, 0.139, 0.403],
    ],
    0xffffff,
    enamel,
  );
  body.oval(0, 0.483, 0.665, 0.238, 0.131, 0.456, 0xffffff, enamel);
  body.oval(0, 1.052, 0.402, 0.462, 0.192, 0.241, 0xffffff, enamel);
  return [t.geometry(), body.geometry()];
}

function auto() {
  const t = template(),
    yellow = 0xf6ac25,
    vinyl = 0x25252a;
  wheel(t, 0, 1.012, 0.245);
  t.box(0, 0.29, -0.225, 1.072, 0.115, 1.856, tyre);
  t.shell(
    [
      [0.33, 1.19, 2.06, -0.185],
      [0.41, 1.335, 2.245, -0.12],
      [0.475, 1.356, 2.226, -0.12],
    ],
    yellow,
    enamel,
  );
  // Folded canvas, fixed rear window and curved passenger bench.
  t.shell(
    [
      [1.575, 1.364, 2.14, -0.18],
      [1.685, 1.391, 2.18, -0.18],
      [1.766, 1.25, 2.041, -0.18],
      [1.799, 0.99, 1.89, -0.18],
    ],
    vinyl,
    rubber,
    0.35,
  );
  t.box(0, 1.256, -1.163, 1.28, 0.763, 0.119, vinyl);
  t.box(0, 1.323, -1.232, 0.75, 0.323, 0.025, 0x555456);
  t.box(0, 1.323, -1.247, 0.702, 0.286, 0.014, 0x425661, enamel);
  t.shell(
    [
      [0.396, 1.26, 0.791, -0.851],
      [0.72, 1.352, 0.804, -0.847],
      [0.947, 1.308, 0.732, -0.849],
    ],
    yellow,
    enamel,
    0.35,
  );
  t.box(0, 0.699, -0.708, 1.204, 0.157, 0.469, 0x803a30);
  t.box(0, 0.921, -0.937, 1.211, 0.381, 0.14, 0x653026, rubber, -0.12);
  t.cyl(0, 0.533, 0.21, 0.22, 0.222, 0.22, tyre);
  t.box(0, 0.681, 0.21, 0.56, 0.111, 0.37, vinyl);
  t.box(0, 0.915, 0.01, 0.52, 0.431, 0.092, vinyl, rubber, -0.081);
  t.rod([0, 0.511, 0.79], [0, 0.97, 0.605], 0.061, charcoal);
  t.rod([-0.296, 0.97, 0.605], [0.296, 0.97, 0.605], 0.044, tyre);
  // Tapered cowl and wraparound windscreen.
  t.shell(
    [
      [0.405, 1.086, 0.43, 0.825],
      [0.583, 1.224, 0.514, 0.859],
      [0.89, 1.267, 0.418, 0.914],
      [1.026, 1.224, 0.378, 0.905],
    ],
    yellow,
    enamel,
  );
  t.shell(
    [
      [1.013, 1.237, 0.397, 0.905],
      [1.09, 1.256, 0.368, 0.897],
      [1.597, 1.206, 0.364, 0.728],
    ],
    vinyl,
    rubber,
  );
  t.shell(
    [
      [1.08, 1.273, 0.393, 0.893],
      [1.519, 1.209, 0.391, 0.75],
    ],
    0x405967,
    enamel,
  );
  t.rod([-0.07, 1.069, 1.112], [0.342, 1.405, 0.958], 0.024, tyre);
  t.rod([0.157, 1.175, 1.057], [0.438, 1.45, 0.918], 0.033, tyre);
  t.decal(0, 1.564, 0.947, 0.836, 0.084, [5, 348, 1014, 76]);
  t.oval(0, 0.507, 1.061, 0.338, 0.182, 0.601, yellow, enamel);
  t.box(0, 0.701, 1.123, 0.462, 0.139, 0.044, charcoal);
  t.decal(0, 0.701, 1.147, 0.436, 0.122, [4, 216, 504, 124]);
  t.decal(0, 0.586, -1.267, 0.436, 0.122, [4, 216, 504, 124], PI);
  for (const s of [-1, 1]) {
    const x = 0.652 * s;
    wheel(t, s * 0.567, -0.773, 0.245);
    t.oval(x, 0.484, -0.777, 0.154, 0.171, 0.707, yellow, enamel);
    t.box(x, 0.415, -0.084, 0.145, 0.047, 0.709, steel, chrome);
    t.box(x, 0.706, -0.841, 0.039, 0.062, 0.586, 0x33715f, enamel);
    t.rod([x, 0.475, 0.028], [x, 1.632, 0.028], 0.039, steel, chrome);
    t.rod([x, 0.475, -0.486], [x, 1.632, -0.486], 0.041, vinyl);
    t.rod([x, 0.906, 0.028], [x, 0.906, -0.486], 0.035, steel, chrome);
    t.rod([x, 1.563, -1.166], [x, 1.563, 0.566], 0.096, charcoal);
    t.box(x * 0.953, 1.247, -1.033, 0.076, 0.668, 0.343, vinyl);
    t.rod([x * 0.883, 1.019, 0.97], [x * 1.169, 1.21, 0.842], 0.021, steel, chrome);
    t.oval(x * 1.178, 1.245, 0.846, 0.165, 0.149, 0.061, tyre);
    t.oval(x * 1.178, 1.245, 0.826, 0.142, 0.124, 0.045, 0x80969a, chrome);
    t.rod([s * 0.099, 0.245, 1.012], [s * 0.099, 0.595, 0.898], 0.051, steel, chrome);
    t.oval(s * 0.422, 0.763, 1.063, 0.257, 0.229, 0.148, vinyl);
    t.oval(s * 0.422, 0.763, 1.096, 0.195, 0.17, 0.117, 0xf7edd3, enamel);
    t.oval(s * 0.443, 0.921, 1.047, 0.144, 0.061, 0.078, 0xe65017, enamel);
    t.box(s * 0.475, 0.666, -1.215, 0.118, 0.247, 0.054, 0xa8201c, enamel);
  }
  for (let k = 0; k < 4; k++) t.box(0, 0.714 + k * 0.053, -1.25 + k * 0.008, 0.65, 0.025, 0.024, charcoal);
  return t.geometry();
}

function limeCart() {
  const t = template(),
    green = 0x116751,
    wood = 0xb97843,
    skin = 0x8c4e34;
  const ring = new T.TorusGeometry(0.311, 0.025, 5, 24);
  t.box(0, 0.714, 0, 1.85, 0.28, 0.835, green);
  t.box(0, 0.863, 0, 1.96, 0.068, 0.872, 0xefe0b8);
  t.box(0, 0.691, 0.435, 1.737, 0.372, 0.05, 0xf6b431);
  t.decal(0, 0.69, 0.462, 1.68, 0.332, [5, 5, 1014, 202]);
  t.rod([-1.08, 0.336, 0], [1.08, 0.336, 0], 0.058, charcoal);
  for (const s of [-1, 1]) {
    const x = 0.967 * s;
    t.part(ring, x, 0.336, 0, 1, 1, 1, tyre, rubber, 0, PI / 2);
    for (let i = 0; i < 9; i++) t.box(x, 0.336, 0, 0.012, 0.012, 0.6, steel, chrome, (PI * i) / 9);
    t.rod([x * 0.74, 0.338, 0], [x * 0.74, 0.611, 0], 0.078, charcoal);
    t.rod([x * 0.756, 0, -0.336], [x * 0.756, 0.677, -0.336], 0.049, charcoal);
    t.rod([x, 0.783, 0.351], [x * 1.316, 0.783, 0.351], 0.066, wood);
  }
  // Segmented canvas parasol and exposed ribs.
  t.cyl(-0.223, 1.72, 0, 0.042, 1.94, 0.042, steel, chrome);
  const panels = 12;
  for (let i = 0; i < panels; i++) {
    const a = (i * 2 * PI) / panels;
    const fabric = [0xec7628, 0xf7daa2, 0x129f91, 0xffcb40][i % 4];
    for (const [top, base, h, y] of [
      [0.006, 0.811, 0.197, 2.539],
      [0.811, 1.425, 0.256, 2.312],
      [1.425, 1.439, 0.172, 2.098],
    ]) {
      const strip = new T.CylinderGeometry(top, base, h, 3, 1, true, a, (2 * PI) / panels);
      t.part(strip, -0.223, y, 0, 1, 1, 1, fabric);
      // The canopy must also be visible while standing beneath it.
      const index = strip.index.array;
      for (let k = 0; k < index.length; k += 3) [index[k], index[k + 2]] = [index[k + 2], index[k]];
      strip.computeVertexNormals();
      t.part(strip, -0.223, y, 0, 1, 1, 1, fabric);
    }
    t.rod([-0.223, 2.568, 0], [-0.223 + sin(a) * 1.408, 2.172, cos(a) * 1.408], 0.016, steel);
  }
  t.oval(-0.223, 2.647, 0, 0.142, 0.124, 0.142, green);
  // Wooden fruit tray, hand press, glass soda bottles and stacks of cups.
  for (const s of [-1, 1]) {
    t.box(0.442, 0.949, 0.121 + s * 0.15, 0.686, 0.114, 0.02, wood);
    t.box(0.442 + s * 0.338, 0.949, 0.121, 0.029, 0.114, 0.309, wood);
  }
  for (let i = 0; i < 27; i++) {
    const k = i % 18;
    t.oval(
      0.18 + (k % 6) * 0.103 + (i % 2) * 0.012,
      0.993 + (i >= 18 ? 0.074 : 0),
      0.029 + Math.floor(k / 6) * 0.094,
      0.097,
      0.1,
      0.099,
      [0xb7c735, 0xf6c820, 0x91b128][i % 3],
      enamel,
    );
  }
  for (let i = 0; i < 5; i++) {
    const x = -0.842 + i * 0.108,
      shade = i % 2 ? 0x145838 : 0x45835c;
    t.cyl(x, 1.004, -0.09, 0.085, 0.218, 0.085, shade, enamel);
    t.oval(x, 1.103, -0.09, 0.086, 0.091, 0.086, shade, enamel);
    t.cyl(x, 1.166, -0.09, 0.037, 0.089, 0.037, shade, enamel);
    t.cyl(x, 1.214, -0.09, 0.044, 0.021, 0.044, 0xe56834, enamel);
    t.cyl(x, 1.021, -0.09, 0.088, 0.066, 0.088, cream);
  }
  for (let i = 0; i < 3; i++) t.cyl(-0.439 + i * 0.105, 0.98, 0.216, 0.084, 0.175, 0.084, cream);
  t.cyl(-0.723, 1.018, 0.19, 0.191, 0.248, 0.191, steel, chrome);
  t.rod([-0.745, 1.081, 0.19], [-0.876, 1.36, 0.19], 0.021, charcoal);
  // A vendor in a faded cotton shirt behind the counter.
  t.shell(
    [
      [0.743, 0.405, 0.28, -0.76],
      [1.082, 0.36, 0.29, -0.76],
      [1.365, 0.427, 0.266, -0.75],
      [1.442, 0.246, 0.193, -0.753],
    ],
    0x579bb4,
  );
  t.cyl(0, 1.468, -0.757, 0.128, 0.146, 0.134, skin);
  t.oval(0, 1.594, -0.736, 0.204, 0.283, 0.231, skin);
  t.oval(0, 1.665, -0.761, 0.219, 0.179, 0.235, tyre);
  t.oval(0, 1.577, -0.62, 0.036, 0.057, 0.037, skin);
  t.oval(0, 1.544, -0.625, 0.098, 0.02, 0.031, tyre);
  for (const s of [-1, 1]) {
    t.oval(s * 0.04, 1.606, -0.629, 0.02, 0.013, 0.011, tyre);
    t.oval(s * 0.103, 1.578, -0.74, 0.033, 0.062, 0.039, skin);
    t.rod([s * 0.11, 0.064, -0.75], [s * 0.092, 0.851, -0.75], 0.158, charcoal);
    t.oval(s * 0.114, 0.054, -0.71, 0.15, 0.107, 0.288, tyre);
    t.rod([s * 0.159, 1.359, -0.75], [s * 0.249, 1.158, -0.666], 0.149, 0x579bb4);
    t.rod([s * 0.23, 1.205, -0.69], [s * 0.281, 1.056, -0.576], 0.09, skin);
    t.rod([s * 0.281, 1.07, -0.582], [s * 0.183, 0.946, -0.318], 0.079, skin);
    t.oval(s * 0.174, 0.946, -0.296, 0.088, 0.069, 0.141, skin);
  }
  return t.geometry();
}

export function streetlife({ addObject, collision, terrain, lanes, c }) {
  const material = streetMaterial();
  const models = { auto: [auto()], cart: [limeCart()], scooter: scooter() };
  const sizes = { auto: [1.47, 2.65], cart: [2.37, 1.79], scooter: [0.64, 1.76] };
  const paint = [0x246682, 0x92272a, 0xf2e9ce, 0x35414a, 0x73aaa8, 0xdc773a, 0x5b475a];
  let serial = 0;
  const sites = new Map();
  function park(site, kind, u, v, turn) {
    const [x, z, a] = at(site, u, v, turn),
      y = terrain(x, z);
    const [w, d] = sizes[kind];
    // Test the yawed footprint, keeping the mapped traffic lanes and entrances clear.
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const px = x + (w * i * cos(a) + d * j * sin(a)) / 2;
        const pz = z + (d * j * cos(a) - w * i * sin(a)) / 2;
        if (
          !collision.clear(px, pz) ||
          lanes.some((test) => test(px, pz, 0.08)) ||
          Math.abs(terrain(px, pz) - y) > 0.045
        )
          return;
      }
    collision.box(x, z, w, d, a);
    if (c) {
      c.save();
      c.translate(x, z);
      c.rotate(-a);
      c.scale(w, d * 0.9);
      const shade = c.createRadialGradient(0, 0, 0.11, 0, 0, 0.9);
      shade.addColorStop(0, '#261e1a99');
      shade.addColorStop(1, '#261e1a00');
      c.fillStyle = shade;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
    if (!sites.has(site)) sites.set(site, {});
    const group = sites.get(site);
    (group[kind] ??= []).push({ x, z, a, y, tint: paint[serial++ % paint.length] });
  }
  park('gate1', 'cart', 11, 6, -0.29);
  park('canteen', 'cart', 5, 11.5, -0.36);
  park('stop', 'cart', -10, 0.5, 0.2);
  park('gate2', 'cart', -11, 6, 0.3);
  for (const [site, u, v, a] of [
    ['gate1', -9.2, 9.4, 0.56],
    ['gate1', -13, 9.7, 0.66],
    ['gate2', 9, 9, -1.16],
    ['stop', 8.7, 3.5, -1.44],
    ['babu', -10, 10.86, 1.35],
    ['mca', 16, 23, -1.05],
    ['admin', 16, 42, -0.8],
    ['canteen', -15, 21, 0.72],
    ['phule', 16, 48, -1.11],
    ['digital', -13, 20, 0.78],
  ])
    park(site, 'auto', u, v, a);
  for (const [site, u, v, n] of [
    ['gate1', 7.15, -8, 3],
    ['gate2', -7.36, -8.1, 3],
    ['stop', -8, 4.4, 3],
    ['mca', -8.7, 17.6, 5],
    ['mca', 10, 17.35, 3],
    ['digital', 7.2, 16, 4],
    ['babu', 8, 10.4, 4],
    ['library', -18.5, 24.5, 4],
    ['canteen', -3.9, 13.9, 2],
    ['admin', -19, 36.3, 4],
    ['pharmacy', 8, 17, 4],
    ['vidya', -7, 10.5, 3],
    ['phule', -8, 47, 3],
    ['women', 13, 20, 4],
    ['auditorium', -18, 37.5, 3],
    ['chemistry', 9, 18, 3],
    ['engineering', 16, 22, 4],
    ['sbi', -9, 12.6, 2],
  ])
    for (let i = 0; i < n; i++) {
      const s = Math.sign(u);
      park(site, 'scooter', u + s * i * 1.39, v + 0.22 * cos(i + u), s * (0.28 + 0.107 * sin(i + v)));
    }
  // One draw per model and paint layer at each local parking area. Retire
  // each whole cluster at aerial distances to save mobile vertex bandwidth.
  for (const [id, group] of sites) {
    const [ox, oz] = at(id, 0, 0);
    const lot = new T.LOD(),
      near = new T.Group();
    lot.name = 'Street · ' + id;
    lot.position.set(ox, 0, oz);
    for (const [kind, rows] of Object.entries(group)) {
      models[kind].forEach((geometry, layer) => {
        const mesh = new T.InstancedMesh(geometry, material, rows.length);
        mesh.name = kind;
        mesh.castShadow = mesh.receiveShadow = true;
        rows.forEach(({ x, z, y, a, tint }, i) => {
          mesh.setMatrixAt(i, new T.Matrix4().makeRotationY(a).setPosition(x - ox, y, z - oz));
          if (layer) mesh.setColorAt(i, new T.Color(tint));
        });
        near.add(mesh);
      });
    }
    lot.addLevel(near, 0);
    lot.addLevel(new T.Group(), 162, 0.12);
    addObject(lot);
  }
}
