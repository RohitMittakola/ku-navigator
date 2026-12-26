import { places } from './places.js';

const site = Object.fromEntries(places.map((p) => [p.id, p]));
export function at(id, u, v, turn = 0) {
  const { x, z, a } = site[id];
  return [x + u * Math.cos(a) + v * Math.sin(a), z + v * Math.cos(a) - u * Math.sin(a), a + turn];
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
  canal: at('canal', -2, 0, Math.PI / 2),
  // The space between tables and serving bay, and the front edge of the stage.
  mess: at('mess', -5.35, 5.4),
  hall: at('auditorium', 0, -18.85, Math.PI),
};

// The room derives attendance from normal Walk poses. A client cannot submit a stamp or a guest list.
export const moments = [
  { key: 'tea', action: 'tea', place: 'Gate 1', title: 'One more chai', verb: 'Sip chai',
    question: 'Who could turn a five-minute chai break into an entire evening?' },
  { key: 'class', action: 'laugh', place: 'Classroom', title: 'The last bench', verb: 'Laugh',
    question: 'Who made you laugh when the whole class was silent?' },
  { key: 'lab', action: 'clap', place: 'Computer lab', title: 'It finally ran!', verb: 'Clap',
    question: 'Whose code saved everyone just before the viva?' },
  { key: 'mess', action: 'selfie', place: 'Common Mess', title: 'Same table as always', verb: 'Selfie',
    question: 'Which dish brought the whole hostel to the mess on time?' },
  { key: 'hall', action: 'dance', place: 'Auditorium', title: 'One last dance', verb: 'Dance',
    question: 'Which song takes you straight back to farewell day?' },
];

export function atStop(p, key) {
  if (!p) return false;
  if (key === 'class' || key === 'lab') return p.zone === key;
  const [x, z] = doors[key];
  return p.zone === 'campus' && Math.hypot(p.x - x, p.z - z) <= 8;
}

export function momentAt(p) {
  if (p.jump) return null;
  return moments.find(({ key, action }) => action === p.gesture && atStop(p, key))?.key ?? null;
}
