// Single-room server. Serve the same compiled map as the static site, never the repository.
import { createServer } from 'node:http';
import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import {
  mkdirSync,
  readFileSync,
  writeFileSync,
  renameSync,
  existsSync,
  readdirSync,
  createReadStream,
  statSync,
} from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { WebSocketServer, WebSocket } from 'ws';

const base = import.meta.dirname;
const vault = resolve(process.env.KU_DATA || join(base, '.local'));
mkdirSync(vault, { recursive: true, mode: 0o700 });
const idPattern = /^[a-z0-9_-]{3,32}$/;
const namePattern = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_ .-]{1,21}$/u;
const normalize = (s) => (typeof s === 'string' ? s.normalize('NFKC').trim().replace(/\s+/g, ' ') : '');
const filename = (id) => join(vault, 'student-' + id + '.json');
const read = (id) => (existsSync(filename(id)) ? JSON.parse(readFileSync(filename(id), 'utf8')) : null);
function save(user, create = false) {
  const file = filename(user.id),
    tmp = file + '.tmp';
  writeFileSync(create ? file : tmp, JSON.stringify(user), { flag: create ? 'wx' : 'w', mode: 0o600 });
  if (!create) renameSync(tmp, file);
}
function taken(name) {
  return readdirSync(vault)
    .filter((f) => /^student-[a-z0-9_-]+\.json$/.test(f))
    .some((f) => JSON.parse(readFileSync(join(vault, f), 'utf8')).name?.toLowerCase() === name.toLowerCase());
}
const derive = (password, salt) =>
  promisify(scrypt)(password, salt, 32, { N: 2 ** 16, r: 8, p: 2, maxmem: 96 * 1024 * 1024 });
const [command, id, nameArg] = process.argv.slice(2);
if (command === 'invite') {
  const name = normalize(nameArg);
  if (!idPattern.test(id || '') || read(id) || (name && (!namePattern.test(name) || taken(name))))
    throw Error(
      'Use a new ID (3–32 lowercase letters, numbers, _ or -) and an optional unique name (2–22 characters).',
    );
  const password = randomBytes(15).toString('base64url'),
    salt = randomBytes(16).toString('hex');
  save({ id, name, salt, hash: (await derive(password, salt)).toString('hex') }, true);
  console.log('Student ID   ' + id + '\nPassword     ' + password + '\n');
  process.exit(0);
}
if (command) throw Error('Use node server.mjs or node server.mjs invite <id> [display-name]');
const port = Number(process.env.PORT || 4186),
  host = process.env.KU_HOST || '127.0.0.1';
const origin = process.env.KU_ORIGIN;
if (origin && (!origin.startsWith('https://') || new URL(origin).origin !== origin))
  throw Error('KU_ORIGIN must be an exact HTTPS origin.');
if (!origin && host !== '127.0.0.1')
  throw Error('Set KU_ORIGIN and use a TLS reverse proxy for a remote deployment.');
const allowed = new Set(origin ? [origin] : ['http://localhost:' + port, 'http://127.0.0.1:' + port]);
const iceServers = JSON.parse(process.env.KU_ICE_SERVERS || '[]');
const files = new Map([
  ['/', '../index.html'],
  ['/index.html', '../index.html'],
  ['/style.css', '../style.css'],
  ['/script.js', '../script.js'],
  ['/campus-3d/', 'index.html'],
  ['/campus-3d/index.html', 'index.html'],
  ['/campus-3d/day.html', 'day.html'],
]);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(self)');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Cache-Control', 'no-cache');
  if (path === '/campus-3d') {
    res.writeHead(302, { Location: '/campus-3d/' });
    return res.end();
  }
  const file =
    files.get(path) || (/^\/image\/[a-z0-9_.-]+\.(jpg|png|jpeg|webp)$/i.test(path) ? '..' + path : null);
  if (!file || !['GET', 'HEAD'].includes(req.method) || !existsSync(resolve(base, file))) {
    res.writeHead(404);
    return res.end();
  }
  const abs = resolve(base, file);
  res.writeHead(200, {
    'Content-Type': types[extname(abs).toLowerCase()],
    'Content-Length': statSync(abs).size,
  });
  if (req.method === 'HEAD') return res.end();
  createReadStream(abs)
    .on('error', () => res.destroy())
    .pipe(res);
});
const sockets = new WebSocketServer({ noServer: true, maxPayload: 16384, perMessageDeflate: false });
server.on('upgrade', (req, socket, head) => {
  if (!allowed.has(req.headers.origin) || req.url !== '/campus-3d/live' || sockets.clients.size >= 32) {
    return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
  }
  sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit('connection', ws, req));
});
const room = new Map(),
  limit = 8;
const zones = new Set(['campus', 'dorm', 'wash', 'private', 'class', 'lab', 'library', 'digital']);
function send(ws, msg) {
  if (ws.readyState !== WebSocket.OPEN) return;
  if (ws.bufferedAmount > 512 * 1024) return ws.terminate();
  ws.send(JSON.stringify(msg));
}
function broadcast(msg, except) {
  for (const ws of room.values()) if (ws !== except) send(ws, msg);
}
function reject(ws, msg) {
  send(ws, { type: 'error', message: msg });
  ws.close(4001, 'Access denied');
}
const attempts = new Map();
let checking = 0;
function over(key, limit) {
  const now = Date.now();
  if (!attempts.has(key) || now > attempts.get(key).until)
    attempts.set(key, { count: 0, until: now + 60000 });
  return ++attempts.get(key).count > limit;
}
const fakeSalt = randomBytes(16).toString('hex');
async function login(ws, msg) {
  const { id, password } = msg;
  const error = 'Check your student ID and password.';
  if (typeof id !== 'string' || !idPattern.test(id) || typeof password !== 'string' || password.length > 128)
    return reject(ws, error);
  if (checking >= 3 || over('ip:' + ws.ip, 36) || over('id:' + id, 7))
    return reject(ws, 'Too many attempts. Try again in a minute.');
  ws.status = 'checking';
  checking++;
  let ok;
  try {
    const user = read(id),
      result = await derive(password, user?.salt || fakeSalt);
    ok = user && timingSafeEqual(result, Buffer.from(user.hash, 'hex'));
  } finally {
    checking--;
  }
  if (ws.readyState !== WebSocket.OPEN) return;
  if (!ok) return reject(ws, error);
  if ([...room.values()].some((p) => p.account === id))
    return reject(ws, 'This student ID is already online.');
  ws.status = 'verified';
  ws.account = id;
  send(ws, { type: 'verified', name: read(id).name });
}
function joinRoom(ws, msg) {
  if (room.size >= limit) return reject(ws, 'Campus is full. Try again shortly.');
  if ([...room.values()].some((p) => p.account === ws.account))
    return reject(ws, 'This student ID is already online.');
  const user = read(ws.account);
  if (!user || !['checks', 'kurti'].includes(msg.look)) return reject(ws, 'Invalid profile.');
  if (!user.name) {
    const name = normalize(msg.name);
    if (!namePattern.test(name) || taken(name))
      return send(ws, {
        type: 'nameError',
        message:
          'Choose an unused name with 2–22 letters or numbers. Spaces, dots, dashes and underscores are allowed.',
      });
    user.name = name;
    save(user);
  }
  clearTimeout(ws.deadline);
  ws.status = 'live';
  ws.person = { id: randomUUID(), name: user.name, look: msg.look, voice: false, muted: true, pose: null };
  send(ws, { type: 'welcome', self: ws.person, others: [...room.values()].map((w) => w.person), iceServers });
  room.set(ws.person.id, ws);
  broadcast({ type: 'arrive', person: ws.person }, ws);
}
function handle(ws, msg) {
  const p = ws.person;
  if (msg.type === 'move') {
    const { zone, x, z, yaw, jump, gesture } = msg;
    if (
      !zones.has(zone) ||
      ![x, z, yaw, jump].every(Number.isFinite) ||
      jump < 0 ||
      jump > 1.6 ||
      Math.abs(yaw) > 10 ||
      (zone === 'campus'
        ? x < -980 || x > 1060 || z < -1130 || z > 575
        : Math.abs(x) > 6 || Math.abs(z) > 6) ||
      !['stand', 'wave', 'tea', 'sit', 'study'].includes(gesture)
    )
      return;
    const item = ['bag', 'book', 'pen'].includes(msg.item) ? msg.item : '';
    p.pose = { zone, x, z, yaw, jump, gesture, item };
    broadcast({ type: 'move', id: p.id, pose: p.pose }, ws);
  } else if (msg.type === 'chat') {
    const body = normalize(msg.body);
    if (!body || body.length > 240 || Date.now() - ws.lastChat < 400) return;
    ws.lastChat = Date.now();
    broadcast({ type: 'chat', id: p.id, body });
  } else if (msg.type === 'voice') {
    p.voice = msg.on === true;
    p.muted = !p.voice || msg.muted !== false;
    broadcast({ type: 'voice', id: p.id, on: p.voice, muted: p.muted });
  } else if (msg.type === 'signal') {
    const other = room.get(msg.to);
    if (other && other !== ws && other.person.voice && p.voice)
      send(other, { type: 'signal', id: p.id, data: msg.data });
  }
}
sockets.on('connection', (ws, req) => {
  ws.ip = req.socket.remoteAddress;
  ws.alive = true;
  ws.status = 'new';
  ws.lastChat = 0;
  ws.budget = 90;
  ws.expires = Date.now() + 12 * 3600000;
  ws.deadline = setTimeout(() => reject(ws, 'Login timed out. Please sign in again.'), 120000);
  ws.on('pong', () => (ws.alive = true));
  ws.on('error', () => ws.terminate());
  ws.on('message', async (data, binary) => {
    if (binary || --ws.budget < 0) return ws.terminate();
    try {
      const msg = JSON.parse(data.toString());
      if (ws.status === 'new' && msg.type === 'login') await login(ws, msg);
      else if (ws.status === 'verified' && msg.type === 'join') joinRoom(ws, msg);
      else if (ws.status === 'live') handle(ws, msg);
    } catch {
      reject(ws, 'Unable to complete that request.');
    }
  });
  ws.on('close', () => {
    clearTimeout(ws.deadline);
    if (ws.person && room.delete(ws.person.id)) broadcast({ type: 'leave', id: ws.person.id });
  });
});
setInterval(() => {
  for (const ws of sockets.clients) ws.budget = 90;
}, 1000).unref();
setInterval(() => {
  for (const ws of sockets.clients) {
    if (!ws.alive || Date.now() > ws.expires) {
      ws.terminate();
      continue;
    }
    ws.alive = false;
    ws.ping();
  }
  for (const [key, v] of attempts) if (Date.now() > v.until) attempts.delete(key);
}, 20000).unref();
server.listen(port, host, () => console.log('KU campus listening on ' + host + ' port ' + port));
