// Exercise the real service with eight independent connections and disposable accounts.
import { WebSocket } from 'ws';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { membership } from './membership.mjs';
import { doors, moments } from './reunion.mjs';
import { setTimeout as sleep } from 'node:timers/promises';

const listener = createServer().listen(0, '127.0.0.1');
await once(listener, 'listening');
const { port } = listener.address();
listener.close();
const origin = 'http://127.0.0.1:' + port;
const dir = await mkdtemp(join(tmpdir(), 'ku-room-'));
const members = membership({ dir });
const sockets = [];
let service;
async function connect() {
  const ws = new WebSocket('ws://127.0.0.1:' + port + '/campus-3d/live', { origin });
  sockets.push(ws);
  const inbox = [];
  ws.on('message', (data) => inbox.push(JSON.parse(data)));
  await once(ws, 'open');
  const send = (message) => ws.send(JSON.stringify(message));
  async function wait(type, match = () => true) {
    for (let i = 0; i < 1000; i++) {
      const n = inbox.findIndex((m) => m.type === 'error' || (m.type === type && match(m)));
      if (n >= 0) {
        const m = inbox.splice(n, 1)[0];
        assert.equal(m.type, type, m.message);
        return m;
      }
      await sleep(10);
    }
    assert.fail('Missing ' + type);
  }
  return { ws, inbox, send, wait };
}
const pose = (key, gesture = 'stand', [x, z] = doors[key] || [0, 3]) => ({
  type: 'move', zone: doors[key] ? 'campus' : key, x, z, gesture, yaw: 0, jump: 0,
});
try {
  for (let i = 0; i < 9; i++) await members.localInvite('test' + i, 'Classmate ' + i, 'test-password-' + i);
  service = spawn(process.execPath, ['server.mjs'], {
    cwd: import.meta.dirname,
    env: { ...process.env, KU_HOST: '127.0.0.1', PORT: String(port), KU_DATA: dir, KU_ORIGIN: '', VERCEL: '' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await once(service.stdout, 'data');
  const players = await Promise.all(Array.from({ length: 8 }, connect));
  async function login(c, i) {
    c.send({ type: 'login', id: 'test' + i, password: 'test-password-' + i });
    await c.wait('verified');
    c.send({ type: 'join', look: i % 2 ? 'kurti' : 'checks' });
  }
  await Promise.all(players.map(async (c, i) => {
    await login(c, i);
    c.welcome = await c.wait('welcome');
    for (let j = c.welcome.others.length; j < 7; j++) await c.wait('arrive');
  }));
  assert.equal(new Set(players.map((c) => c.welcome.self.slot)).size, 8);
  const extra = await connect();
  await login(extra, 8);
  assert.match((await extra.wait('error')).message, /full/);
  console.log('Eight simultaneous logins succeeded, distinct slots, ninth declined.');

  for (let i = 0; i < 60; i++) {
    for (const [j, c] of players.entries()) {
      c.send({ ...pose('informatics', 'stand', [j, i / 10]), floor: 4.2 });
      if (i === 25) c.send({ type: 'chat', body: 'Hello ' + j });
    }
    await sleep(50);
  }
  await Promise.all(players.map(async (c) => {
    c.send({ type: 'ping' });
    await c.wait('pong');
    const moves = c.inbox.filter((m) => m.type === 'move');
    assert.equal(moves.length, 7 * 60);
    assert(moves.every((m) => m.pose.floor === 4.2));
    assert.equal(new Set(c.inbox.filter((m) => m.type === 'chat').map((m) => m.body)).size, 8);
  }));
  console.log('3,360 movement deliveries at 20 updates/s per player, all chats and floor heights received.');

  const group = (key, count) => Promise.all(players.map((c) =>
    c.wait('reunion', (m) => m.stop === key && m.ids.length === count)));
  for (const { key, action } of moments) {
    players[0].send(pose(key, action));
    players[1].send(pose('ground', action));
    players[1].send(pose(key, 'stand'));
    await group(key, 1);
    for (const c of players.slice(1, 5)) c.send(pose(key, action));
    const guests = players.slice(0, 5).map((c) => c.welcome.self.id).sort();
    for (const m of await group(key, 5)) assert.deepEqual(m.ids.sort(), guests);
    for (const c of players) c.send(pose(key));
    await group(key, 0);
    for (const c of players) c.inbox.length = 0;
  }
  players[0].send(pose('tea', 'tea'));
  players[1].send(pose('tea', 'tea'));
  await group('tea', 2);
  const old = players[0];
  old.ws.terminate();
  await players[1].wait('reunion', (m) => m.ids.length === 1 && m.ids[0] === players[1].welcome.self.id);
  await players[1].wait('leave', (m) => m.id === old.welcome.self.id);
  players[0] = await connect();
  players[0].send({ type: 'resume', ticket: old.welcome.ticket });
  const welcome = await players[0].wait('welcome');
  assert.deepEqual(welcome.groups.tea, [players[1].welcome.self.id]);
  assert.equal(welcome.others.length, 7);
  players[0].send(pose('tea', 'tea'));
  await group('tea', 2);
  console.log('All five activities, five-person groups, leave and session recovery passed.');
} finally {
  for (const ws of sockets) ws.terminate();
  if (service && service.exitCode === null) {
    service.kill();
    await once(service, 'exit');
  }
  await rm(dir, { recursive: true, force: true });
}
