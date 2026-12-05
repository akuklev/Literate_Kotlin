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
