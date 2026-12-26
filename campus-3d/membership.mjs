import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { readFile, writeFile, rename, mkdir } from 'node:fs/promises';
import { join as pathJoin } from 'node:path';

export const idPattern = /^[a-z0-9_-]{3,32}$/;
export const namePattern = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_ .-]{1,21}$/u;
export const normalize = (s) =>
  typeof s === 'string' ? s.normalize('NFKC').trim().replace(/\s+/g, ' ') : '';
const keyOf = (id) => 'id-' + id;
const derive = (password, salt) =>
  promisify(scrypt)(password, salt, 32, { N: 2 ** 16, r: 8, p: 2, maxmem: 96 * 1024 * 1024 });
export const secret = () => randomBytes(24).toString('base64url');
export const digest = (s) => createHash('sha256').update(s).digest('hex');
export async function credentials(password) {
  const salt = secret();
  return { salt, hash: (await derive(password, salt)).toString('hex') };
}
const dummy = secret();
export class Denied extends Error {}
function fail(message) {
  throw new Denied(message);
}
const bound = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const matches = (a, b) =>
  bound(a) && bound(b) && timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
const deviceOf = (msg) => (typeof msg.device === 'string' && bound(msg.device) ? digest(msg.device) : null);
function codeOf(hash) {
  return hash.slice(0, 8).toUpperCase();
}
function expire(users) {
  const cutoff = Date.now() - 7 * 86400000;
  for (const [k, v] of Object.entries(users))
    if (v.state === 'pending' && v.created < cutoff) delete users[k];
}
const nameUsed = (users, name) =>
  name.toLowerCase() === 'rohit' ||
  Object.values(users).some((u) => u.state === 'approved' && u.name.toLowerCase() === name.toLowerCase());
const openDemo = /^demo([1-9]\d{0,3})$/;
const anyDemo = /^demo([1-9]\d{0,4})$/;

export function membership({ dir, remote, owner }) {
  const path = 'members-v1.json';
  const file = pathJoin(dir, path);
  async function read() {
    if (remote) {
      const { get } = await import('@vercel/blob');
      const r = await get(path, { access: 'private', useCache: false });
      if (!r) return { users: {} };
      if (r.statusCode !== 200) throw Error('Member storage unavailable');
      return { users: await new Response(r.stream).json(), etag: r.blob.etag };
    }
    try {
      return { users: JSON.parse(await readFile(file, 'utf8')) };
    } catch (err) {
      if (err.code !== 'ENOENT') throw err;
      return { users: {} };
    }
  }
  let writes = Promise.resolve();
  // Serialise local updates and guard against concurrent cloud updates with the store's ETag.
  function update(edit) {
    const run = writes.then(async () => {
      for (let n = 0; n < 4; n++) {
        const { users, etag } = await read();
        expire(users);
        const result = edit(users),
          text = JSON.stringify(users);
        if (!remote) {
          await mkdir(dir, { recursive: true, mode: 0o700 });
          await writeFile(file + '.tmp', text, { mode: 0o600 });
          await rename(file + '.tmp', file);
        } else {
          const { put } = await import('@vercel/blob');
          try {
            await put(path, text, {
              access: 'private',
              addRandomSuffix: false,
              contentType: 'application/json',
              ...(etag ? { ifMatch: etag } : { allowOverwrite: false }),
            });
          } catch (e) {
            if (n === 3 || !/precondition|already exists|if.match|412|conflict/i.test(e.message)) throw e;
            continue;
          }
        }
        return result;
      }
    });
    writes = run.catch(() => {});
    return run;
  }
  function getUser(users, id) {
    if (id === 'rohit') return owner && { ...owner, id, name: 'Rohit', state: 'approved', admin: true };
    const u=users[keyOf(id)];
    // Legacy password-only demos must request device approval on the public service.
    if(remote && openDemo.test(id) && !u?.device)return;
    return u;
  }
  async function request(msg) {
    const { id, password } = msg;
    const name = normalize(msg.name),
      device = deviceOf(msg);
    if (typeof id !== 'string' || !idPattern.test(id) || ['rohit', 'admin', 'owner'].includes(id))
      fail('Choose a new login ID with 3–32 lowercase letters or numbers.');
    if (!namePattern.test(name) || name.toLowerCase() === 'rohit')
      fail('Choose a campus name with 2–22 letters or numbers.');
    const demo = anyDemo.exec(id);
    if (!device) fail('Allow browser storage to request access.');
    if (
      typeof password !== 'string' ||
      password.length > 128 ||
      (demo ? password !== 'password' + demo[1] : password.length < 10 || /^password\d*$/i.test(password))
    )
      fail(
        demo
          ? 'For ' + id + ' use password' + demo[1] + '.'
          : 'Use a longer password of at least 10 characters.',
      );
    const existing = (await read()).users[keyOf(id)];
    if (existing && existing.device === device && existing.state === 'pending') return codeOf(device);
    const keys = await credentials(password);
    return update((users) => {
      if(remote&&openDemo.test(id)&&!users[keyOf(id)]?.device)delete users[keyOf(id)];
      if (users[keyOf(id)] || nameUsed(users, name))
        fail('That ID or name is in use. Try another or contact Rohit.');
      if (Object.values(users).filter((u) => u.state === 'pending').length >= 60)
        fail('The request list is full. Contact Rohit.');
      users[keyOf(id)] = { id, name, device, created: Date.now(), state: 'pending', ...keys };
      return codeOf(device);
    });
  }
  async function login(msg) {
    const { id, password } = msg;
    const error = remote && typeof id === 'string' && anyDemo.test(id)
      ? 'Check your demo password and use the approved browser. If this ID is already in use, contact Rohit.'
      : 'Check your ID and password and use the browser you registered with.';
    if (
      typeof id !== 'string' ||
      !idPattern.test(id) ||
      typeof password !== 'string' ||
      password.length > 128
    )
      fail(error);
    const demo = openDemo.exec(id);
    if (!remote && demo) {
      if (password !== 'password' + demo[1]) fail('Check your ID and password.');
      const existing = (await read()).users[keyOf(id)];
      if (existing?.state === 'approved' && !existing.device) return existing;
      const keys = await credentials(password);
      return update((users) => {
        const current = users[keyOf(id)];
        if (current?.state === 'approved') {
          delete current.device;
          return current;
        }
        const keepName = current?.name && !nameUsed(users, current.name) ? current.name : '';
        const entry = { id, name: keepName, state: 'approved', ...keys };
        users[keyOf(id)] = entry;
        return entry;
      });
    }
    const user = getUser((await read()).users, id);
    const proof = (await derive(password, user?.salt || dummy)).toString('hex');
    if (!user || !matches(proof, user.hash) || (user.device && !matches(deviceOf(msg), user.device)))
      fail(error);
    if (user.state !== 'approved')
      fail('Waiting for Rohit. Share this code privately with him · ' + codeOf(user.device));
    return user;
  }
  async function join(identity, input) {
    const { id } = identity;
    const checked = (users) => {
      const u = getUser(users, id);
      if (!u || u.hash !== identity.hash || u.state !== 'approved') fail('This access has ended.');
      return u;
    };
    if (identity.name) return checked((await read()).users);
    const name = normalize(input);
    return update((users) => {
      const u = checked(users);
      if (!u.name) {
        if (!namePattern.test(name) || nameUsed(users, name)) fail('Choose another name of 2–22 characters.');
        u.name = name;
      }
      return u;
    });
  }
  async function manage(msg) {
    if (!['approve', 'remove'].includes(msg.action) || !idPattern.test(msg.id) || msg.id === 'rohit')
      fail('Unknown member.');
    return update((users) => {
      const key = keyOf(msg.id),
        user = users[key];
      if (!user || !user.device || msg.ref !== user.created) fail('Request changed. Refresh the list.');
      if (msg.action === 'remove') {
        delete users[key];
        return;
      }
      if (user.state !== 'pending' || msg.code?.trim().toUpperCase() !== codeOf(user.device))
        fail('Check the eight-character code sent by your classmate.');
      if (nameUsed(users, user.name)) fail('Name already approved for another ID.');
      user.state = 'approved';
    });
  }
  async function list() {
    const { users } = await read();
    expire(users);
    return Object.values(users)
      .filter((u) => u.device)
      .map(({ id, name, state, created }) => ({ id, name, state, created }));
  }
  async function valid() {
    const { users } = await read();
    return (identity) => {
      const u = getUser(users, identity.id);
      return !!u && u.state === 'approved' && u.hash === identity.hash;
    };
  }
  async function localInvite(id, name, password, replace = false) {
    if (remote || !idPattern.test(id) || id === 'rohit' || (name && !namePattern.test(name)))
      fail('Invalid local invite');
    const keys = await credentials(password);
    await update((users) => {
      if ((users[keyOf(id)] && !replace) || (name && nameUsed(users, name))) fail('Account already exists');
      users[keyOf(id)] = { id, name, state: 'approved', ...keys };
    });
  }
  async function recover(ticket) {
    const u = getUser((await read()).users, ticket.id);
    if (!u || u.state !== 'approved' || u.salt !== ticket.ref) fail('Please sign in again.');
    return u;
  }
  return { request, login, join, manage, list, valid, localInvite, recover };
}
