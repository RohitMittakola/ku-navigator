import { makeHall } from './halls.js';
import { places } from './places.js';
import { node, box, tube, oval, label } from './student.js';
import { chai, makeRoom } from './sets.js';
import { floorHeight } from './interiors.js';

const site = Object.fromEntries(places.map((p) => [p.id, p]));
function at(id, u, v) {
  const { x, z, a } = site[id];
  return [x + u * Math.cos(a) + v * Math.sin(a), z + v * Math.cos(a) - u * Math.sin(a), a];
}
// The hostel is fictional. It is deliberately outside the campus perimeter,
// across the road at Gate 1, and is never added to real GPS destinations.
export const doors = {
  babu: at('babu', 0, 14),
  privateGate: [459, 530, Math.PI],
  mca: at('mca', 0, 15),
  library: at('library', 0, 26),
  digital: at('digital', 0, 21),
  tea: at('gate1', -11, -8),
  ground: at('ground', 43, -30),
  mess: at('mess', -5.6, 20),
  hall: at('auditorium', 0, 8),
};
export const interiors = {
  informatics: ['Informatics hall', 'mca'],
  stacks: ['Central Library', 'library'],
  dorm: ['Babu · Room 107', 'babu'],
  private: ['Private hostel · Room 204', 'privateGate'],
  wash: ['Washroom', 'babu'],
  class: ['Informatics classroom', 'mca'],
  lab: ['Computer lab', 'mca'],
  library: ['Reading room', 'library'],
  digital: ['Digital Library', 'digital'],
};
export function hangouts(scene, campus, collision) {
  const group = node(scene),
    rooms = new Map();
  const height = (x, z) => floorHeight(x, z, campus.terrain);
  const [tx, tz, ta] = at('gate1', -11, -11),
    t = chai(group);
  t.position.set(tx, height(tx, tz), tz);
  t.rotation.y = ta;
  collision.box(tx, tz, 5, 2.52, ta);
  const h = node(group, 459, height(459, 548), 548);
  h.rotation.y = Math.PI;
  collision.box(459, 548, 24, 14, 0);
  box(h, 0, 5.52, 0, 24, 11.04, 11, 0xffe2ba);
  box(h, 0, 0.29, 0, 24.3, 0.58, 13.92, 0x846c64);
  for (let floor = 0; floor < 3; floor++) {
    const y = 0.56 + 3.48 * floor;
    box(h, 0, y, 0, 24.6, 0.22, 14.3, 0xfff8e8);
    for (let i = -4; i <= 4; i++) {
      const x = 2.52 * i;
      if (!i && !floor) continue;
      box(h, x, y + 1.69, 5.57, 1.57, 1.86, 0.14, 0x254852);
      box(h, x, y + 1.69, 5.69, 0.06, 1.85, 0.06, 0xfffceb);
      box(h, x, y + 2.72, 5.77, 1.88, 0.11, 0.62, 0xc26046);
      if (floor) {
        for (let k = -3; k <= 3; k++) box(h, x + k * 0.36, y + 0.57, 6.72, 0.035, 0.94, 0.038, 0x305057);
      }
    }
    if (floor) box(h, 0, y + 1.04, 6.72, 23, 0.075, 0.08, 0x305057);
  }
  for (let i = -3; i <= 2; i++) {
    box(h, i * 5.04 + 2.52, 5.68, 6.67, 0.38, 10.62, 0.39, 0x198379);
  }
  box(h, 0, 1.77, 5.6, 2.48, 2.45, 0.18, 0x26484b);
  box(h, 0, 1.77, 5.73, 0.055, 2.45, 0.06, 0xf3ca8c);
  box(h, 0, 11, 0, 24.9, 0.49, 14.94, 0x15756c);
  box(h, 0, 3.41, 7.23, 8.37, 0.25, 2.67, 0xffffff);
  box(h, 0, 3.97, 8.41, 8.37, 1.06, 0.23, 0x154e49);
  label(h, 0, 3.97, 8.54, 8.24, 0.99, 'JASMINE   •   WOMEN’S HOSTEL', '#154e49', '#ffecc7', 0.48);
  for (let i = 0; i < 3; i++) box(h, 0, 0.1 + i * 0.176, 7.92 - 0.36 * i, 4.36, 0.2, 0.4, 0xb7927a);
  for (let side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const x = side * (4 + j * 2);
      tube(h, x, 0.36, 7.66, 0.81, 0.72, 0.81, 0xa45136);
      oval(h, x, 1.1, 7.66, 1.18, 1.4, 1.16, 0x55894a);
    }
  return {
    group,
    height,
    room(id) {
      if (!rooms.has(id)) {
        const r = ['stacks', 'informatics'].includes(id) ? makeHall(id) : makeRoom(id);
        r.id = id;
        if (r.setTime) r.setTime('09:30');
        rooms.set(id, r);
      }
      return rooms.get(id);
    },
  };
}
