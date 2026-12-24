// End-to-end owner flow. Use a disposable membership and always remove it on exit.
import { WebSocket } from 'ws';
import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const live = process.argv.includes('--live');
const endpoint = live ? 'wss://ku-campus-rohit.vercel.app/api/live' : 'ws://127.0.0.1:4186/campus-3d/live';
const origin = live ? 'https://rohitmittakola.github.io' : 'http://127.0.0.1:4186';
const password = readFileSync(process.argv[2], 'utf8').match(/Password\s+(\S+)/)[1];
const all = [];
async function client() {
  const s = new WebSocket(endpoint, { origin, handshakeTimeout: 16000 });
  all.push(s);
  const inbox = [];
  s.on('message', (data) => inbox.push(JSON.parse(data)));
  await new Promise((resolve, reject) => {
    s.once('open', resolve);
    s.once('error', reject);
  });
  s.on('error', () => {});
  const receive = async (type, msg) => {
    if (msg) s.send(JSON.stringify(msg));
    for (let i = 0; i < 230; i++) {
      const j = inbox.findIndex((m) => m.type === type || m.type === 'error' || m.type === 'adminError');
      if (j >= 0) {
        const m = inbox.splice(j, 1)[0];
        if (type !== m.type) throw Error(type + ' received ' + m.type + ' ' + m.message);
        return m;
      }
      await new Promise((r) => setTimeout(r, 50));
    }
    throw Error('Timeout waiting for ' + type);
  };
  receive.send = (msg) => s.send(JSON.stringify(msg));
  return receive;
}
const n = 10000 + randomBytes(2).readUInt16BE();
const user = {
  id: 'demo' + n,
  password: 'password' + n,
  name: 'Test ' + n,
  device: randomBytes(32).toString('hex'),
};
let admin, ref;
async function remove() {
  const result = await admin('members', { type: 'admin', action: 'remove', id: user.id, ref });
  assert(!result.users.some((r) => r.id === user.id));
  ref = null;
}
try {
  admin = await client();
  assert((await admin('verified', { type: 'login', id: 'rohit', password })).admin);
  const { code } = await (await client())('requested', { type: 'request', ...user });
  const queue = await admin('members', { type: 'admin', action: 'list' });
  ref = queue.users.find((u) => u.id === user.id).created;
  assert((await (await client())('error', { type: 'login', ...user })).message.includes('Waiting'));
  await admin('adminError', { type: 'admin', id: user.id, ref, action: 'approve', code: 'wrong' });
  await admin('members', { type: 'admin', id: user.id, ref, action: 'approve', code });
  await (
    await client()
  )('error', { type: 'login', ...user, device: 'f'.repeat(64) });
  console.log('Owner, approval, pending and device restrictions passed');
  const player = await client();
  const verified = await player('verified', { type: 'login', ...user });
  assert.equal(verified.name, user.name);
  assert(!verified.admin);
  await admin('welcome', { type: 'join', look: 'checks' });
  const room = await player('welcome', { type: 'join', look: 'kurti', name: 'Fake' });
  assert(
    room.others.some((u) => u.name === 'Rohit'),
    'Owner in another instance',
  );
  assert.equal(room.self.name, user.name);
  await admin('arrive');
  const msg = await player('chat', { type: 'chat', body: 'hello' });
  assert.equal((await admin('chat')).body, msg.body);
  for (const zone of ['stacks', 'informatics']) {
    player.send({ type: 'move', gesture: 'crouch', x: 0, z: 8.1, yaw: 0, zone, jump: 0 });
    assert.equal((await admin('move')).pose.zone, zone);
  }
  console.log('Two signed-in browsers share a room, chat and both new halls');
  const replacement = await client();
  const resumed = await replacement('welcome', { type: 'resume', ticket: room.ticket });
  assert.equal(resumed.self.name, user.name);
  await remove();
  assert((await replacement('error')).message.includes('revoked'));
  await (
    await client()
  )('error', { type: 'login', ...user });
  console.log('Resume, forced sign-out and account cleanup passed');
} finally {
  try {
    if (ref) await remove();
  } finally {
    for (const s of all) s.close();
  }
}
