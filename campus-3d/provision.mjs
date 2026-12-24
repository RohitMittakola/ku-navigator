// Run only on the owner's computer. Deploy the salted verifier, never the password.
import { credentials, secret } from './membership.mjs';
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
const home = process.argv[2];
if (!home || process.env.VERCEL)
  throw Error('Provide a private destination directory on the owner computer.');
const folder = join(import.meta.dirname, '.local');
mkdirSync(folder, { recursive: true, mode: 0o700 });
mkdirSync(home, { recursive: true });
const file = join(folder, 'owner.json');
if (existsSync(file)) throw Error('Owner already configured.');
const password = secret();
writeFileSync(
  join(home, 'KU-owner.txt'),
  [
    'KU Navigator | Owner access',
    '',
    'Open https://rohitmittakola.github.io/ku-navigator/campus-3d/#friends',
    'ID       rohit',
    'Password ' + password,
    '',
    'Open Admin after signing in. Enter the request code sent privately by a batchmate to approve that browser.',
    'Use Revoke to disconnect and remove a member. Never share your owner password.',
  ].join('\n'),
  { mode: 0o600, flag: 'wx' },
);
writeFileSync(file, JSON.stringify(await credentials(password)), { mode: 0o600, flag: 'wx' });
