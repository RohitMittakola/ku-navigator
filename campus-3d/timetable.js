import { places } from './places.js';

export const spot = Object.fromEntries(places.map((p) => [p.id, p]));
// Offsets in the local coordinate system used to build each landmark.
export function at(id, x, z) {
  const p = spot[id],
    c = Math.cos(p.a),
    s = Math.sin(p.a);
  return [p.x + c * x + s * z, p.z + c * z - s * x];
}
export const babu = at('babu', 0, 11),
  mess = at('mess', -5.6, 20),
  mca = at('mca', 0, 13);
export const library = at('library', 0, 26),
  digital = at('digital', 0, 21);
export const stall = at('gate1', -11, -11);
const aisle = [0, -1.5];
const task = (id, time, zone, pos, title, action, xp = 0) => ({ id, time, zone, pos, title, action, xp });
export const day = [
  task('wake', '05:45', 'dorm', [0, 3], 'Head out of Room 107', 'Leave hostel', 10),
  task('track', '06:00', 'ku', at('ground', 43, -30), 'Meet the team at the ground', 'Start sprint'),
  task('sprint', '06:05', 'ku', at('ground', 43, 32), 'Sprint to the finish line', 'Finish sprint', 40),
  task('breakfast', '07:10', 'ku', mess, 'Breakfast at Common Mess', 'Eat with friends', 30),
  task('home', '07:45', 'ku', babu, 'Back to Babu Jagjeevan Ram Hostel', 'Enter Room 107', 10),
  task('wash', '08:00', 'dorm', [3.13, 1.1], 'Go to the washroom', 'Open washroom'),
  task('ready', '08:05', 'wash', [1.2, -1.3], 'Freshen up and put on your ID', 'Get ready', 20),
  task('pack', '08:20', 'dorm', [0, -2.1], 'Check your desk for supplies', 'Choose gear'),
  task('leave', '08:30', 'dorm', [0, 3], 'Time for Informatics', 'Head to campus', 10),
  task('lecture', '09:00', 'ku', mca, 'Find the Informatics classroom', 'Enter class', 15),
  task('class', '09:10', 'class', aisle, 'Sit beside Teja and Nikhil', 'Take a seat', 60),
  task('lunch', '12:30', 'ku', mess, 'Meet your friends for lunch', 'Have lunch', 30),
  task('lab', '14:00', 'ku', mca, 'Informatics · Ground floor lab', 'Enter the lab', 15),
  task('computer', '14:10', 'lab', aisle, 'Use workstation 07', 'Log in', 80),
  task('tea', '16:45', 'ku', at('gate1', -11, -8.65), 'Meet friends for chai at Gate 1', 'Order chai', 40),
  task('cross', '17:20', 'ku', at('sdlce', 0, 18), 'Explore KU Cross by SDLCE', 'Check in', 30),
  task('hall', '17:55', 'ku', at('auditorium', 0, 37), 'Walk past the auditorium', 'Pass auditorium', 20),
  task('office', '18:15', 'ku', at('admin', 11, 21), 'Pass the Administration Office', 'Pass office', 20),
  task('books', '18:30', 'ku', library, 'Stop by the Central Library', 'Check in', 20),
  task('math', '18:50', 'ku', at('math', 0, 15), 'Head past Mathematics', 'Pass Maths', 20),
  task('return', '19:15', 'ku', babu, 'Return to Babu Hostel', 'Enter Room 107', 30),
  task('sleep', '19:30', 'dorm', [1.52, -1.31], 'Back in Room 107 · Lights out', 'End the day', 50),
];
export const studies = {
  library: task('read', '', 'ku', library, 'Study at the Central Library', 'Enter library'),
  digital: task('online', '', 'ku', digital, 'Visit the Digital Library', 'Enter library'),
  read: task('readDesk', '', 'library', aisle, 'Open the algorithms book', 'Study', 75),
  online: task('onlineDesk', '', 'digital', aisle, 'Try a digital practice test', 'Start test', 75),
};
export const maxXP = day.reduce((n, x) => n + x.xp, 150) + 30;
export const newDay = (name) => ({
  name,
  stage: 0,
  xp: 0,
  gear: [],
  ready: false,
  bonus: [],
  photos: [],
  side: null,
  perfect: [],
  misses: [],
  choices: [],
  bestTime: null,
  seed: Math.floor(Math.random() * 90) + 10,
});
