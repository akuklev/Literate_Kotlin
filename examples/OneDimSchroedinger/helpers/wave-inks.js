import { wavePenInk } from './build/js/solver.mjs';

const paper = Object.fromEntries(['selected','incident','reflected'].map(role=>[role,wavePenInk(role)]));
const dark = {selected:'#6ba1ff', incident:'#6ba1ff', reflected:'#ff8fc2'};
const property = {selected:'--schroedinger-wave', incident:'--schroedinger-incident', reflected:'--schroedinger-reflected'};

export function waveInkCss(role, onLight) {
  const fallback = onLight === undefined ? `light-dark(${paper[role]}, ${dark[role]})` : (onLight ? paper : dark)[role];
  return `var(${property[role]}, ${fallback})`;
}

// WebGL needs sRGB components. An embed can supply the same CSS pens as the SVG plot.
export function canvasWaveInks(canvas) {
  let sample;
  const cache = new Map();
  return onLight => {
    const defaults = onLight ? paper : dark, style = getComputedStyle(canvas);
    function ink(role) {
      const value = style.getPropertyValue(property[role]).trim() || defaults[role];
      if (cache.has(value)) return cache.get(value);
      if (!sample) {
        const probe = canvas.ownerDocument.createElement('canvas');
        probe.width = probe.height = 1;
        sample = probe.getContext('2d', {willReadFrequently:true});
      }
      sample.fillStyle = value;
      sample.clearRect(0,0,1,1);
      sample.fillRect(0,0,1,1);
      const rgb = Array.from(sample.getImageData(0,0,1,1).data.slice(0,3));
      cache.set(value,rgb);
      return rgb;
    }
    return {selected:ink('selected'), incident:ink('incident'), reflected:ink('reflected')};
  };
}
