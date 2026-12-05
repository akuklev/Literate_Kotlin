import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

function measure(solver, repetitions) {
  function median(values) {
    const ordered = [...values].sort((a,b) => a-b);
    const middle = Math.floor(ordered.length / 2);
    return ordered.length % 2 ? ordered[middle] : (ordered[middle - 1] + ordered[middle]) / 2;
  }
  const clock = () => globalThis.performance.now();
  const results = [];
  for (const [potential, energy] of Object.entries({
    freehand:8, well:18, wall:18, coulomb:2, yukawa:2, morse:2, mie:2, oscillator:8
  })) {
    for (const state of potential === 'oscillator' ? ['coherent'] : ['packet','coherent']) {
      const bound = [], spectra = [], frames = [], spatial = [];
      for (let i = 0; i <= repetitions; ++i) {
        const start = clock();
        const model = new solver.SharedPotential();
        model.select(potential);
        const modelTime = clock() - start;
        const port = new solver.QuantumPort(model);
        const prepare = clock();
        port.configure(state, energy, 0, false);
        if (port.status) throw Error(potential + ': ' + port.status);
        port.presetSpectrum();
        const spectrumTime = clock() - prepare;
        port.scene('heatmap', 0);
        const wignerStart = clock();
        for (let frame = 1; frame <= 4; ++frame) port.scene('heatmap', frame * .03);
        const wignerTime = (clock() - wignerStart) / 4;
        const spatialStart = clock();
        for (let frame = 5; frame <= 8; ++frame) port.scene('phaseDensity', frame * .03);
        if (i > 0) {
          spatial.push((clock() - spatialStart) / 4);
          bound.push(modelTime); spectra.push(spectrumTime); frames.push(wignerTime);
        }
      }
      const ms = samples => +median(samples).toFixed(2);
      results.push({potential, state, 'model ms':ms(bound), 'spectrum ms':ms(spectra),
        'Wigner frame ms':ms(frames), 'spatial frame ms':ms(spatial)});
    }
  }
  return results;
}

const args = process.argv.slice(2);
const solverPath = args.find(arg => !arg.startsWith('--'));
const solver = solverPath ? resolve(solverPath) : fileURLToPath(new URL('./build/js/solver.mjs', import.meta.url));
const repetitions = Number(process.env.BENCH_REPEATS ?? 5);
if (!Number.isInteger(repetitions) || repetitions < 1) throw Error('BENCH_REPEATS must be a positive integer');
const fallback = args.includes('--kotlin');
let results;
if (args.includes('--browser')) {
  const { build } = await import('esbuild');
  const { chromium } = await import('playwright-core');
  const bundle = await build({entryPoints:[solver], bundle:true, format:'iife', globalName:'benchSolver', write:false});
  const browser = await chromium.launch({executablePath:process.env.CHROME_BIN || undefined});
  try {
    const page = await browser.newPage();
    await page.context().setOffline(true);
    if (fallback) await page.evaluate(() => { globalThis.WebAssembly = undefined; });
    await page.addScriptTag({content:bundle.outputFiles[0].text});
    await page.addScriptTag({content:'globalThis.measureSpectra = ' + measure.toString()});
    results = await page.evaluate(n => globalThis.measureSpectra(globalThis.benchSolver, n), repetitions);
    console.log('Chromium ' + browser.version());
  } finally { await browser.close(); }
} else {
  if (fallback) globalThis.WebAssembly = undefined;
  results = measure(await import(pathToFileURL(solver)), repetitions);
  console.log('Node ' + process.version + ' ' + process.arch);
}
console.log('Medians of ' + repetitions + ' fresh models per case, after one warm-up. Times exclude rendering.');
console.table(results);
