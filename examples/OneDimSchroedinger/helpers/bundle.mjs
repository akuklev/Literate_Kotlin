import { execFileSync } from 'node:child_process';
import { penTemplate } from './build/js/solver.mjs';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { build } from 'esbuild';
import { compile } from 'svelte/compiler';

execFileSync(process.env.PYTHON || 'python3', ['pens.py'], { input: penTemplate(), stdio: ['pipe', 'inherit', 'inherit'] });

// Convert just the TeX runs. The surrounding archived HTML, links and whitespace
// pass through verbatim in every language.
const mathml = new Map();
function typeset(tex) {
  if (!mathml.has(tex)) {
    const html = execFileSync('pandoc', ['--from=latex', '--to=html5', '--mathml', '--wrap=none', '--fail-if-warnings'],
      { input: tex, encoding: 'utf8' }).trim();
    const paragraph = /^<p>(<math\b[\s\S]*<\/math>)<\/p>$/.exec(html);
    if (!paragraph) throw new Error('Expected one MathML expression from Pandoc for ' + tex);
    // Give superscripts the metrics of an upright A while painting the ring at its natural height.
    const angstrom = '<mi mathvariant="normal">Å</mi>';
    const base = '<mrow><mpadded width="0" height="0" depth="0">' + angstrom + '</mpadded>' +
      '<mphantom aria-hidden="true"><mi mathvariant="normal">A</mi></mphantom></mrow>';
    let markup = paragraph[1].replaceAll('<msup>' + angstrom, '<msup>' + base)
      .replaceAll('<mo>,</mo><mspace ', '<mo>,</mo><mspace linebreak="nobreak" ');
    if ((markup.includes('<mfrac>') && /<(?:mi|mo)\b[^>]*>[+−]</.test(markup)) ||
        (markup.includes('<msup>') && /[−×]/.test(markup)))
      markup = execFileSync(process.env.PYTHON || 'python3', ['math_axis.py'], { input: markup, encoding: 'utf8' });
    mathml.set(tex, markup);
  }
  return mathml.get(tex);
}

function templates(source) {
  return [...source.matchAll(/<template id="([\w-]+)">([\s\S]*?)<\/template>/g)]
    .map(([, id, body]) => [id, body.trim().replace(/\\\([\s\S]*?\\\)/g, typeset)]);
}

const equations = Object.fromEntries(templates(await readFile('../locales/equations.html', 'utf8'))
  .map(([id, math]) => [id, math.replace('<math ', '<math data-equation="' + id + '" ')]));
const localizedHtml = {
  name: 'typeset-localized-html',
  setup(builder) {
    builder.onLoad({ filter: /\/locales\/equations\.html$/ }, () =>
      ({ contents: JSON.stringify(equations), loader: 'json' }));
    builder.onLoad({ filter: /\/locales\/(?:states\/)?(?:en|de|ru)\.html$/ }, async ({path, suffix}) => {
      const chapters = {};
      for (const [id, body] of templates(await readFile(path, 'utf8'))) {
        if (suffix === '?potentials' && id === 'intro') continue;
        chapters[id] = body.replace(/<span data-equation="([\w-]+)"><\/span>/g, (_, key) => {
          if (!Object.hasOwn(equations, key)) throw new Error('Unknown equation ' + key + ' in ' + path);
          return equations[key];
        });
      }
      return {contents: JSON.stringify(chapters), loader: 'json'};
    });
  }
};

const licenses = [
  join(process.argv[2], 'license', 'NOTICE.txt'),
  join(process.argv[2], 'license', 'LICENSE.txt'),
  'node_modules/svelte/LICENSE.md', 'node_modules/esm-env/LICENSE', 'node_modules/clsx/license'
];
const notices = await Promise.all(licenses.map(path => readFile(path, 'utf8')));
await build({
  entryPoints: ['register.js'], outfile: 'dist/schroedinger-widget.js',
  bundle: true, minify: true, format: 'iife', conditions: ['browser', 'production'],
  footer: { js: '/* Bundled runtime notices\n' + notices.join('\n\n') + '\n*/' },
  plugins: [localizedHtml, {
    name: 'tex-labels',
    setup(builder) {
      builder.onLoad({ filter: /\.tex$/ }, async ({ path }) => {
        const labels = {};
        for (const line of (await readFile(path, 'utf8')).trim().split('\n')) {
          const entry = /^(\w+) = (.+)$/.exec(line);
          if (!entry || Object.hasOwn(labels, entry[1])) throw new Error('Invalid TeX label in ' + path + ': ' + line);
          labels[entry[1]] = typeset(entry[2]);
        }
        return { contents: JSON.stringify(labels), loader: 'json' };
      });
    }
  }, {
    name: 'svelte',
    setup(builder) {
      builder.onLoad({ filter: /\.svelte$/ }, async ({ path }) => {
        const { js, warnings } = compile(await readFile(path, 'utf8'), { filename: path, css: 'injected' });
        for (const warning of warnings) console.warn(warning.message);
        return { contents: js.code, resolveDir: dirname(path) };
      });
    }
  }]
});

await build({
  entryPoints: [{ in: '../controls.js', out: 'schroedinger-page' }, { in: '../page.css', out: 'schroedinger-page' }],
  outdir: 'dist', bundle: true, minify: true, format: 'iife',
  // A data URL also loads when a local page has an opaque file origin.
  loader: { '.woff2': 'dataurl' },
  footer: { css: '/* STIX Two Math font license\n' + await readFile('fonts/OFL.txt', 'utf8') + '\n*/' },
  plugins: [localizedHtml]
});
