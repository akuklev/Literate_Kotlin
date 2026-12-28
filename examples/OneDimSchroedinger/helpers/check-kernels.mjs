import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

// Use a separate module instance so a host without Wasm exercises the same
// public model and implicit initialization as the browser.
async function samples() {
  const { SharedPotential, QuantumPort, OrbitalPort } = await import('./build/js/solver.mjs');
  const model = new SharedPotential();
  model.select('coulomb');
  const port = new QuantumPort(model);
  port.configure('packet', 2, 0, true);
  const spectrum = port.presetSpectrum();
  const angular = new OrbitalPort(model,3);
  const beam = angular.scatter('packet',4,2.7,4);
  while (beam.prepared<beam.bands) beam.prepareBand();
  function sampleCloud(field) {
    const data=field.samples(.7), values=[];
    for (let i=0;i<data.length;i+=571) values.push(data[i]);
    return values;
  }
  const offset=sampleCloud(beam);
  const mirror=sampleCloud(angular.scatter('packet',4,2.7,-4));
  assert.notDeepEqual(offset,mirror);
  assert.deepEqual(sampleCloud(beam),offset);
  const heat = port.scene('heatmap', .03);
  // The Fourier transform and the beam projector share Wasm scratch space.
  assert.deepEqual(sampleCloud(beam),offset);
  return {
    offset,
    numbers:[...model.numbers],
    boundRe:Array.from(spectrum.probabilities, (p,i) => Math.sqrt(p)*Math.cos(spectrum.levelPhases[i])),
    boundIm:Array.from(spectrum.probabilities, (p,i) => Math.sqrt(p)*Math.sin(spectrum.levelPhases[i])),
    continuum:[...spectrum.bands[0].density], wigner:[...heat.z]
  };
}

function close(a, b, tol = 1e-12) {
  assert.ok(Number.isFinite(a) && Math.abs(a-b) <= tol*Math.max(1,Math.abs(b)), a+' differs from '+b);
}

if (process.argv.includes('--without-wasm')) {
  globalThis.WebAssembly = undefined;
  process.stdout.write(JSON.stringify(await samples()));
} else {
  const { transform, coulombOverlaps } = await import('./numerical-kernels.mjs');
  // Grow and reuse a Fourier plan in both directions, including after another
  // kernel has used the scratch space. Use a complex impulse with a known DFT.
  for (const n of [8, 1024, 16, 4096, 32]) {
    const re = new Float64Array(n), im = new Float64Array(n);
    re[3] = 2; im[3] = -1;
    assert.equal(transform(re, im), true);
    for (let k = 0; k < n; ++k) {
      const t = -6*Math.PI*k/n;
      close(re[k],2*Math.cos(t)+Math.sin(t));
      close(im[k],2*Math.sin(t)-Math.cos(t));
    }
    const x = Float64Array.of(0, .5, 1, 1500);
    const outRe = new Float64Array(3), outIm = new Float64Array(3);
    const real = Float64Array.of(0, 3, 5, 1), imag = Float64Array.of(0, 1, -2, 1);
    assert.ok(coulombOverlaps(1, .5, x, real, imag, outRe, outIm));
    for (let level = 1; level <= 3; ++level) {
      const radial = pos => {
        const t = 2*pos/level;
        const polynomial = [1,2-t,3-3*t+t*t/2][level-1];
        return t*Math.exp(-t/2)*polynomial/(level*Math.sqrt(level));
      };
      for (const [result,input] of [[outRe,real],[outIm,imag]])
        close(result[level-1], x.reduce((sum,pos,j) => sum + .5*radial(pos)*input[j],0));
    }
  }
  const fallback = JSON.parse(execFileSync(process.execPath,[fileURLToPath(import.meta.url),'--without-wasm'],
    {encoding:'utf8',maxBuffer:8*1024*1024}));
  const native = await samples();
  for (const key of Object.keys(fallback)) {
    assert.equal(native[key].length, fallback[key].length);
    native[key].forEach((value,i) => close(value,fallback[key][i],key==='offset' ? 1e-6 : 1e-12));
  }
  console.log('Verified Fourier convention, shared Wasm memory, Coulomb and Wigner spectra, and off-centre beams against the scalar fallback.');
}
