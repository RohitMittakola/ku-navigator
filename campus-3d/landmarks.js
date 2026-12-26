import { secondGate, buddha, informatics } from './heritage.js';
import { auditorium } from './interiors.js';
import { canal } from './landscape.js';
import { college, engineeringHostel, gym } from './colleges.js';
import { residence } from './residences.js';
import { dining, shelter } from './dining.js';
import { monument, highMast, adminLawn, garden as beds, outcrop } from './grounds.js';
const pi = Math.PI;
const cream = '#fff0cd',
  stone = '#ece1cc',
  glass = '#324e5c',
  blue = '#173b90',
  dark = '#263c44';
const paints = {
  library: ['#fff0ba', '#e9a195'],
  auditorium: ['#ffe38c', blue],
  mca: ['#f4f2e7', '#ddc9b9'],
  pharmacy: ['#fce8b1', '#a8b1bb'],
  botany: ['#fff7df', '#e48069'],
  commerce: ['#f4d18a', '#795840'],
  engineering: ['#fff7e5', '#b24548'],
  admin: ['#f6f7ed', '#dfddd5'],
  guest: ['#f9efdf', '#d79085'],
  health: ['#bc6b4d', '#fff6e9'],
  sdlce: ['#f7f1e1', '#eebf61'],
  exam: ['#fff8ea', '#d3b59a'],
  pothana: ['#fff0b4', '#dc8795'],
  padmakshi: ['#f1d4ac', '#438fac'],
  humanities: ['#cee1ad', '#619881'],
  digital: ['#f2d59b', '#c48151'],
  chemistry: ['#fff3d8', '#ba794f'],
  math: ['#ffe6bf', '#ce8f5b'],
  geology: ['#fff2d9', '#8fa784'],
  sbi: ['#e8eff0', '#347998'],
};
export function landmark(p, tools) {
  const { id, name, w, h, d } = p,
    { box, cyl, put, sign, c, palm, shrub, lamp, car, disc, rand } = tools;
  const front = d / 2,
    side = w / 2;
  const [wall, trim] = paints[id] || ['#f1e4c8', '#9a7258'];
  function paving(x, z, width, depth, color) {
    c.fillStyle = color;
    c.fillRect(x - width / 2, z - depth / 2, width, depth);
  }
  function slab(y, width, depth, color, height = 0.36, z = 0, x = 0) {
    box(x, y, z, width, height, depth, color);
  }
  function steps(z, width, n = 5) {
    for (let i = 0; i < n; i++)
      box(0, 0.09 * (n - i), z + 0.39 * i, width, (n - i) * 0.18, 0.42, i % 2 ? '#d8b996' : '#edd6b3');
  }
  function column(x, z, height, r, color = cream) {
    cyl(x, height / 2, z, r, height, r, color);
    for (const y of [0.25, height - 0.22]) cyl(x, y, z, r * 1.36, 0.44, r * 1.36, color);
  }
  function screen(x, y, z, width, height, color) {
    box(x, y, z, width, height, 0.28, '#1c1e22');
    for (let j = -width / 2; j <= width / 2; j += 0.55) box(x + j, y, z + 0.2, 0.22, height, 0.25, color);
    for (let j = -height / 2; j <= height / 2; j += 0.49) box(x, y + j, z + 0.2, width, 0.2, 0.23, color);
  }
  function roof(width, depth, y) {
    slab(y, width + 1, depth + 1, cream, 0.52);
    slab(y + 0.3, width - 0.5, depth - 0.5, '#d4c6ac', 0.15);
    for (const s of [-1, 1]) {
      box(s * (width / 2 - 0.1), y + 0.58, 0, 0.36, 0.86, depth, cream);
      box(0, y + 0.58, s * (depth / 2 - 0.1), width, 0.86, 0.36, cream);
    }
    // Rooftop service lines, rainwater pipes and tank reinforcement hoops.
    for (const s of [-1, 1]) {
      cyl(s * (width * 0.5 - 1), y / 2, -depth * 0.5 - 0.52, 0.165, y + 0.4, 0.165, '#a89a84');
      for (let k = 1; k < y; k += 3.1)
        cyl(s * (width * 0.5 - 1), k, -depth * 0.5 - 0.52, 0.205, 0.11, 0.205, '#746c61');
    }
    const pipeWidth = width * 0.54;
    box(width * 0.05, y + 0.55, -depth * 0.28, pipeWidth, 0.15, 0.15, '#847f73');
    for (let i = 0; i < pipeWidth; i += 4)
      box(width * 0.32 - i, y + 0.45, -depth * 0.28, 0.24, 0.15, 0.47, '#b9ae9c');
    box(-width * 0.22, y + 1.6, -depth * 0.23, 6, 3.05, 4.7, wall);
    box(-width * 0.22, y + 3.21, -depth * 0.23, 6.6, 0.4, 5.2, cream);
    for (let j = 0; j < 2; j++) {
      const x = width * 0.32 - j * 2.6;
      cyl(x, y + 1.51, -depth * 0.28, 2.2, 2.4, 2.2, '#5e686a');
      for (let n = 0; n < 5; n++) cyl(x, y + 0.61 + 0.46 * n, -depth * 0.28, 2.26, 0.082, 2.26, '#445056');
      cyl(x, y + 2.79, -depth * 0.28, 1.55, 0.23, 1.55, '#434d50');
    }
  }
  function garden(length) {
    paving(0, front + length / 2, w + 3, length + 1, '#547836');
    paving(0, front + length / 2, 10, length, '#c8beb0');
    for (let i = -2; i <= 1; i++)
      for (let j = 0; j < Math.floor(length / 2); j++)
        if ((i + j) % 2 === 0) paving(i * 2.3 + 1.15, front + 2 + j * 2, 2.25, 1.95, '#b66e56');
    for (const s of [-1, 1]) {
      for (let j = 0; j < length - 6; j += 8) palm(s * 8, front + 5 + j, 0.98);
      shrub(s * 5.5, front + length / 2 + 1, 1, length - 3);
      for (let j = 4; j < length - 2; j += 2) {
        for (let k = 0; k < 22; k++)
          put(
            'tree',
            s * 5.5 + Math.cos(k * 3.4) * 0.34,
            1.35 + 0.13 * Math.sin(k),
            front + j + Math.sin(k * 2.6) * 0.78,
            0.18,
            0.2,
            0.2,
            j % 4 ? '#cf4a38' : '#eab850',
          );
      }
      lamp(s * 6.6, front + length - 1.5);
      if (w > 34) shrub(s * (side - 1), front + length / 2, 1.6, length - 2);
    }
  }
  if (id === 'canal') return canal(tools);
  if (id === 'women' || id === 'engineering') return college(p, tools);
  if (id === 'engboys' || id === 'enggirls') return engineeringHostel(p, tools);
  if (id === 'gym') return gym(tools);
  if (id === 'ground') {
    // Two semicircles centred 78 m apart match the long axis of the OSM oval.
    for (let i = 0; i <= 7; i++) {
      const r = 49 - i * 1.35;
      c.beginPath();
      c.roundRect(-r, -39 - r, 2 * r, 78 + 2 * r, r);
      c.fillStyle = i === 0 ? '#b86340' : i === 7 ? '#d7a069' : '#c97a53';
      c.fill();
      c.strokeStyle = '#ffdfae';
      c.lineWidth = 0.45;
      c.stroke();
    }
    for (let i = 0; i < 400; i++)
      disc(rand() * 63 - 31, rand() * 112 - 56, rand() * 5, rand() * 3, '#bd793c16');
    paving(0, 0, 4.6, 23, '#eac68a');
    for (const s of [-1, 1]) {
      paving(0, s * 9, 4, 0.22, '#fff5d8');
      for (let k = -1; k <= 1; k++) box(k * 0.16, 0.48, s * 10, 0.08, 0.96, 0.08, cream);
      for (let i = 0; i < 6; i++) box(-53 + i * 0.9, 1.8 - i * 0.3, s * 12, 1, 3.6 - i * 0.6, 23, '#e6cfab');
    }
    box(-59, 3, 0, 10, 6, 50, cream);
    for (let i = -24; i <= 24; i += 4) {
      box(-53, 3, i, 2, 5, 3.5, glass);
      column(-48, i, 8, 0.6);
    }
    box(-54, 8, 0, 15, 0.65, 52, '#498198');
    box(-46.7, 7.45, 0, 0.32, 1.16, 52, '#285075');
    sign('SPORTS BOARD    •    KAKATIYA UNIVERSITY', 7.45, 0, 36, 1.5, '#1b486a', '#fffdf5', -46.45, pi / 2);
    for (let i = -18; i <= 18; i += 3) {
      box(-50.6, 1.73, i, 0.68, 0.52, 2.72, '#6795a8');
      box(-52, 2.77, i, 0.68, 0.52, 2.72, '#d8a653');
    }
    return;
  }
  if (id === 'gate2') return secondGate(tools);
  if (id === 'buddha') return buddha(tools);
  if (id === 'gate1') {
    const stone = '#383b44',
      edge = '#5c5f68';
    paving(0, 0, 15, 26, '#8e8a7f');
    for (const s of [-1, 1]) {
      for (const x of [s * 6.1, s * 8.55]) {
        box(x, 5.3, 0, 1.9, 10.6, 2.3, stone);
        for (let j = 0; j < 12; j++) box(x, j * 0.87 + 0.42, 0, j % 3 === 0 ? 2.32 : 2.09, 0.24, 2.55, edge);
        for (let j = 0; j < 5; j++) box(x, 10.5 + j * 0.43, 0, 2.7 - j * 0.28, 0.35, 2.85 - j * 0.28, stone);
      }
      for (let j = 0; j < 4; j++) box(s * (10 + j * 0.6), 9 + j * 0.48, 0, 1.3, 0.53, 1.5, stone);
      // Carved stone peacocks and white globe lamps on flanking stone piers.
      put('smooth', s * 11.7, 10.65, 0, 1.15, 0.78, 0.72, edge, 0, -s * 0.2);
      put('smooth', s * 11.2, 11.45, 0, 0.38, 0.92, 0.42, edge, 0, s * 0.22);
      put('smooth', s * 11.0, 11.95, 0, 0.42, 0.38, 0.38, edge);
      put('cone', s * 10.72, 11.88, 0, 0.2, 0.34, 0.18, stone, 0, s * 1.4);
      put('smooth', s * 12.45, 11.2, 0, 0.55, 1.35, 0.85, stone, 0, -s * 0.45);
      box(s * 16, 1.1, 0, 13, 2.2, 0.8, edge);
      box(s * 10.3, 1.35, 0.25, 0.68, 2.7, 0.68, stone);
      put('lantern', s * 10.3, 2.95, 0.25, 0.56, 0.56, 0.56, '#f6f2e2');
      for (let j = 0; j < 14; j++) box(s * (10 + j * 0.94), 3, 0, 0.13, 2.2, 0.13, '#23262b');
      box(s * 16, 4, 0, 13, 0.14, 0.19, '#ede9de');
      box(s * 16, 2.35, 0, 13, 0.1, 0.16, '#ede9de');
      palm(s * 12, -4);
    }
    box(-11.8, 1.5, -2.1, 3.2, 3, 2.5, '#eae2ce');
    box(-11.8, 3.1, -2.1, 3.6, 0.22, 2.9, '#39557a');
    for (let j = 0; j < 4; j++)
      box(0, 8.1 + j * 0.81, 0, j < 2 ? 23 : 12, 0.65, 2 + j * 0.17, j % 2 ? edge : stone);
    for (let i = -5; i <= 5; i++) {
      put('crown', i * 0.93, 7.6, 0, 0.85, 1.18, 1.45, edge);
      cyl(i, 11.34, 0, 0.54, 1.35, 0.52, stone);
    }
    box(0, 12, 0, 11, 0.47, 1.1, stone);
    sign('KAKATIYA UNIVERSITY', 5.85, 1.38, 9.4, 1.45, '#1b417b', '#ffffff', 14.8);
    sign('WARANGAL - 506 009', 4.86, 1.38, 9.4, 0.66, '#1b417b', '#f5e8c2', 14.8);
    for (const x of [10.6, 19.0]) box(x, 2.68, 1.15, 0.24, 5.35, 0.24, stone);
    return;
  }
  if (!['rocks', 'mast', 'statue', 'garden', 'phule', 'newgirls'].includes(id))
    paving(0, 0, w + 5, d + 5, '#d7bf98');
  if (p.category === 'Residence') return residence(p, tools);
  if (p.category === 'Food') return dining(p, tools);
  if (id === 'stop') return shelter(tools);
  if (id === 'statue') return monument(tools);
  if (id === 'mast') return highMast(tools);
  if (id === 'garden') return beds(tools);
  if (id === 'rocks') return outcrop(tools);
  if (id === 'stadium') {
    box(0, 5, 0, w, 10, d, '#d8d9ce');
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.21;
      box(14 * Math.sin(a), 14 * Math.cos(a) - 1, 0, 3.3, 0.46, d + 1, '#558796', 0, -a);
    }
    for (const s of [-1, 1]) box(s * side, 7, 0, 0.32, 2, d, glass);
    for (let j = -8; j < 9; j += 2) box(j, 8.1, front + 0.18, 1.72, 1.24, 0.32, glass);
    box(0, 2, front, 6, 4, 0.5, dark);
    sign('INDOOR STADIUM', 5.3, front + 0.45, 13, 1.75);
    return;
  }
  if (id === 'auditorium') {
    auditorium(tools);
    for (const s of [-1, 1]) {
      box(s * 19.6, 6.8, 0, 6.7, 13.6, d - 1, wall);
      box(s * 16, 8.9, front - 4, 3, 17.8, 8, wall);
      for (let k = 0; k < 5; k++) box(s * 22.98, 8, k * 8 - 17, 0.28, 7, 2.4, glass);
    }
    for (let j = -3; j <= 3; j++) {
      box(j * 5, 7, -front + 0.21, 0.7, 14, 1.6, wall);
      box(j * 5, 9, -front - 0.65, 1.9, 3, 0.32, '#355975');
    }
    for (const s of [-1, 1]) {
      box(s * 8, 2.1, -front + 0.48, 4.1, 4.2, 1.95, dark);
      box(s * 8, 4.4, -front - 0.36, 5, 0.28, 2, cream);
    }

    slab(14.05, w - 5, d - 12, '#ddcda8', 0.55, -6);
    for (let j = -17; j <= 17; j += 2) box(j, 14.43, -6, 0.27, 0.3, d - 13, cream);
    box(0, 10.3, front - 1.4, 29, 12.2, 0.5, '#24477a');
    box(0, 7.5, front - 0.7, 13.5, 6.0, 1, '#1d1e22');
    for (const y of [3.5, 6.8]) box(-23.2, y, front - 12, 1.4, 0.35, 7.5, '#e8b93c');
    box(-23.5, 5.1, front - 8.5, 1.2, 3.2, 1.2, '#e8b93c');
    for (const s of [-1, 1]) {
      for (let j = 0; j < 5; j++) {
        const x = s * (7.9 + j * 1.7);
        for (const y of [5.05, 12.75]) box(x, y, front - 0.76, 1.5, y > 6 ? 5 : 3.1, 0.3, '#4878ac');
        box(x + 0.8, 8.5, front - 0.42, 0.14, 14, 0.32, '#f2d993');
      }
      for (const y of [1.55, 8.32, 16]) box(s * 11.65, y, front, 9, 2.3, 0.65, wall);
      column(s * 4.1, front + 4.55, 10.7, 1.32);
      for (let i = 0; i < 4; i++) cyl(s * 4.1, 0.36 + i * 0.68, front + 4.55, 1.6, 0.53, 1.6, blue);
      for (const x of [7.4, 12.4, 15.7]) box(s * x, 8.67, front + 0.28, 0.33, 17.4, 0.82, cream);
    }
    for (let j = -3; j <= 3; j++) box(j * 1.96, 15.6, front + 0.21, 0.68, 6.5, 0.98, blue);
    for (const s of [-1, 1]) {
      for (const j of [0, 1, 2]) box(s * (18 + j * 1.28), 9, front - 0.4, 0.46, 1.1, 0.4, '#775b34');
    }
    box(0, 10.55, front + 2.2, 14, 0.74, 7, cream);
    box(0, 11.99, front + 5.36, 14, 2.61, 0.77, blue);
    sign('A U D I T O R I U M', 12.29, front + 5.77, 13.55, 1.59, blue);
    sign('KAKATIYA UNIVERSITY', 11.22, front + 5.78, 10, 0.78, blue);

    paving(0, front + 8, w + 2, 6, '#d9c39c');
    for (let i = 0; i < 5; i++) box(0, 0.055, front + 6.85 + i * 0.9, w, 0.08, 0.08, '#b29677');
    paving(0, front + 24, w + 6, 26, '#4d7330');
    for (const s of [-1, 1]) {
      shrub(s * 15, front + 2, 11, 1.2);
      box(s * 17, 0.14, front + 37, 22, 0.28, 0.45, '#b6ac99');
      for (let j = 0; j < 4; j++) lamp(s * 27.5, front + 6 + j * 9);
    }
    return;
  }

  // Recessed glazing, individual shades, floor bands and side windows.
  const levels = h > 12 ? 3 : h < 8 ? 1 : 2,
    level = h / levels;
  box(0, h / 2, 0, w, h, d, wall);
  roof(w, d, h);
  slab(0.42, w + 0.65, d + 0.65, '#b09a84', 0.84);
  const bays = Math.floor((side - 5) / 3.9),
    spacing = (side - 5) / bays;
  for (let f = 0; f < levels; f++) {
    const y = f * level + level * 0.53;
    for (const s of [-1, 1]) {
      for (let j = 0; j < bays; j++) {
        const x = s * (5 + spacing * (j + 0.5));
        box(x, y, front + 0.04, 2.53, 2.55, 0.3, glass);
        box(x, y, front + 0.225, 0.115, 2.5, 0.13, '#81969a');
        box(x, y + 0.43, front + 0.225, 2.55, 0.09, 0.12, '#9aa496');
        box(x, y + 1.38, front + 0.35, 3.08, 0.22, 1, id === 'pharmacy' ? '#8298aa' : cream);
        if (id === 'mca') {
          for (let k = -4; k <= 4; k++) box(x + k * 0.28, y, front + 0.32, 0.043, 2.53, 0.044, '#262628');
          for (let k = -2; k <= 2; k++) box(x, y + k * 0.46, front + 0.33, 2.58, 0.045, 0.06, '#262628');
        }
        if (['commerce', 'mca', 'sdlce'].includes(id))
          box(x - (s * spacing) / 2, y, front + 0.1, 0.49, level, 0.8, trim);
      }
      for (let j = 2.3; j < d - 1; j += 4.4) {
        box(s * side, y, front - j, 0.2, 2.5, 2.7, glass);
        box(s * (side + 0.23), y + 1.35, front - j, 1, 0.22, 3.12, cream);
      }
    }
    // Rear bays, lintels and a central stairwell remain visible in a full orbit.
    const count = Math.floor(w / 4.3);
    for (let bay = 0; bay < count; bay++) {
      const x = (bay - (count - 1) / 2) * (w / count);
      if (Math.abs(x) < 2.8) continue;
      box(x, y, -front, 2.75, 2.48, 0.25, glass);
      box(x, y, -front - 0.18, 0.1, 2.5, 0.14, '#aebfbc');
      box(x, y + 0.45, -front - 0.18, 2.78, 0.1, 0.14, '#aebfbc');
      box(x, y + 1.37, -front - 0.37, 3.2, 0.18, 1.1, cream);
    }
    box(0, y, -front - 0.85, 5.7, level, 2.1, wall);
    box(0, y, -front - 1.98, 3.8, 2.65, 0.16, glass);
    for (let j = 0; j < 5; j++) box(0, y - 1.1 + j * 0.54, -front - 2.18, 4, 0.12, 0.4, cream);
    if (f === levels - 1) box(0, h, -front - 1.12, 6.5, 0.55, 3, trim);
    slab(
      (f + 1) * level - (id === 'library' ? 0.61 : 0.22),
      w + 0.92,
      d + 0.94,
      trim,
      id === 'library' ? 1.4 : 0.53,
    );
  }
  box(0, 2.48, front + 0.16, 7.7, 4.6, 0.48, '#171b1f');
  for (const i of [-1, 0, 1]) box(i * 2.2, 2.5, front + 0.46, 0.12, 4.5, 0.15, '#bcaf99');
  if (id === 'library') {
    garden(43);
    // Narrow shaded transom, glazed door leaves and individual brass pull handles.
    for (const s of [-1, 1]) {
      box(s * 1.1, 2.31, front + 0.416, 2.07, 2.86, 0.055, glass);
      box(s * 0.25, 2.23, front + 0.53, 0.055, 0.68, 0.08, '#cfb382');
      box(s * 2.89, 2.62, front + 0.46, 1.2, 1.14, 0.08, '#af8052');
      for (let n = 0; n < 3; n++)
        box(
          s * 2.89 - 0.36 + 0.36 * n,
          2.64 + 0.05 * Math.sin(n),
          front + 0.512,
          0.29,
          0.43,
          0.028,
          ['#e7e4c4', '#e7b898', '#f4eedc'][n],
          0,
          0.07 * Math.sin(3 * n + s),
        );
      for (const z of [8, 18, 28, 38]) {
        const x = s * 4.57;
        cyl(x, 0.41, front + z, 0.146, 0.78, 0.146, '#303c38');
        put('lantern', x, 0.92, front + z, 0.196, 0.27, 0.196, '#ffdda2');
        cyl(x, 1.09, front + z, 0.26, 0.068, 0.26, '#26342f');
        put('pool', x, 0.04, front + z, 6, 6, 1, '#ffbe71', 0, 0, -pi / 2);
      }
      put('glow', s * 2.6, 5.33, front + 3, 2.25, 0.072, 0.18, '#ffeacf');
    }
    box(0, 3.81, front + 0.47, 7.61, 0.13, 0.13, '#bcaf99');
    // Two tilted arrays on the terrace. Keep a service aisle between rows.
    for (const s of [-1, 1])
      for (let n = 0; n < 10; n++) {
        const x = s * (5.6 + n * 1.41);
        for (const offset of [-1, 1])
          box(x, h + 0.72 - 0.18 * offset, 6.1 + offset * 0.89, 0.078, 0.68 - 0.36 * offset, 0.08, '#86847e');
        box(x, h + 1.06, 6.1, 1.39, 0.084, 2.34, '#d5d3c2', 0, 0, 0.2);
        box(x, h + 1.108, 6.1, 1.32, 0.044, 2.26, '#243a52', 0, 0, 0.2);
        for (const side of [-1, 0, 1])
          box(x, h + 1.135 - 0.11 * side, 6.1 + 0.54 * side, 1.32, 0.013, 0.019, '#afbfc9', 0, 0, 0.2);
      }
    box(0, 8.92, front + 0.17, 3.6, 2.62, 0.34, glass);
    box(0, 8.92, front + 0.42, 0.12, 2.65, 0.15, '#b5b9ac');
    for (const s of [-1, 1]) box(s * 10, 12.55, -5, 15, 0.35, 6, '#d1bfa7');
    for (const s of [-1, 1]) {
      screen(s * 10.6, 3.08, front + 2, 10.8, 5.2, '#efe2ca');
      box(s * 5, 2.95, front + 2, 0.7, 5.9, 0.74, wall);
      box(s * 21, 5.8, front + 0.5, 1.3, 11.7, 1.25, '#f3c7a6');
      for (let j = 0; j < 5; j++) box(s * (12.6 + j * 2.32), 3, front + 2.8, 0.27, 5.84, 0.48, cream);
    }
    box(0, 5.96, front + 1.7, 34, 1.17, 4.7, trim);
    box(0, 11.65, front + 0.39, w + 1, 2, 1.1, trim);
    sign('U N I V E R S I T Y   L I B R A R Y', 11.65, front + 0.97, 20, 1.71, trim, '#4b3e3b');
    sign('UNIVERSITY LIBRARY', 5.87, front + 4.08, 8, 0.94, '#3e464b');
    steps(front + 2, 9);
    box(-3.25, 0.53, front + 7, 2.46, 0.34, 10.2, stone, 0, 0, 0.09);
    for (const x of [-4.5, -2]) {
      box(x, 1.58, front + 7, 0.11, 0.12, 10.35, '#78776a', 0, 0, 0.09);
      for (let i = 0; i < 6; i++) box(x, 1.05 - i * 0.16, front + 2 + i * 2, 0.09, 1.87, 0.09, '#767568');
    }
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        const z = front + 10 + 10 * j;
        if (s > 0 && j === 1) continue;
        if (!(j === 2 && s > 0)) shrub(s * 16, z, 11, 1.2);
        cyl(s * 15, 0.29, z + 4, 5.6, 0.5, 5.6, '#d7ae87');
        cyl(s * 15, 0.68, z + 4, 4.96, 0.66, 4.96, '#6f9538');
        palm(s * 15, z + 4, 0.81);
      }
    paving(0, front + 46, 11, 11, '#e7d1ad');
    // Paving joints and curb stones along the approach.
    for (let j = 0; j < 22; j++) {
      const z = front + 5 + j * 1.9;
      box(0, 0.012, z, 9.86, 0.018, 0.035, '#bda58a');
      for (const s of [-1, 1]) box(s * 4.9, 0.098, z, 0.28, 0.2, 1.87, j % 2 ? cream : '#b8684e');
    }
    for (let j = -2; j <= 2; j++) box(j * 1.9, 0.012, front + 25, 0.034, 0.018, 40, '#bda58a');
    return;
  }
  if (id === 'exam') {
    for (let i = -4; i <= 4; i++) {
      box(i * 5, h + 0.76, front, 5.2, 1.3, 1.18, wall);
      for (const s of [-1, 1]) box(i * 5 + 1.3 * s, h + 1.49, front, 2.7, 0.22, 1.3, cream, 0, -s * 0.17);
    }
    for (let f = 0; f < levels; f++) {
      const y = f * level + level * 0.53 + 1.56;
      for (const s of [-1, 1])
        for (let j = 0; j < bays; j++) {
          const x = s * (5 + spacing * (j + 0.5));
          for (const k of [-1, 1]) box(x + 0.75 * k, y, front + 0.2, 1.65, 0.16, 0.42, cream, 0, -k * 0.24);
        }
    }
  }
  if (id === 'mca') {
    paving(0, front + 7, w * 0.94, 15, '#cfa983');
    for (const s of [-1, 1]) {
      tools.tree(s * 19, front + 9, 1.37);
      shrub(s * 12, front + 4, 8, 0.8);
      for (let j = 0; j < 5; j++)
        put(
          'leaves',
          s * (6.2 + j * 1.36),
          0.91,
          front + 7,
          2.35,
          2.3,
          1,
          j % 2 ? '#407036' : '#5c8731',
          j * 0.74,
        );
    }
    return informatics(tools, front);
  }
  if (id === 'admin') {
    box(0, 9.2, front + 1.4, 12, 8.72, 3, '#24303b');
    for (let j = -4; j <= 4; j++) box(j * 1.42, 9.2, front + 2.95, 0.065, 8.72, 0.095, '#9ab2be');
    for (let j = 0; j < 6; j++) box(0, 5.2 + j * 1.57, front + 2.95, 12, 0.07, 0.08, '#90a9b6');
    for (const s of [-1, 1])
      for (let j = 0; j < 9; j++) box(s * (6.2 + j * 4.28), 6.65, front + 0.67, 0.62, 13.45, 1.53, '#faf6ef');
    // Rooftop Indian tricolor flagpole above the central glazed bay.
    cyl(0, h + 3.5, 0, 0.075, 6.4, 0.075, '#cfd4d8');
    put('smooth', 0, h + 6.8, 0, 0.22, 0.25, 0.22, '#e2b548');
    box(1.15, h + 6.22, 0, 2.25, 0.36, 0.04, '#ff9933');
    box(1.15, h + 5.86, 0, 2.25, 0.36, 0.04, '#ffffff');
    box(1.15, h + 5.5, 0, 2.25, 0.36, 0.04, '#138808');
    adminLawn(tools);
  }
  if (id === 'botany' || id === 'pharmacy') garden(23);
  else if (id !== 'admin') {
    paving(0, front + 7, w * 0.77, 15, '#e3c9a0');
    for (const s of [-1, 1]) {
      shrub(s * side * 0.7, front + 2, side * 0.6, 1.35);
      if (w > 32) {
        palm(s * (side - 1), front + 6);
        lamp(s * 8, front + 10);
      }
    }
    if (w > 40) car(-side * 0.58, front + 7, 0.13);
  }
  if (id === 'guest') {
    cyl(0, 0.46, front + 12, 7, 0.92, 7, '#a74737');
    cyl(0, 0.94, front + 12, 7.15, 0.11, 7.15, '#efe8d8');
    cyl(0, 1, front + 12, 6, 0.95, 6, '#5c8434');
    for (let k = 0; k < 8; k++) {
      const a = (k * pi) / 4;
      cyl(6.4 * Math.sin(a), 1.05, front + 12 + 6.4 * Math.cos(a), 0.45, 0.42, 0.45, '#b65b3d');
      put('crown', 6.4 * Math.sin(a), 1.42, front + 12 + 6.4 * Math.cos(a), 0.65, 0.5, 0.65, '#4b7631');
    }
  }
  if (id === 'commerce') {
    for (const x of [-12.2, -6.4]) box(x, 1.45, front + 13.5, 0.09, 2.9, 0.09, '#2b476e');
    sign('COMMERCE & BUSINESS MANAGEMENT', 2.45, front + 13.58, 6.4, 1.08, '#1e467c', '#fff', -9.3);
  }
  if (id === 'sdlce') {
    cyl(0, h + 1.3, front, 12, 0.82, 12, '#6f4f3f');
    box(0, h * 0.68, front + 0.14, 15, h * 0.62, 0.35, '#c9dbe7');
    for (const s of [-1, 1]) {
      box(s * 15, h / 2, front + 0.45, 6, h + 0.94, 0.55, trim);
      for (const y of [2.5, 7.2, 11.9]) box(s * 15, y, front + 0.79, 2.68, 2.7, 0.4, glass);
      box(s * 2.4, 11.5, front + 0.2, 2.65, 2.7, 0.36, glass);
    }
  }
  const tall = ['commerce', 'botany', 'pharmacy', 'guest', 'exam'].includes(id);
  const porch = id === 'admin' ? 5.6 : 4.4;
  for (const s of [-1, 1]) {
    const color = ['botany', 'guest'].includes(id) ? trim : cream;
    if (id === 'admin') {
      box(s * 5.4, 2.55, front + porch - 0.8, 0.55, 5.1, 0.72, '#f3f1e8', 0, 0, -0.14);
    } else {
      column(s * 5, front + porch - 0.57, tall ? h : 5, 1.03, color);
      if (tall) box(s * 5, h / 2, front + 0.7, 0.7, h, 1.4, color);
    }
  }
  if (tall) {
    slab(h, 12.5, porch + 1, trim, 0.68, front + porch * 0.5);
    box(0, h - 2.73, front + 0.28, 6.6, 3, 0.49, glass);
  }
  steps(front + porch, 10, 4);
  slab(
    4.86,
    13,
    porch + 1.3,
    id === 'botany' ? '#16689d' : id === 'admin' ? '#195698' : cream,
    0.74,
    front + porch * 0.5,
  );
  if (id === 'admin') slab(4.56, 13.1, porch + 1.25, '#f3f1e8', 0.2, front + porch * 0.5);
  const title =
    {
      botany: 'DEPT. OF BOTANY',
      pharmacy: 'PHARMACEUTICAL SCIENCES',
      guest: 'KU GUEST HOUSE',
      sdlce: 'SDLCE',
      commerce: 'COMMERCE & BUSINESS MANAGEMENT',
    }[id] || name.toUpperCase();
  const upper = id === 'guest';
  sign(
    title,
    upper ? h : 5,
    front + porch + 0.7,
    upper ? 12.6 : 14.5,
    1.45,
    id === 'admin' ? '#195698' : id === 'botany' ? '#16689d' : id === 'commerce' ? '#234572' : '#fff4dc',
    ['admin', 'botany', 'commerce'].includes(id) ? 'white' : '#1f3747',
  );
}
