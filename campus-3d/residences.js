import { phuleCourt } from './phule.js';
import { northernResidence } from './north.js';
// The courtyard residences are assembled from wall runs. Local +Z always faces out.
const { sin, cos, PI } = Math,
  plaster = '#f5e2c9',
  trim = '#e0b692',
  steel = '#394349';
import { local, bike } from './parts.js';
function windowBay({ box }, x, y, z, w = 2.35, h = 1.64, shade = true) {
  box(x, y, z, w + 0.24, h + 0.23, 0.16, '#a38469');
  box(x, y, z + 0.088, w, h, 0.08, '#24303b');
  for (const s of [-1, 1]) {
    box(x + s * w * 0.33, y, z + 0.14, w * 0.295, h - 0.07, 0.05, s === -1 ? '#435466' : '#54616d');
    box(x + s * w * 0.167, y, z + 0.18, 0.064, h, 0.05, '#d5d5cd');
  }
  box(x, y - h * 0.5 - 0.11, z + 0.16, w + 0.45, 0.14, 0.48, trim);
  if (shade) box(x, y + h * 0.5 + 0.15, z + 0.24, w + 0.48, 0.16, 0.7, plaster);
}
function arch(t, x, y, z) {
  const { box, put } = t;
  // Curved recess with the lower edge at the window head.
  put('arch', x, y, z + 0.14, 3.08, 1.13, 0.19, '#855940');
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) * PI) / 16;
    box(x + 1.55 * cos(a), y + 1.17 * sin(a), z + 0.27, 0.32, 0.12, 0.37, plaster, 0, a - PI / 2);
  }
  box(x, y, z + 0.28, 3.28, 0.14, 0.58, trim);
}
function hostelFace(t, fancy) {
  const { box, cyl } = t;
  if (!fancy) {
    for (let j = -3; j <= 3; j++) {
      for (let f = 0; f < 3; f++) windowBay(t, 4 * j, 2.12 + 3.46 * f, 0, 2);
      if (j % 3 === 0) cyl(4 * j + 1.7, 5.2, 0.18, 0.14, 10.4, 0.14, '#b18f78');
    }
    return;
  }
  // Central gable, oculus, recessed arches and the open pergolas on either side.
  for (const s of [-1, 1]) {
    box(s * 2.1, 11.63, 0.06, 4.48, 0.27, 0.75, trim, 0, -s * 0.33);
    for (let j = 0; j < 9; j++) {
      const h = (9 - j) * 0.16;
      box(s * (0.24 + j * 0.46), 10.92 + h / 2, 0.01, 0.49, h, 0.32, plaster);
    }
  }
  cyl(0, 11.35, 0.23, 0.85, 0.1, 0.85, '#664732', 0, 0, PI / 2);
  cyl(0, 11.35, 0.29, 0.66, 0.1, 0.66, '#c5dfe8', 0, 0, PI / 2);
  box(0, 11.35, 0.36, 0.055, 0.68, 0.055, steel);
  box(0, 11.35, 0.36, 0.68, 0.055, 0.055, steel);
  for (let j = -2; j <= 2; j++) {
    const x = j * 5.1;
    for (let f = 0; f < 3; f++) {
      const y = 2.12 + 3.46 * f,
        curved = f === (j === 0 ? 2 : 1) && Math.abs(j) <= 1;
      windowBay(t, x, y, 0, 2.88, 1.58, !curved && Math.abs(j) > 1);
      if (curved) arch(t, x, y + 0.94, 0);
    }
    for (const i of [-1, 1]) box(x + i * 2.27, 5.35, 0.065, 0.36, 10.7, 0.35, plaster);
    if (Math.abs(j) === 1) {
      box(x, 7.69, 0.25, 4.86, 0.18, 0.63, trim);
      box(x, 10.47, 0.65, 4.7, 0.16, 0.22, trim);
      for (let i = -3; i <= 3; i++) box(x + i * 0.68, 10.58, 0.5, 0.24, 0.27, 1.28, trim);
    }
  }
}
function courts(p, t) {
  const boys = p.id === 'phule',
    k = boys ? 1 : 0.7;
  const { box, sign, disc, c } = t;
  const main = local(t, 0, 0, 0, k);
  disc(0, 0, 17 * k, 17 * k, '#cba87e');
  for (let j = 0; j < 4; j++) {
    const a = (j * PI) / 2;
    // A ring around each light well, joined by covered passages around the central court.
    const wing = local(main, 20.9 * (cos(a) + sin(a)), 20.9 * (cos(a) - sin(a)), a - PI / 4);
    for (let i = 0; i < 4; i++) {
      const b = (i * PI) / 2,
        wall = local(wing, 10.7 * sin(b), 10.7 * cos(b), b);
      // The four corners meeting above the main entry form a passage at ground level.
      const cut = boys
        ? (j === 0 && i === 0) || (j === 3 && i === 3)
          ? -1
          : (j === 0 && i === 3) || (j === 3 && i === 2)
            ? 1
            : 0
        : 0;
      if (cut) {
        wall.box(0, 6.91, 0, 29.6, 6.9, 8.2, plaster);
        wall.box(-cut * 2.3, 1.73, 0, 25, 3.46, 8.2, plaster);
      } else wall.box(0, 5.18, 0, 29.6, 10.36, 8.2, plaster);
      wall.box(0, 0.29, 0, 29.84, 0.58, 8.36, '#a08a78');
      wall.box(0, 10.36, 0, 29.7, 0.27, 8.35, '#baad9c');
      for (const side of [-1, 1]) {
        wall.box(0, 10.72, side * 4, 29.6, 0.69, 0.24, plaster);
        wall.box(0, 11.09, side * 4, 29.68, 0.12, 0.34, trim);
      }
      const frontFace = (j === 0 && i === 0) || (j === 3 && i === 2);
      if (!boys || i !== 3) {
        const face = local(wall, 0, 4.1, 0);
        hostelFace(
          cut
            ? local(
                {
                  put: (shape, x, y, ...rest) => {
                    if (cut * x < 9.6 || y > 4) face.put(shape, x, y, ...rest);
                  },
                },
                0,
                0,
                0,
              )
            : face,
          boys && frontFace,
        );
      }
      for (let f = 0; f < 3; f++)
        for (let n = -1; n <= 1; n++) {
          const back = local(wall, 0, -4.1, PI);
          windowBay(back, n * 4, 2.12 + 3.46 * f, 0, 1.9, 1.54, false);
        }
    }
    // Stair towers project from both sides of a courtyard wing.
    for (const side of [-1, 1]) {
      const tower = local(
        main,
        side * 20.9 * cos(a) + 41.8 * sin(a),
        41.8 * cos(a) - side * 20.9 * sin(a),
        a,
      );
      tower.box(0, 6, -2.1, 6.1, 12, 6.4, plaster);
      tower.box(0, 12.15, -2, 6.9, 0.28, 7.7, trim);
      for (let f = 0; f < 3; f++) windowBay(tower, 0, 2.12 + 3.46 * f, 1.1, 1.7, 1.5);
      if (boys)
        for (let f = 0; f < 3; f++)
          for (let col = -3; col <= 3; col++)
            for (let row = 0; row < 4; row++) {
              const x = col * 0.56,
                y = 1.26 + f * 3.46 + row * 0.5;
              tower.box(x, y, 1.54, 0.49, 0.44, 0.12, '#795f49');
              tower.box(x, y, 1.62, 0.56, 0.063, 0.06, plaster, 0, 0.7);
              tower.box(x, y, 1.62, 0.56, 0.063, 0.06, plaster, 0, -0.7);
            }
      for (let r = 0; r < 10; r++) tower.box(3.09 * side, 1.18 + r * 0.96, -2, 0.14, 0.61, 2.45, '#b68672');
      for (const s of [-1, 1]) {
        tower.box(s * 3, 6, 1.3, 0.27, 12.4, 0.54, plaster);
        tower.box(s * 3, 12.22, -0.6, 0.27, 0.35, 5.61, plaster);
      }
    }
    const link = local(main, 16 * sin(a), 16 * cos(a), a);
    const entry = boys && j === 0;
    if (entry) {
      for (const [width, z, depth] of [
        [15, 0, 7.6],
        [9.7, 6.73, 6.53],
      ]) {
        link.box(0, 7.25, z, width, 7.49, depth, plaster);
        for (const s of [-1, 1])
          link.box(s * (width / 4 + 1.07), 1.76, z, width / 2 - 2.14, 3.52, depth, plaster);
      }
    } else link.box(0, 5.49, 0, 15, 10.98, 7.6, plaster);
    link.box(0, 11.12, 0, 15.3, 0.31, 7.9, '#bfa88e');
    if (!entry) link.box(0, 5.55, 6.73, 9.7, 11.1, 6.53, plaster);
    link.box(0, 11.18, 6.73, 9.74, 0.16, 6.64, trim);
    if (!entry) link.box(0, 1.91, 10.06, 4.22, 3.4, 0.3, '#342d2e');
    if (!entry) for (let i = -2; i <= 2; i++) link.box(i * 0.98, 2.13, 10.24, 0.085, 3.21, 0.13, '#856851');
    if (!entry) link.box(0, 3.05, 10.27, 4.18, 0.084, 0.12, trim);
    for (let f = 1; f < 3; f++) windowBay(link, 0, 2.08 + 3.46 * f, 10.03, 3.32);
    if (!boys) for (let f = 0; f < 3; f++) link.box(0, 2 + 3.46 * f, -3.9, 11.8, 1.95, 0.24, '#5a5047');
  }
  if (boys) phuleCourt(t);
  // Tall projecting portico and a ramp with thin metal rails, as in the entrance photograph.
  c.fillStyle = '#80a251';
  c.fillRect(-13 * k, 32 * k, 26 * k, 11 * k);
  c.fillStyle = '#baa98f';
  c.fillRect(-4 * k, 35 * k, 8 * k, 10 * k);
  // Shaded porch ceiling and a tiled forecourt.
  main.box(0, 0.018, 45.55, 17.18, 0.028, 4.64, '#b6ac9d');
  for (let j = -6; j <= 6; j++) main.box(j * 1.42, 0.033, 45.55, 0.014, 0.004, 4.63, '#908779');
  for (let j = 0; j < 4; j++) main.box(0, 0.033, 43.25 + j * 1.51, 17.2, 0.004, 0.014, '#908779');
  for (let j = 0; j < 8; j++) main.box(0, 6.24, 26 + j, 0.2, 0.04, 0.22, '#ddd6c4');
  main.box(0, 6.77, 29.4, 11, 1.06, 9.8, plaster);
  main.box(0, 0.32, 29.4, 11, 0.64, 9.8, '#cfb995');
  for (const s of [-1, 1]) {
    main.box(s * 5, 3.38, 33.79, 0.68, 6.75, 0.7, plaster);
    main.box(s * 5, 3.38, 26.8, 0.68, 6.75, 0.7, plaster);
  }
  for (let i = 0; i < 4; i++)
    main.box(-1.4, 0.08 * (4 - i), 34.45 + i * 0.39, 5.7, 0.16 * (4 - i), 0.42, '#d6c5b0');
  main.box(3, 0.38, 38, 2.2, 0.16, 7.7, trim, 0, 0, 0.085);
  for (const x of [1.88, 4.12]) {
    for (const h of [1.02, 1.36]) main.box(x, h, 38, 0.06, 0.06, 7.7, steel, 0, 0, 0.085);
    for (let i = 0; i <= 7; i++) main.cyl(x, 1.14 - i * 0.084, 34.5 + i, 0.065, 0.98, 0.065, steel);
  }
  disc(0, 47 * k, 26 * k, 5 * k, '#a6a095');
  for (const s of [-1, 1]) {
    for (let i = 0; i < 12; i++) {
      main.box(s * (i + 4.6), 0.16, 42.9, 1, 0.32, 0.27, i % 2 ? '#282b31' : '#f4f1e8');
      main.box(s * (i + 4.6), 0.16, 43.1, 1, 0.32, 0.27, i % 2 ? '#282b31' : '#f4f1e8');
    }
    for (let i = 0; i < 4; i++) {
      const x = s * (5.7 + i * 2.34) * k,
        z = (40.8 - i * 1.04) * k;
      t.tree(x, z, (s > 0 ? 0.33 : 0.28) + 0.038 * Math.sin(i * 2), false);
      for (let m = 0; m < 10; m++) {
        const u = x + Math.sin(m * 2.41) * 1.03,
          v = z + 0.6 + Math.cos(m * 0.63);
        t.put('leaves', u, 0.23, v, 0.84, 0.72, 1, m % 2 ? '#517936' : '#7b9542', m, 0, 0.24);
      }
    }
    const x = s * 7 * k,
      z = 43.7 * k;
    for (const dx of [-0.94, 0.94]) box(x + dx, 0.44, z, 0.14, 0.88, 0.63, '#888880');
    box(x, 0.49, z, 2.54, 0.12, 0.65, '#999a92');
    box(x, 0.98, z - 0.24, 2.5, 0.48, 0.13, '#828989');
    sign(
      boys ? 'NEW BOYS PG HOSTEL' : 'NEW BLOCK GIRLS HOSTEL',
      0.98,
      z - 0.16,
      2.41,
      0.3,
      '#818985',
      '#fffbea',
      x,
    );
  }
}
// Pothana, Padmakshi and the long scholars’ residence have different approaches.
export function residence(p, t) {
  if (['babu', 'ambedkar', 'vidya'].includes(p.id)) return northernResidence(p, t);
  if (['phule', 'newgirls'].includes(p.id)) return courts(p, t);
  const { box, cyl, sign, c } = t,
    ladies = p.id === 'padmakshi',
    long = p.id === 'vivekananda';
  const wall = ladies ? '#e0bd92' : '#f1e6ae',
    accent = long ? '#ae7358' : ladies ? '#b87d61' : '#d9909a';
  const front = p.d / 2;
  function range(run, width, depth) {
    run.box(0, 5.23, 0, width, 10.46, depth, wall);
    run.box(0, 0.29, 0, width + 0.24, 0.58, depth + 0.23, '#9f8973');
    run.box(0, 10.47, 0, width + 0.56, 0.3, depth + 0.56, '#d9c9a4');
    for (const s of [-1, 1]) {
      const face = local(run, 0, (s * depth) / 2, s === 1 ? 0 : PI);
      face.box(0, 10.92, 0, width, 0.78, 0.26, wall);
      const n = Math.floor(width / 4);
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5 - n / 2) * width) / n;
        if (run === t && s > 0 && Math.abs(x) < 6) continue;
        for (let f = 0; f < 3; f++) {
          const y = 2.05 + 3.4 * f;
          windowBay(face, x, y, 0, 1.97, 1.78);
          for (let v = -2; v <= 2; v++) face.box(x + v * 0.33, y, 0.225, 0.045, 1.84, 0.05, steel);
        }
        if (j % 4 === 0) face.cyl(x + 1.68, 5.32, 0.22, 0.14, 10.5, 0.14, accent);
      }
      const end = local(run, (s * width) / 2, 0, (s * PI) / 2);
      end.box(0, 10.92, 0, depth, 0.78, 0.26, wall);
      for (let f = 0; f < 3; f++) for (const x of [-2.1, 2.1]) windowBay(end, x, 2 + 3.4 * f, 0, 2.1, 1.8);
    }
  }
  if (ladies) {
    for (const s of [-1, 1]) {
      range(local(t, 0, 16.5 * s, 0), 34, 9);
      range(local(t, 12.5 * s, 0, PI / 2), 24, 9);
    }
  } else {
    range(t, p.w, p.d);
    if (!long) range(local(t, -18, -20, PI / 2), 27, 12);
  }
  for (let i = 0; i < 2; i++) {
    cyl(9 + i * 2.8, 11.91, front - 6, 2.24, 2.56, 2.24, '#3d4546');
    for (let j = 0; j < 6; j++) cyl(9 + i * 2.8, 11 + j * 0.38, front - 6, 2.34, 0.08, 2.34, '#687071');
  }
  box(0, 5.68, front + 0.2, 13.8, 11.36, 0.84, accent);
  box(0, 5.7, front + 0.67, 12, 10.7, 0.16, '#625445');
  for (let j = -15; j <= 15; j++) box(j * 0.39, 5.69, front + 0.81, 0.15, 10.7, 0.18, wall);
  for (let j = 0; j < 32; j++) box(0, 0.45 + j * 0.34, front + 0.85, 12, 0.13, 0.17, wall);
  for (const x of [-6, -1.6, 2, 6]) box(x, 5.6, front + 0.95, 0.52, 11.2, 0.32, accent);
  for (const y of [3.58, 7.2, 10.92]) box(0, y, front + 0.95, 13.4, 0.48, 0.42, accent);
  box(0, 1.8, front + 1.13, 5.8, 3.6, 0.32, '#302b28');
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++)
      for (const k of [-1, 1])
        box(s * (1.6 + 0.21 * i), 1.7, front + 1.32, 0.052, 3.3, 0.062, '#948570', 0, k * 0.12);
    box(s * 2.84, 1.71, front + 1.35, 0.12, 3.4, 0.14, steel);
    box(s * 2.46, 1.56, front + 1.44, 0.68, 0.85, 0.09, '#eee6cf');
  }
  const z = front + 5.5;
  box(0, 3.68, z - 2.43, 12, 0.56, 5.87, long ? '#b35c44' : wall);
  if (long) {
    box(0, 11.45, front + 0.15, 7.6, 1.15, 0.48, wall);
    cyl(0, 12.15, front + 0.18, 2.4, 0.42, 2.4, '#b35c44', 0, 0, PI / 2);
  }
  for (const s of [-1, 1]) box(s * 5.5, 1.84, z - 0.28, 0.5, 3.68, 0.52, accent);
  sign(
    ladies ? 'PADMAKSHI LADIES HOSTEL' : long ? 'VIVEKANANDA SCHOLARS HOSTEL' : 'POTHANA HOSTEL',
    long ? 3.68 : 3.76,
    z + 0.54,
    12,
    long ? 0.62 : 0.91,
    ladies ? '#8ebcd6' : long ? '#b35c44' : '#f8f4eb',
    long ? '#fff8e8' : '#173552',
  );
  c.fillStyle = '#ceb895';
  c.fillRect(-13, front, 26, 13);
  for (const s of [-1, 1]) {
    t.tree(s * (ladies ? 8 : 14), front + 8, 1);
    for (let i = 0; i < 3; i++) bike(t, s * (5 + i * 1.45), z + 1.4 + i * 0.27, 0.31 * s);
  }
}
