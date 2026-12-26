import { WebSocket } from 'ws';
import assert from 'node:assert/strict';
import { once } from 'node:events';
const live = process.argv.includes('--live');
let server,
  url = 'wss://ku-campus-rohit.vercel.app/api/live';
if (!live) {
  process.env.VERCEL = '1';
  process.env.KU_OWNER = JSON.stringify({ hash: 'test', salt: 'test' });
  server = (await import('./server.mjs')).default;
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  url = 'ws://127.0.0.1:' + server.address().port + '/api/live';
}
const sockets = [];
async function join(n, ticket) {
  const ws = new WebSocket(url, { origin: 'https://rohitmittakola.github.io' });
  sockets.push(ws);
  const queue = [];
  ws.on('message', (data) => queue.push(JSON.parse(data)));
  ws.take = async (type) => {
    for (let i = 0; i < 300; i++) {
      const msg = queue.find((m) => m.type === type || m.type === 'error');
      if (msg?.type === 'error') throw Error(msg.message);
      if (msg) return queue.splice(queue.indexOf(msg), 1)[0];
      await new Promise((r) => setTimeout(r, 40));
    }
    throw Error('Missing ' + type);
  };
  ws.post = (msg) => ws.send(JSON.stringify(msg));
  await once(ws, 'open');
  if (ticket) ws.post({ type: 'resume', ticket });
  else {
    ws.post({ type: 'login', id: 'demo' + n, password: 'password' + n });
    const verified = await ws.take('verified');
    assert(!verified.admin);
    ws.post({ type: 'join', look: n === 1 ? 'checks' : 'kurti' });
  }
  ws.welcome = await ws.take('welcome');
  assert.equal(ws.welcome.self.name, 'Explorer ' + n);
  return ws;
}
try {
  const a = await join(1),
    b = await join(2);
  assert.deepEqual(
    b.welcome.others.map((p) => p.id),
    [a.welcome.self.id],
  );
  assert.equal((await a.take('arrive')).person.id, b.welcome.self.id);
  for (const [src, dest] of [
    [a, b],
    [b, a],
  ]) {
    src.post({ type: 'move', zone: 'campus', x: 20, z: 10, yaw: 0, jump: 0, gesture: 'wave' });
    assert.equal((await dest.take('move')).id, src.welcome.self.id);
  }
  console.log('Both explorers see each other and receive movement');
  b.close();
  await a.take('leave');
  const c = await join(2, b.welcome.ticket);
  assert.equal(c.welcome.others[0].id, a.welcome.self.id);
  console.log('Reconnect passed');
} finally {
  for (const ws of sockets) ws.close();
  server?.close();
}
