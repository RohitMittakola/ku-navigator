// Isolate the function deployment from account files, checks, source photos and the rest of the desktop.
import { mkdirSync, copyFileSync, writeFileSync, readFileSync } from 'node:fs';
const target = 'checks/host';
const {
  dependencies: { ws, '@vercel/blob': blob },
} = JSON.parse(readFileSync('package.json', 'utf8'));
mkdirSync(target + '/api', { recursive: true });
mkdirSync(target + '/public', { recursive: true });
for (const name of ['server.mjs', 'membership.mjs', 'reunion.mjs', 'places.js'])
  copyFileSync(name, target + '/' + name);
writeFileSync(target + '/api/live.js', "export {default} from '../server.mjs';\n");
writeFileSync(
  target + '/public/index.html',
  '<!doctype html><meta http-equiv="refresh" content="0;url=https://rohitmittakola.github.io/ku-navigator/campus-3d/#friends"><title>KU Navigator</title>',
);
writeFileSync(
  target + '/package.json',
  JSON.stringify({
    private: true,
    type: 'module',
    engines: { node: '24.x' },
    dependencies: { ws, '@vercel/blob': blob },
  }),
);
writeFileSync(
  target + '/vercel.json',
  JSON.stringify({ regions: ['iad1'], functions: { 'api/live.js': { maxDuration: 300 } } }),
);
writeFileSync(target + '/.vercelignore', '.env*\n*.log\nnode_modules\n.local\n');
