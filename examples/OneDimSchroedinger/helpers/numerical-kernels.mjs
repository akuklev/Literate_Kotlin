import bytes from './build/js/kernel-bytes.mjs';

// The same bundled module runs from file:// and in the numerical tests.
let kernel;
try {
  if (typeof WebAssembly !== 'undefined') {
    const binary = Uint8Array.from(atob(bytes), c => c.charCodeAt(0));
    kernel = new WebAssembly.Instance(new WebAssembly.Module(binary), {math:Math}).exports;
  }
} catch (error) {
  // The host may disable Wasm compilation or lack SIMD. Use the literate solver.
  if (!(error instanceof WebAssembly.CompileError) && !(error instanceof WebAssembly.LinkError)) throw error;
}

const word = Float64Array.BYTES_PER_ELEMENT;
const base = kernel ? Math.ceil(kernel.__heap_base.value / word) * word : 0;
let planned = 0, reverse, twiddleRe, twiddleIm, scratch = base;
// The kernels share scratch space. A revision only names the data currently
// in that space and must never keep a collapsed widget's wave arrays alive.
let revision = 0;
const cached = new WeakMap();

function reserve(end) {
  if (end > 2**32) return null;
  const missing = end - kernel.memory.buffer.byteLength;
  if (missing > 0) {
    try { kernel.memory.grow(Math.ceil(missing / 65536)); }
    catch (error) {
      if (error instanceof RangeError) return null;
      throw error;
    }
  }
  return new Float64Array(kernel.memory.buffer);
}

export function transform(real, imaginary) {
  const n = real.length;
  if (!kernel || n < 2) return false;
  ++revision;
  if (n > planned) {
    if (!reserve(base + n*(Int32Array.BYTES_PER_ELEMENT + 4*word))) return false;
    reverse = base;
    twiddleRe = reverse + n * Int32Array.BYTES_PER_ELEMENT;
    twiddleIm = twiddleRe + n * word;
    scratch = twiddleIm + n * word;
    kernel.fft_plan(n, reverse, twiddleRe, twiddleIm);
    planned = n;
  }
  const re = scratch, im = re + n * word;
  const data = reserve(im + n * word);
  if (!data) return false;
  data.set(real, re / word);
  data.set(imaginary, im / word);
  kernel.fft_run(n, Math.clz32(n) - Math.clz32(planned), reverse, twiddleRe, twiddleIm, re, im);
  real.set(data.subarray(re / word, im / word));
  imaginary.set(data.subarray(im / word, im / word + n));
  return true;
}

export function coulombOverlaps(radius, dx, x, real, imaginary, outReal, outImaginary) {
  if (!kernel) return false;
  ++revision;
  const n = x.length, levels = outReal.length;
  const pos = scratch / word, re = pos + n, im = re + n;
  const resultRe = im + n, resultIm = resultRe + levels;
  const data = reserve((resultIm + levels)*word);
  if (!data) return false;
  data.set(x, pos);
  data.set(real, re);
  data.set(imaginary, im);
  kernel.coulomb_overlaps(levels, n, radius, dx, pos*word, re*word, im*word, resultRe*word, resultIm*word);
  outReal.set(data.subarray(resultRe, resultIm));
  outImaginary.set(data.subarray(resultIm, resultIm + levels));
  return true;
}

export function projectBeam(width, count, radial, factors, rows, phases, field) {
  if (!kernel) return false;
  const bands = factors.length, modes = rows.length, height = rows[0].length / count;
  const size = width * count;
  const waves = scratch / word, weights = waves + 3*bands*size;
  const basis = weights + bands*2*modes*count, phase = basis + modes*height*count;
  const sums = phase + phases.length, tmp = sums + 4*width, result = tmp + 2*size;
  const data = reserve(result*word + field.byteLength);
  if (!data) return false;
  if (cached.get(radial) !== revision) {
    ++revision;
    for (let i=0; i<radial.length; ++i) data.set(radial[i], waves + i*size);
    cached.set(radial, revision);
  }
  if (cached.get(factors) !== revision) {
    ++revision;
    for (let i=0; i<bands; ++i) data.set(factors[i], weights + i*2*modes*count);
    for (let i=0; i<modes; ++i) data.set(rows[i], basis + i*height*count);
    cached.set(radial, revision);
    cached.set(factors, revision);
  }
  data.set(phases, phase);
  kernel.project_beam(width, count, height, modes, bands, waves*word, weights*word,
                      basis*word, phase*word, sums*word, tmp*word, result*word);
  field.set(new Float32Array(data.buffer, result*word, field.length));
  return true;
}
