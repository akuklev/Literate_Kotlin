import { execFileSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';
import { compile } from 'svelte/compiler';
import { createWidget } from './build/js/hilbert.mjs';

const orders = [];
const order = createWidget().attribute('order');
for (let n = order.minimum; n <= order.maximum; n++) orders.push(String(n));
execFileSync(process.env.PYTHON || 'python3', ['stages.py', ...orders], { stdio: 'inherit' });

const kotlinLicense = join(process.argv[2], 'license');
const notices = await Promise.all([
  join(kotlinLicense, 'NOTICE.txt'), join(kotlinLicense, 'LICENSE.txt'),
  'node_modules/svelte/LICENSE.md', 'node_modules/esm-env/LICENSE', 'node_modules/clsx/license'
].map(file => readFile(file, 'utf8')));

await build({
  entryPoints: ['register.js'],
  outfile: 'dist/hilbert-curve.js',
  format: 'esm',
  platform: 'browser',
  conditions: ['browser', 'production'],
  bundle: true,
  minify: true,
  footer: { js: '/* Bundled runtime notices\n' + notices.join('\n\n') + '\n*/' },
  plugins: [{
    name: 'svelte-custom-element',
    setup(builder) {
      builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
        const source = await readFile(path, 'utf8');
        const { js, warnings } = compile(source, {
          filename: path, customElement: path.endsWith('/HilbertCurve.svelte'), css: 'injected'
        });
        for (const warning of warnings) console.warn(warning.message);
        return { contents: js.code, resolveDir: dirname(path) };
      });
    }
  }]
});

// Inline the bundled ES module so that opening the preview as a local file
// does not require the browser to fetch a module from another file: URL.
const module = await readFile('dist/hilbert-curve.js', 'utf8');
await writeFile('build/hilbertCurve.html', [
  '<!doctype html>', '<html lang="en"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width, initial-scale=1">',
  '<title>An interactive Hilbert curve widget</title></head><body>',
  '<hilbert-widget></hilbert-widget>',
  '<script type="module">' + module.replace(/<\/script/gi, '<\\/script') + '</script>',
  '</body></html>', ''
].join('\n'));
