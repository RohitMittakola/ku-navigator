import * as T from 'three';
import { box, tube, oval, soft, node, label, pack } from './student.js';
import { makeCollision } from './travel.js';
const navy = 0x21344b,
  wood = 0x9d5432,
  cream = 0xffedcd,
  metal = 0x384659;
function monitor(g, x, z, ry = 0) {
  const m = node(g, x, 0, z);
  m.rotation.y = ry;
  box(m, 0, 0.81, 0, 0.39, 0.05, 0.24, metal);
  box(m, 0, 0.99, 0, 0.06, 0.32, 0.052, metal);
  soft(m, 0, 1.18, 0, 0.75, 0.45, 0.067, navy);
  box(m, 0, 1.18, 0.036, 0.69, 0.39, 0.01, 0x183553);
  for (let k = 0; k < 7; k++)
    box(
      m,
      -0.21 + 0.035 * (k % 3),
      1.32 - k * 0.043,
      0.043,
      0.144 + 0.058 * (k % 4),
      0.015,
      0.01,
      [0x77ffd7, 0xffc75c, 0x87d3fd][k % 3],
    );
  box(m, 0, 0.801, 0.36, 0.59, 0.032, 0.21, navy);
  for (let j = 0; j < 4; j++) box(m, 0, 0.82, 0.29 + j * 0.047, 0.54, 0.008, 0.03, 0x939eac);
  oval(m, 0.39, 0.815, 0.32, 0.099, 0.067, 0.152, metal);
}
export function makeRoom(id, night = false) {
  let bag, clock;
  const g = new T.Scene(),
    collision = makeCollision();
  const dorm = id === 'dorm' || id === 'private',
    bath = id === 'wash',
    lab = ['lab', 'digital'].includes(id),
    library = id === 'library',
    classroom = id === 'class';
  const w = bath ? 2.65 : dorm ? 3.95 : 5.55,
    d = bath ? 2.7 : dorm ? 3.9 : 5.3;
  const solid = (x, z, a, b) => collision.box(x, z, a, b, 0);
  function table(x, z, width, depth = 0.72) {
    box(g, x, 0.746, z, width, 0.071, depth, 0xb77342);
    box(g, x, 0.657, z, width - 0.03, 0.1, depth - 0.04, wood);
    for (const s of [-1, 1])
      for (const k of [-1, 1])
        box(g, x + s * (width / 2 - 0.09), 0.36, z + k * (depth / 2 - 0.062), 0.048, 0.72, 0.048, metal);
    solid(x, z, width, depth);
  }
  function bench(x, z, width) {
    const leg = classroom ? 0x6f3e1f : metal;
    box(g, x, 0.433, z, width, 0.079, 0.4, 0xac6232);
    box(g, x, 0.82, z + 0.2, width, 0.257, 0.067, 0xab6741);
    for (const s of [-1, 1]) {
      box(g, x + s * (width / 2 - 0.12), 0.46, z + 0.19, 0.05, 0.92, 0.05, leg);
      box(g, x + s * (width / 2 - 0.12), 0.21, z - 0.16, 0.05, 0.42, 0.05, leg);
    }
    solid(x, z, width, 0.4);
  }
  const wallTint = id === 'lab' ? 0xf6f7f5 : classroom ? 0xf6eba4 : cream;
  const dadoTint = bath ? 0x469097 : id === 'lab' ? 0xe0e4e6 : classroom ? 0xeadc9c : 0x7ba69f;
  // An open aisle runs all the way to the interactive desk in each room.
  box(g, 0, -0.09, 0, w * 2, 0.18, d * 2, bath ? 0x79aeb7 : id === 'lab' ? 0xdde0db : 0xc3966b);
  for (let j = -Math.floor(w); j <= w; j++) box(g, j, 0.002, 0, 0.012, 0.004, d * 2, 0x996e58);
  for (let j = -Math.floor(d); j <= d; j++) box(g, 0, 0.003, j, w * 2, 0.004, 0.012, 0x996e58);
  for (const s of [-1, 1]) {
    box(g, 0, 1.88, s * d, 2 * w, 3.78, 0.15, wallTint).castShadow = false;
    solid(0, s * d, w * 2, 0.18);
    box(g, s * w, 1.88, 0, 0.15, 3.78, 2 * d, wallTint).castShadow = false;
    solid(s * w, 0, 0.18, d * 2);
    box(g, s * (w - 0.08), 0.48, 0, 0.05, 0.96, d * 2, dadoTint);
    box(g, 0, 0.48, s * (d - 0.08), w * 2, 0.96, 0.05, dadoTint);
    box(g, s * (w - 0.093), 0.079, 0, 0.06, 0.156, d * 2, metal);
    box(g, 0, 0.079, s * (d - 0.093), w * 2, 0.156, 0.06, metal);
  }
  box(g, 0, 3.82, 0, w * 2, 0.13, d * 2, 0xfff5d7).castShadow = false;
  const door = node(g, 0, 0, d - 0.13);
  door.rotation.y = Math.PI;
  box(door, 0, 1.21, 0, 1.52, 2.42, 0.15, 0x542e24);
  box(door, 0, 1.15, 0.08, 1.34, 2.3, 0.06, 0xb15d33);
  for (let i = -3; i <= 3; i++) box(door, 0.177 * i, 1.1, 0.114, 0.01, 2.19, 0.009, 0x864529);
  oval(door, 0.5, 1, 0.153, 0.097, 0.11, 0.18, 0xeebe68);
  label(door, 0, 1.73, 0.126, 1, 0.27, id === 'private' ? 'ROOM  204' : dorm ? 'ROOM  107' : 'EXIT');
  function windowBay(x, z, yaw) {
    const f = node(g, x, 0, z);
    f.rotation.y = yaw;
    box(f, 0, 2, 0, 2.87, 2.22, 0.097, metal);
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 450;
    const a = c.getContext('2d');
    const grad = a.createLinearGradient(0, 0, 0, 435);
    grad.addColorStop(0, night ? '#101735' : dorm ? '#7d91ba' : '#75bde6');
    grad.addColorStop(0.7, night ? '#394b73' : dorm ? '#ffbb79' : '#f3f6da');
    grad.addColorStop(1, '#efd791');
    a.fillStyle = grad;
    a.fillRect(0, 0, 640, 450);
    a.fillStyle = '#ffefb2';
    a.beginPath();
    a.arc(448, night ? 111 : 222, night ? 29 : 52, 0, 7);
    a.fill();
    if (night) for (let j = 0; j < 41; j++) a.fillRect((137 * j) % 640, (43 * j) % 264, 2, 2);
    for (let j = 0; j < 90; j++) {
      a.fillStyle = ['#537773', '#324f57', '#243e40'][Math.floor(j / 30)];
      a.beginPath();
      a.arc((137 * j) % 640, 340 + Math.sin(j * 0.9) * 60 + j * 1.13, 60 + ((j * 71) % 56), 0, 7);
      a.fill();
    }
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    const screen = new T.Mesh(new T.PlaneGeometry(2.68, 2.04), new T.MeshBasicMaterial({ map }));
    screen.position.set(0, 2, 0.052);
    f.add(screen);
    for (let j = -4; j <= 4; j++) box(f, j * 0.286, 2, 0.09, j === 0 ? 0.06 : 0.024, 2.06, 0.041, metal);
    box(f, 0, 2, 0.1, 2.68, 0.032, 0.04, metal);
    box(f, 0, 0.89, 0.064, 3, 0.095, 0.29, cream);
  }
  if (dorm) {
    windowBay(0, -d + 0.15, 0);
    for (const s of [-1, 1]) {
      const x = 2.71 * s;
      solid(x, -1.91, 1.36, 2.62);
      for (const k of [-1, 1])
        for (const a of [-1, 1]) box(g, x + 0.61 * k, 0.39, -1.9 + a * 1.22, 0.069, 0.76, 0.069, metal);
      box(g, x, 0.47, -1.92, 1.36, 0.14, 2.62, metal);
      soft(g, x, 0.58, -1.92, 1.33, 0.175, 2.56, id === 'private' ? 0xba6c84 : s > 0 ? 0x67b7be : 0xc76643);
      soft(g, x, 0.714, -2.9, 1.05, 0.143, 0.51, cream);
      for (let k = 0; k < 3; k++) box(g, x, 0.76 + k * 0.154, -3.214, 1.29, 0.041, 0.041, metal);
      soft(g, x, 0.729, -1.03, 1.36, 0.131, 0.82, s > 0 ? 0x276279 : 0xf2b557);
      for (let k = 0; k < 3; k++) box(g, x, 0.797, -0.91 - 0.11 * k, 1.29, 0.005, 0.04, cream);
      const cabinet = s * 2.76;
      box(g, cabinet, 1.27, 3.14, 1.6, 2.54, 0.94, 0x576e75);
      solid(cabinet, 3.14, 1.6, 0.94);
      for (const k of [-1, 1]) {
        box(g, cabinet + 0.39 * k, 1.28, 2.66, 0.747, 2.46, 0.056, 0x85a3a5);
        box(g, cabinet + 0.1 * k, 1.3, 2.596, 0.046, 0.33, 0.053, metal);
        for (let l = 0; l < 4; l++)
          box(g, cabinet + 0.39 * k, 2.18 - l * 0.055, 2.627, 0.45, 0.016, 0.01, metal);
      }
      for (let k = 0; k < 8; k++)
        soft(
          g,
          s * (1.48 + 0.046 * Math.sin(k)),
          1.99,
          -3.42 + 0.094 * k,
          0.1,
          2.65,
          0.146,
          s === 1 ? 0xbc7443 : 0x8a5341,
        );
      label(
        g,
        x,
        2.21,
        -d + 0.13,
        1.32,
        1.27,
        s === 1 ? ' 01 / MCA ' : 'KU  •  SPORTS',
        s === 1 ? '#263f58' : '#bd5831',
        '#ffdf86',
        0.16,
      );
      label(
        g,
        x,
        1.88,
        -d + 0.14,
        1.19,
        0.19,
        s === 1 ? 'LEARN  /  BUILD  /  REPEAT' : 'TRACK  &  FIELD',
        s === 1 ? '#263f58' : '#bd5831',
      );
    }
    table(0, -3.04, 2.81, 0.85);
    for (let j = 0; j < 4; j++)
      box(
        g,
        -0.8,
        0.818 + j * 0.061,
        -3,
        0.48,
        0.058,
        0.37,
        [0x982e35, cream, 0x128477, navy][j],
      ).rotation.y = j * 0.12;
    bag = pack(g, -0.19, 1.079, -3.06);
    soft(g, 0.49, 0.969, -2.92, 0.53, 0.29, 0.15, navy);
    clock = label(
      g,
      0.49,
      0.962,
      -2.839,
      0.474,
      0.192,
      night ? '19:30' : '05:45',
      '#111d29',
      '#ffae57',
      0.75,
    );
    tube(g, 1.07, 1.02, -2.87, 0.112, 0.46, 0.112, 0x147e9d);
    box(g, 0, 0.012, 1.13, 2.1, 0.024, 1.63, 0x325878);
    for (let i = -4; i <= 4; i++) box(g, i * 0.197, 0.026, 1.13, 0.025, 0.012, 1.55, 0xefd39c);
    const wash = node(g, w - 0.107, 0, 1.12);
    wash.rotation.y = -Math.PI / 2;
    box(wash, 0, 1.16, 0, 1.43, 2.32, 0.13, 0x256c70);
    label(wash, 0, 1.58, 0.08, 1.09, 0.25, 'WASHROOM');
    oval(wash, 0.51, 1, 0.111, 0.12, 0.11, 0.15, cream);
  } else if (bath) {
    for (let k = -2; k <= 2; k++) {
      box(g, k, 1.34, -d + 0.11, 0.017, 2.64, 0.02, 0xab9f78);
      box(g, 0, 0.4 * (k + 3), -d + 0.113, w * 2, 0.018, 0.03, 0xaa997d);
    }
    for (const x of [-1.22, 1.22]) {
      box(g, x, 1.71, -d + 0.17, 1.32, 1.05, 0.082, metal);
      box(g, x, 1.71, -d + 0.232, 1.2, 0.94, 0.052, 0x90c1cb);
      soft(g, x, 0.868, -d + 0.56, 1.17, 0.254, 0.78, 0xffffff);
      oval(g, x, 0.99, -d + 0.57, 0.92, 0.041, 0.48, 0x80bfcd);
      tube(g, x, 0.473, -d + 0.55, 0.33, 0.946, 0.33, cream);
      tube(g, x, 1.088, -d + 0.31, 0.06, 0.29, 0.06, metal);
      box(g, x, 1.222, -d + 0.46, 0.065, 0.068, 0.32, metal);
      tube(g, x + 0.408, 1.089, -d + 0.4, 0.102, 0.193, 0.102, 0xd48435);
      solid(x, -d + 0.52, 1.2, 0.77);
    }
    for (const s of [-1, 1]) {
      tube(g, s * 1.9, 0.231, 0, 0.39, 0.462, 0.39, 0x248bd1);
      box(g, s * (w - 0.21), 1.5, 0, 0.13, 0.74, 0.88, 0xeac779);
    }
  } else {
    for (const s of [-1, 1]) for (const j of [-1, 1]) windowBay((w - 0.13) * s, j * 2.14, (-s * Math.PI) / 2);
    box(g, 0, id === 'lab' ? 2.42 : 2.14, -d + 0.15, 6.32, id === 'lab' ? 1.72 : 2.34, 0.141, wood);
    box(g, 0, id === 'lab' ? 2.42 : 2.14, -d + 0.23, 6.14, id === 'lab' ? 1.56 : 2.18, 0.04, 0x154d42);
    const title = classroom
      ? 'DATA STRUCTURES'
      : library
        ? 'CENTRAL LIBRARY'
        : id === 'lab'
          ? 'INFORMATICS   /   LAB 01'
          : 'DIGITAL LIBRARY';
    label(g, 0, id === 'lab' ? 2.79 : 2.63, -d + 0.26, 5.9, 0.48, title, '#154d42', '#fff7c9');
    label(
      g,
      0,
      id === 'lab' ? 2.34 : 2.06,
      -d + 0.26,
      5.4,
      0.38,
      classroom
        ? 'STACK     /     Last in, first out'
        : library
          ? 'Reading room    •    Please keep quiet'
          : 'Department of Informatics   •   KU',
      '#154d42',
    );
    label(
      g,
      0,
      id === 'lab' ? 1.92 : 1.55,
      -d + 0.26,
      5.4,
      0.32,
      classroom
        ? 'push ( memories )     •     pop ( )  ==  never'
        : lab
          ? 'gcc memory.c -o forever  •  Wall Workstations'
          : 'Algorithms    /    Programming    /    Networks',
      '#154d42',
    );
    if (id === 'lab') {
      // White-walled Lab 01: tables stick to perimeter walls + large center faculty & incharge table.
      table(0, -d + 0.48, w * 2 - 1.7, 0.72);
      for (const mx of [-3.6, -1.8, 0, 1.8, 3.6]) {
        monitor(g, mx, -d + 0.28, 0);
        solid(mx, -d + 1.18, 0.48, 0.48);
        box(g, mx, 0.44, -d + 1.18, 0.44, 0.07, 0.44, 0x2a3946);
      }
      for (const s of [-1, 1]) {
        table(s * (w - 0.48), -0.3, 0.72, d * 2 - 2.0);
        for (const mz of [-3.2, -1.1, 1.0, 3.1]) {
          monitor(g, s * (w - 0.28), mz, (-s * Math.PI) / 2);
          solid(s * (w - 1.18), mz, 0.48, 0.48);
          box(g, s * (w - 1.18), 0.44, mz, 0.44, 0.07, 0.44, 0x2a3946);
        }
      }
      // Big central desk for Professors & Lab In-charges (spawn [0, 3.46] remains open).
      table(0, -0.45, 2.5, 1.35);
      label(g, 0, 0.45, 0.25, 2.1, 0.34, 'PROFESSORS & LAB IN-CHARGE', '#173e52', '#fff7d4');
      monitor(g, -0.55, -0.65, 0);
      for (let k = 0; k < 3; k++) box(g, 0.6, 0.8 + k * 0.05, -0.45, 0.44, 0.045, 0.32, [0x912c2c, 0x1e5c52, 0x223b5e][k]);
      for (const cx of [-0.65, 0.65]) {
        solid(cx, -1.45, 0.56, 0.56);
        box(g, cx, 0.45, -1.45, 0.52, 0.08, 0.52, 0x27323c);
        box(g, cx, 0.82, -1.7, 0.5, 0.7, 0.08, 0x1e272f);
      }
    } else {
      for (let j = 0; j < 3; j++)
        for (let s of [-1, 1]) {
          const z = -2.25 + j * 2.16,
            x = s * 2.5;
          table(x, z, 3.59, 0.82);
          bench(x, z + 0.732, 3.38);
          for (let i = -1; i <= 1; i++) {
            if (lab) monitor(g, x + i, z - 0.17);
            else {
              box(g, x + i, 0.8, z, 0.51, 0.022, 0.33, cream).rotation.y = i * 0.102;
              box(g, x + i, 0.812, z, 0.01, 0.008, 0.29, wood);
              box(g, x + i + 0.17, 0.829, z + 0.04, 0.026, 0.021, 0.231, 0x174f93).rotation.y = 0.3;
            }
          }
        }
    }
    if (library)
      for (let s of [-1, 1]) {
        box(g, s * 3.42, 1.61, -4.72, 3.41, 3.22, 0.51, wood);
        solid(s * 3.42, -4.72, 3.41, 0.51);
        for (let j = 0; j < 6; j++) {
          box(g, s * 3.42, 0.22 + j * 0.46, -4.53, 3.41, 0.068, 0.48, navy);
          for (let i = 0; i < 18; i++) {
            const h = 0.285 + 0.09 * Math.cos(j * 2 + i);
            box(
              g,
              s * 3.42 - 1.56 + 0.18 * i,
              0.263 + j * 0.46 + h / 2,
              -4.354,
              0.153,
              h,
              0.239,
              [0x236859, 0xbd5138, 0xe8ba61, navy, 0xaad1c6][(j * 17 + i) % 5],
            );
          }
        }
      }
  }
  const fan = node(g, 0, 3.292, 0);
  tube(g, 0, 3.52, 0, 0.055, 0.46, 0.055, metal);
  tube(fan, 0, 0, 0, 0.32, 0.18, 0.32, cream);
  for (let k = 0; k < 3; k++) {
    const b = node(fan);
    b.rotation.y = k * 2.0944;
    soft(b, 0.609, 0, 0, 0.91, 0.047, 0.171, metal);
  }
  for (let s of [-1, 1]) box(g, w * 0.57 * s, 3.7, 0, 0.17, 0.05, 1.86, 0xffffff);
  const ambient = new T.HemisphereLight(0xfff6ed, 0xffeaca, 1.36);
  g.add(ambient);
  const light = new T.DirectionalLight(dorm ? 0xffce91 : 0xffefd9, night ? 0.56 : 1.52);
  light.position.set(-1, 3.45, 1.7);
  g.add(light);
  // Place the key light inside the ceiling so the desks and beds cast soft shadows.
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  Object.assign(light.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 0.02, far: 14 });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.normalBias = 0.023;
  light.shadow.bias = -0.00018;
  light.shadow.radius = 2;
  const lamp = new T.PointLight(dorm ? 0xffa650 : 0xf4fcff, 13, 12);
  lamp.position.set(dorm ? 1 : 0, 2.58, dorm ? -2.7 : 0);
  g.add(lamp);
  return {
    scene: g,
    collision,
    fan,
    w,
    d,
    ambient,
    lamp,
    bag,
    setTime(text) {
      if (!clock) return;
      const ctx = clock.material.map.image.getContext('2d');
      ctx.fillStyle = '#111d29';
      ctx.fillRect(0, 0, 768, ctx.canvas.height);
      ctx.fillStyle = '#ffae57';
      ctx.fillText(text, 384, ctx.canvas.height * 0.5, 725);
      clock.material.map.needsUpdate = true;
    },
  };
}

export function chai(parent) {
  const t = node(parent);
  box(t, 0, 0.12, 0, 5, 0.24, 2.52, 0x60544e);
  box(t, 0, 1.47, -1.1, 4.66, 2.7, 0.17, 0x146267);
  box(t, 0, 0.65, 0.684, 4.6, 1.08, 0.57, 0xb45223);
  box(t, 0, 1.22, 0.69, 4.75, 0.115, 0.8, 0x392821);
  label(t, 0, 0.72, 0.984, 3.95, 0.63, 'IRANI CHAI   •   BISCUITS', '#ab4125', '#ffedb0');
  for (let s of [-1, 1]) {
    for (let j of [-1, 1]) tube(t, s * 2.22, 1.48, j, 0.127, 2.96, 0.127, 0x316667);
    for (let j = 0; j < 7; j++)
      box(t, (j + 0.53) * s * 0.364, 2.92, 0.165, 0.37, 0.17, 3.2, j % 2 ? 0xffe4a9 : 0xb32e22);
    label(t, s * 1.29, 1.9, -0.979, 1.18, 1.34, s > 0 ? 'MASALA' : 'GINGER', '#1f302c', '#ffd887', 0.169);
    for (let j = 0; j < 3; j++) {
      tube(t, s * (1.2 + j * 0.31), 1.466, 0.68, 0.25, 0.39, 0.25, 0xdfae64);
      tube(t, s * (1.2 + j * 0.31), 1.679, 0.68, 0.274, 0.06, 0.274, 0xd44124);
    }
    const bulb = new T.Mesh(new T.SphereGeometry(0.116), new T.MeshBasicMaterial({ color: 0xffe59a }));
    bulb.position.set(s * 1.68, 2.56, 1.1);
    t.add(bulb);
  }
  tube(t, -0.56, 1.515, 0.593, 0.51, 0.48, 0.51, 0xbac7c5);
  tube(t, -0.56, 1.8, 0.593, 0.532, 0.09, 0.532, 0x5e676b);
  for (let i = 0; i < 5; i++) tube(t, 0.206 + i * 0.152, 1.359, 0.86, 0.103, 0.164, 0.103, 0xeaac5b);
  label(t, 0, 3.32, 1.49, 4.72, 0.791, 'GATE  1    •    CHAI  POINT', '#124440', '#ffda83');
  return t;
}
export function thali(parent, lunch) {
  const g = node(parent);
  for (let s of [0, 1, -1]) {
    const plate = node(g, 0, 0, s * 0.89);
    tube(plate, 0, 0, 0, 0.42, 0.034, 0.42, 0xabbab9);
    for (let j = 0; j < 3; j++)
      oval(
        plate,
        -0.049 + j * 0.081,
        0.034,
        -0.04 + j * 0.038,
        0.128,
        0.067,
        0.128,
        lunch ? 0xffede3 : 0xfff7c7,
      );
    for (let j = 0; j < 2; j++)
      tube(plate, -0.106 + j * 0.052, 0.046, 0.084 - j * 0.143, 0.095, 0.07, 0.094, j ? 0xea8523 : 0xb17727);
  }
  return g;
}
