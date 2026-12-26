import { build } from 'esbuild';
import { readFileSync as read, writeFileSync } from 'node:fs';

const app = await build({
  entryPoints: ['main.js'],
  supported: { 'template-literal': false },
  bundle: true,
  minify: true,
  write: false,
  target: 'es2020',
  banner: {
    js:
      '/*\n' +
      read('node_modules/three/LICENSE', 'utf8') +
      '\n' +
      read('node_modules/@tweenjs/tween.js/LICENSE', 'utf8') +
      '*/',
  },
});
const html = read('shell.html', 'utf8')
  .replace(
    '/* style */',
    () =>
      read('style.css', 'utf8') +
      read('views.css', 'utf8') +
      read('gps.css', 'utf8') +
      read('social.css', 'utf8') +
      read('batch-book.css', 'utf8') +
      read('controls.css', 'utf8') +
      read('accounts.css', 'utf8'),
  )
  .replace('<!-- social -->', () => read('social.html', 'utf8'))
  .replace('/* app */', () => app.outputFiles[0].text.replaceAll('</script', '<\\/script'))
  .replace(
    /PHOTO\((\w+)\)/g,
    (_, id) => 'data:image/jpeg;base64,' + read('../image/' + id + '.jpg').toString('base64'),
  );
writeFileSync('index.html', html);
