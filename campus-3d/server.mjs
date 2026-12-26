import { createServer } from 'node:http';
import { randomUUID, createHmac, timingSafeEqual } from 'node:crypto';
import { readFileSync, existsSync, createReadStream, statSync } from 'node:fs';
import { resolve, join, extname } from 'node:path';
import { WebSocketServer, WebSocket } from 'ws';
import { membership, secret, Denied, normalize } from './membership.mjs';
import { momentAt, moments } from './reunion.mjs';

const cloud = !!process.env.VERCEL;
const base = import.meta.dirname;
const vault = resolve(process.env.KU_DATA || join(base, '.local'));
const ownerFile = join(vault, 'owner.json');
const owner = cloud
  ? JSON.parse(process.env.KU_OWNER || 'null')
  : existsSync(ownerFile)
    ? JSON.parse(readFileSync(ownerFile, 'utf8'))
    : null;
if (cloud && (!owner?.hash || !owner.salt)) throw Error('Missing KU owner configuration');
const members = membership({ dir: vault, remote: cloud, owner });
const [command, id, nameArg] = cloud ? [] : process.argv.slice(2);
if (command === 'invite') {
  const password = secret();
  await members.localInvite(id, normalize(nameArg), password);
  console.log('Student ID   ' + id + '\nPassword     ' + password + '\n');
  process.exit(0);
}
if (command === 'demos') {
  for (let i = 1; i <= 8; i++) await members.localInvite('demo' + i, '', 'password' + i, true);
  console.log('Eight local preview accounts ready.');
  process.exit(0);
}
if (command) throw Error('Unknown local command');
const port = Number(process.env.PORT || 4186),
  host = process.env.KU_HOST || '127.0.0.1';
const origin = process.env.KU_ORIGIN;
if (origin && (!origin.startsWith('https://') || new URL(origin).origin !== origin))
  throw Error('KU_ORIGIN must be an exact HTTPS origin.');
if (!origin && host !== '127.0.0.1')
  throw Error('Set KU_ORIGIN and use a TLS reverse proxy for a remote deployment.');
const allowed = new Set(
  cloud
    ? ['https://rohitmittakola.github.io', 'https://ku-campus-rohit.vercel.app']
    : origin
      ? [origin]
      : ['http://localhost:' + port, 'http://127.0.0.1:' + port],
);
const iceServers = JSON.parse(
  process.env.KU_ICE_SERVERS ||
    (cloud
      ? '[{"urls":["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302","stun:stun.cloudflare.com:3478"]}]'
      : '[]'),
);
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
  if (cloud) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ service: 'KU Navigator', protocol: 1 }));
  }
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
  if (
    !allowed.has(req.headers.origin) ||
    (!cloud && req.url !== '/campus-3d/live') ||
    sockets.clients.size >= 32
  ) {
    return socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');
  }
  socket.setNoDelay?.(true);
  sockets.handleUpgrade(req, socket, head, (ws) => sockets.emit('connection', ws, req));
});
const membersRoom = new Map(),
  demoRoom = new Map(),
  limit = 8;
// Each slot maps to a distinct landing spot, even when everyone travels at once.
function freeSlot(room) {
  const taken = new Set([...room.values()].map((ws) => ws.person.slot));
  let slot = 0;
  while (taken.has(slot)) slot++;
  return slot;
}
function groupAt(room, key) {
  return [...room.values()].filter((w) => w.moment === key).map((w) => w.person.id);
}
function changeMoment(ws, key) {
  const previous = ws.moment;
  if (previous === key) return;
  ws.moment = key;
  for (const stop of [previous, key]) {
    if (stop) broadcast(ws.room, { type: 'reunion', stop, ids: groupAt(ws.room, stop) });
  }
}
function leave(ws) {
  if (!ws.person || !ws.room.delete(ws.person.id)) return;
  changeMoment(ws, null);
  broadcast(ws.room, { type: 'leave', id: ws.person.id });
}
const zones = new Set([
  'campus',
  'dorm',
  'wash',
  'private',
  'class',
  'lab',
  'library',
  'digital',
  'informatics',
  'stacks',
]);
function send(ws, msg) {
  if (ws.readyState !== WebSocket.OPEN) return;
  if (ws.bufferedAmount > 512 * 1024) return ws.terminate();
  ws.send(JSON.stringify(msg));
}
function broadcast(room, msg, except) {
  for (const ws of room.values()) if (ws !== except) send(ws, msg);
}
function reject(ws, msg) {
  send(ws, { type: 'error', message: msg });
  ws.close(4001, 'Access denied');
}
const attempts = new Map();
let checking = 0;
const waiting = [];
function over(key, limit) {
  const now = Date.now();
  if (!attempts.has(key) || now > attempts.get(key).until)
    attempts.set(key, { count: 0, until: now + 60000 });
  return ++attempts.get(key).count > limit;
}

// Reconnect after a serverless socket rotation without keeping the player's password in the browser.
const ticketKey = owner?.hash || secret();
function sign(payload) {
  return createHmac('sha256', ticketKey).update(payload).digest('hex');
}
function resumeTicket(ws) {
  const payload = Buffer.from(
    JSON.stringify({
      id: ws.account,
      session: ws.session,
      expiry: ws.expires,
      ref: ws.identity.salt,
      look: ws.person.look,
    }),
  ).toString('base64url');
  return payload + '.' + sign(payload);
}
function readTicket(token) {
  if (typeof token !== 'string' || token.length > 700) return;
  const [p, mac] = token.split('.');
  if (!/^[a-f0-9]{64}$/.test(mac) || !timingSafeEqual(Buffer.from(sign(p)), Buffer.from(mac))) return;
  const data = JSON.parse(Buffer.from(p, 'base64url').toString());
  if (data.expiry > Date.now()) return data;
}
const connected = (id, room = membersRoom) => [...room.values()].find((p) => p.account === id);
async function login(ws, msg) {
  const resume = msg.type === 'resume' ? readTicket(msg.ticket) : null;
  const account = resume?.id ?? msg.id;
  if (waiting.length >= limit || over('ip:' + ws.ip, 36) || over('id:' + String(account).slice(0, 32), 9))
    return reject(ws, 'Too many attempts. Try again in a minute.');
  ws.status = 'checking';
  // Keep the memory cost of password checks bounded while a whole class signs in together.
  if (checking < 3) checking++;
  else await new Promise((resolve) => waiting.push(resolve));
  try {
    if (ws.readyState !== WebSocket.OPEN) return;
    if (msg.type === 'request') {
      if (cloud && ['demo1', 'demo2'].includes(msg.id))
        return reject(ws, 'This demo needs no approval. Go back to sign in.');
      if (over('request:' + ws.ip, 5)) return reject(ws, 'Please wait a minute before requesting again.');
      const code = await members.request(msg);
      send(ws, { type: 'requested', code });
      ws.close(1000);
      return;
    }
    // Public demos have no membership record and never enter the approved campus.
    const demo = cloud && typeof account === 'string' && /^demo[12]$/.test(account);
    if (demo && !resume && msg.password !== 'password' + account.at(-1))
      throw new Denied('Check your demo ID and password.');
    ws.room = demo ? demoRoom : membersRoom;
    const user = demo
      ? { id: account, name: 'Explorer ' + account.at(-1) }
      : resume ? await members.recover(resume) : await members.login(msg);
    if (ws.readyState !== WebSocket.OPEN) return;
    if (connected(user.id, ws.room) && connected(user.id, ws.room).session !== resume?.session)
      return reject(ws, 'This student ID is already online.');
    ws.status = 'verified';
    ws.account = user.id;
    ws.identity = user;
    ws.session = resume?.session || secret();
    if (resume) {
      ws.expires = resume.expiry;
      return await joinRoom(ws, resume);
    }
    send(ws, { type: 'verified', name: user.name, ...(user.admin ? { admin: true } : {}) });
  } finally {
    if (waiting.length) waiting.shift()();
    else checking--;
  }
}
async function joinRoom(ws, msg) {
  if (!['checks', 'kurti'].includes(msg.look)) return reject(ws, 'Invalid profile.');
  ws.status = 'joining';
  const room = ws.room;
  let user;
  try {
    user = room === demoRoom ? ws.identity : await members.join(ws.identity, msg.name);
  } catch (e) {
    if (e instanceof Denied && !ws.identity.name) {
      ws.status = 'verified';
      return send(ws, { type: 'nameError', message: e.message });
    }
    throw e;
  }
  if (ws.readyState !== WebSocket.OPEN) return;
  const old = connected(ws.account, room);
  if (old) {
    if (ws.session !== old.session) return reject(ws, 'This student ID is already online.');
    old.close(4001);
    leave(old);
  }
  if (room.size >= limit) return reject(ws, 'Campus is full. Try again shortly.');
  clearTimeout(ws.deadline);
  ws.status = 'live';
  ws.person = {
    id: randomUUID(), slot: freeSlot(room), name: user.name, look: msg.look,
    voice: false, muted: true, pose: null,
  };
  send(ws, {
    type: 'welcome',
    self: ws.person,
    others: [...room.values()].map((w) => w.person),
    groups: Object.fromEntries(moments.map(({ key }) => [key, groupAt(room, key)])),
    iceServers,
    admin: !!user.admin,
    ticket: resumeTicket(ws),
  });
  room.set(ws.person.id, ws);
  broadcast(ws.room, { type: 'arrive', person: ws.person }, ws);
}
async function admin(ws, msg) {
  if (!ws.identity?.admin || ws.account !== 'rohit') return reject(ws, 'Owner access required.');
  if (over('admin:' + ws.session, 50))
    return send(ws, { type: 'adminError', message: 'Please wait a minute.' });
  try {
    if (msg.action !== 'list') {
      await members.manage(msg);
      const player = connected(msg.id);
      if (msg.action === 'remove' && player) reject(player, 'Access revoked by the owner.');
    }
    send(ws, { type: 'members', users: await members.list() });
  } catch (e) {
    send(ws, {
      type: 'adminError',
      message: e instanceof Denied ? e.message : 'Could not update members. Refresh and try again.',
    });
  }
}
function handle(ws, msg) {
  const room = ws.room;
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
        : Math.abs(x) > 13 || Math.abs(z) > 13) ||
      !['stand', 'wave', 'tea', 'sit', 'study', 'dance', 'crouch', 'namaste', 'salute', 'clap', 'selfie', 'laugh', 'heart','stretch','phone','read','type'].includes(gesture)
    )
      return;
    const item = ['bag', 'book', 'pen'].includes(msg.item) ? msg.item : '';
    const floor = zone === 'informatics' && Number.isFinite(msg.floor) && msg.floor >= 0 && msg.floor <= 4.2
      ? msg.floor : 0;
    p.pose = { zone, x, z, yaw, jump, gesture, item, floor };
    broadcast(ws.room, { type: 'move', id: p.id, pose: p.pose }, ws);
    changeMoment(ws, momentAt(p.pose));
  } else if (msg.type === 'chat') {
    const body = normalize(msg.body);
    if (!body || body.length > 240 || Date.now() - ws.lastChat < 400) return;
    ws.lastChat = Date.now();
    broadcast(ws.room, { type: 'chat', id: p.id, body });
  } else if (msg.type === 'voice') {
    p.voice = msg.on === true;
    p.muted = !p.voice || msg.muted !== false;
    broadcast(ws.room, { type: 'voice', id: p.id, on: p.voice, muted: p.muted });
  } else if (msg.type === 'signal') {
    const other = room.get(msg.to);
    if (other && other !== ws && other.person.voice && p.voice)
      send(other, { type: 'signal', id: p.id, data: msg.data });
  } else if (msg.type === 'audio' && p.voice && !p.muted) {
    if (
      typeof msg.data !== 'string' ||
      msg.data.length > 6000 ||
      !Number.isFinite(msg.rate) ||
      msg.rate < 8000 ||
      msg.rate > 48000
    )
      return;
    for (const other of room.values())
      if (other !== ws && other.person.voice)
        send(other, { type: 'audio', id: p.id, data: msg.data, rate: msg.rate });
  }
}
sockets.on('connection', (ws, req) => {
  ws.ip = cloud
    ? req.headers['x-vercel-forwarded-for'] || req.socket.remoteAddress
    : req.socket.remoteAddress;
  ws.alive = true;
  ws.missed = 0;
  ws.status = 'new';
  ws.lastChat = 0;
  ws.budget = 150;
  ws.expires = Date.now() + 12 * 3600000;
  ws.deadline = setTimeout(() => reject(ws, 'Login timed out. Please sign in again.'), 120000);
  ws.on('pong', () => {
    ws.alive = true;
    ws.missed = 0;
  });
  ws.on('error', () => ws.terminate());
  ws.on('message', async (data, binary) => {
    ws.alive = true;
    ws.missed = 0;
    if (binary || --ws.budget < 0) {
      if (ws.budget < 0) console.warn('ws budget exceeded', ws.account);
      return ws.terminate();
    }
    try {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'ping') return send(ws, Number.isFinite(msg.t) ? { type: 'pong', t: msg.t } : { type: 'pong' });
      if (ws.status === 'new' && ['login', 'request', 'resume'].includes(msg.type)) await login(ws, msg);
      else if (['verified', 'live'].includes(ws.status) && msg.type === 'admin') await admin(ws, msg);
      else if (ws.status === 'verified' && msg.type === 'join') await joinRoom(ws, msg);
      else if (ws.status === 'live') handle(ws, msg);
    } catch (e) {
      if (!(e instanceof Denied)) console.error('Membership operation failed', e.name, e.code);
      reject(ws, e instanceof Denied ? e.message : 'Unable to complete that request.');
    }
  });
  ws.on('close', (code, reason) => {
    clearTimeout(ws.deadline);
    if (ws.account) console.log('ws close', ws.account, code, String(reason || ''));
    leave(ws);
  });
});
setInterval(() => {
  for (const ws of sockets.clients) ws.budget = 150;
}, 1000).unref();
setInterval(() => {
  for (const ws of sockets.clients) {
    if (Date.now() > ws.expires || (!ws.alive && ++ws.missed >= 3)) {
      ws.terminate();
      continue;
    }
    ws.alive = false;
    ws.ping();
  }
  for (const [key, v] of attempts) if (Date.now() > v.until) attempts.delete(key);
}, 25000).unref();
if (cloud)
  setInterval(async () => {
    if (!membersRoom.size) return;
    try {
      const current = await members.valid();
      for (const w of membersRoom.values()) if (!current(w.identity)) reject(w, 'Access revoked by the owner.');
    } catch (e) {
      console.error('Member check failed', e?.message || e);
    }
  }, 20000).unref();
export default server;
if (!cloud) server.listen(port, host, () => console.log('KU campus listening on ' + host + ' port ' + port));
