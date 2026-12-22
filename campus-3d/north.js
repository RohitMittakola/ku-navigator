import { local, bike } from './parts.js';
const cream = '#f9efc9',
  slate = '#384954',
  lime = '#fff7da',
  ochre = '#d39e63';
export function northernResidence(p, t) {
  const { box, sign, cyl, c, palm, tree } = t;
  const babu = p.id === 'babu',
    pharm = p.id === 'vidya';
  const base = babu ? '#636e72' : '#a59177',
    wall = babu ? '#ffe2a7' : pharm ? '#fae9b8' : '#ebdab3';
  const level = babu ? 1.34 : 0.54,
    top = level + 7.2;
  const band = babu ? '#578890' : '#d09965';
  function wing(origin, w, d, open) {
    origin.box(0, level / 2, 0, w + 0.29, level, d + 0.13, base);
    origin.box(0, level + 3.6, 0, w, 7.2, d, wall);
    origin.box(0, top, 0, w + 0.62, 0.32, d + 0.62, band);
    origin.box(0, top + 0.18, 0, w - 0.19, 0.11, d - 0.19, '#ac9f86');
    for (let j = 0; j < 4; j++) {
      const width = j % 2 ? d : w,
        r = (j % 2 ? w : d) / 2;
      const angle = (j * Math.PI) / 2;
      const face = local(origin, Math.sin(angle) * r, Math.cos(angle) * r, angle);
      face.box(0, top + 0.45, 0, width, 0.88, 0.22, cream);
      const balcony = open && (j === 0 || j === 2),
        n = Math.max(2, Math.round(width / 4.3)),
        gap = width / n;
      for (let k = 0; k < n; k++) {
        const x = (k + 0.5 - n / 2) * gap;
        for (let f = 0; f < 2; f++) {
          const y = level + f * 3.6,
            door = balcony && k % 2 === 0;
          if (origin === t && j === 0 && f === 0 && Math.abs(x) < 1.6) continue;
          face.box(
            x,
            y + (door ? 1.29 : 1.78),
            0.06,
            door ? 1.34 : 1.97,
            door ? 2.58 : 1.79,
            0.2,
            door ? '#734a37' : '#35465a',
          );
          face.box(x, y + 2.82, 0.23, 2.27, 0.15, 0.7, ochre);
          if (!door) {
            for (let i = -2; i <= 2; i++) face.box(x + i * 0.33, y + 1.8, 0.22, 0.047, 1.78, 0.055, slate);
            face.box(x, y + 1.79, 0.24, 2, 0.065, 0.04, '#9ea5a5');
          }
          if (balcony) {
            face.box(x, y, 0.92, gap, 0.24, 2.21, cream);
            face.box(x, y - 0.1, 2, gap, 0.22, 0.21, band);
            if (Math.abs(x) > 3.8 || f === 1) {
              face.box(x, y + 0.46, 1.96, gap, 0.61, 0.24, cream);
              face.box(x, y + 1.08, 1.96, gap, 0.08, 0.12, slate);
              for (let m = 0; m < 5; m++)
                face.box(x + ((m - 2) * gap) / 5, y + 0.9, 1.96, 0.05, 0.35, 0.05, slate);
            }
          }
        }
        if (balcony) face.cyl(x - gap / 2, level + 3.63, 1.87, 0.33, 7.28, 0.33, cream);
      }
      if (balcony) face.box(0, top, 1.15, width, 0.33, 2.46, band);
    }
  }
  if (babu) {
    wing(t, 72, 8, true);
    for (const s of [-1, 1]) wing(local(t, s * 30, -14, Math.PI / 2), 20, 8, true);
  } else {
    wing(t, pharm ? 33 : 15, 10, false);
    for (const s of [-1, 1]) {
      const offset = pharm ? 21 : 16;
      wing(local(t, s * offset, -8, s * (pharm ? 0.78 : 0.81)), pharm ? 21 : 27, 9, true);
    }
  }
  const z = pharm ? 12 : 9;
  c.fillStyle = '#c5a484';
  c.fillRect(-13, 5, 26, 15);
  box(0, level + 1.42, 5.07, 3, 2.84, 0.22, '#422f29');
  box(0, level + 3.43, z / 2 + 2, 13.7, 0.49, z - 3, cream);
  box(0, level * 0.5, z / 2 + 2, 12.6, level, z - 3, '#988c7d');
  for (const s of [-1, 1]) {
    cyl(5.82 * s, level + 1.77, z - 0.21, 0.47, 3.54, 0.47, cream);
    box(5.82 * s, level + 3.17, z - 0.21, 0.67, 0.29, 0.69, band);
    cyl(5.82 * s, level + 5.36, z - 0.21, 0.35, 3.52, 0.35, cream);

    for (let i = 0; i < 2; i++) bike(t, s * (4.8 + 1.22 * i), z + 1.5 + i * 0.5, s * 0.36);
  }
  box(0, level + 3.87, z, 13.6, 0.42, 0.27, band);
  box(0, level + 7.2, z / 2 + 2, 13.55, 0.32, z - 3, cream);
  box(0, level + 4.57, z, 13, 0.085, 0.1, slate);
  for (let i = -7; i <= 7; i++)
    for (const s of [-1, 1]) box(i * 0.83, level + 4.31, z, 0.94, 0.065, 0.07, slate, 0, s * 0.53);
  sign(
    pharm ? 'VIDYARANYA HOSTEL' : babu ? 'BABU JAGJEEVAN RAM HOSTEL' : 'AMBEDKAR BOYS HOSTEL',
    level + 3.46,
    z + 0.53,
    13.41,
    0.74,
    '#f4f4e5',
    '#214566',
  );
  if (pharm) {
    box(0, top + 0.76, z, 13.57, 1.52, 0.38, cream);
    for (let i = -15; i <= 15; i++) box(i * 0.42, top + 0.35, z + 0.2, 0.24, 0.21, 0.16, ochre);
    for (const x of [-3.7, -1.93, 1.93, 3.7]) box(x, top + 1.04, z + 0.23, 0.56, 0.56, 0.16, '#886f58');
    for (const [r, d, color] of [
      [2.39, 0, cream],
      [1.59, 0.21, '#ab5543'],
      [1.31, 0.29, slate],
      [1.06, 0.39, '#e9f6ff'],
    ]) {
      cyl(0, top + 1.26, z + d, r, 0.2, r, color, 0, 0, Math.PI / 2);
    }
    for (const s of [-1, 1]) {
      box(s * 3.32, 0.27, z + 2.91, 3.69, 0.19, 5.73, '#af6556', 0, 0, 0.093);
      box(s * 1.58, 0.53, z + 2.91, 0.28, 0.78, 5.8, cream, 0, 0, 0.067);
      palm(8 * s, z + 6, 0.78);
    }
    for (const [y, d, color] of [
      [0.16, 1.83, '#248674'],
      [0.46, 1.47, lime],
      [0.74, 1.02, '#ec8643'],
    ])
      cyl(0, y, z + 4, d, 0.29, d, color);
    cyl(0, 3.16, z + 4, 0.09, 4.82, 0.09, slate);
  } else {
    const steps = babu ? 8 : 4;
    for (let j = 0; j < steps; j++) {
      const h = level * (1 - j / steps);
      box(0, h / 2, z + 0.55 + j * 0.38, 6.2, h, 0.41, '#cfb598');
    }
    for (const s of [-1, 1]) tree(s * 11, z + 3, 1.12);
  }
}
