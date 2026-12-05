// Both arms have the same OKLab lightness at equal distance from zero.
// The light map follows ColorBrewer's light-centered diverging convention.
// The dark map follows the dark-centered convention of Crameri's Berlin.
const maps = {
  light: {
    negative: [[0,0,151],[.24,.095,147],[.48,.112,212],[.72,.15,264],[1,.17,302]],
    positive: [[0,0,101],[.24,.14,99],[.48,.155,67],[.72,.17,39],[1,.15,25]],
  },
  dark: {
    negative: [[0,0,296],[.24,.085,292],[.48,.135,263],[.72,.11,215],[1,.105,162]],
    positive: [[0,0,24],[.24,.085,26],[.48,.145,36],[.72,.155,63],[1,.135,97]],
  },
};

function linearRgb(L, chroma, hue) {
  const angle = hue * Math.PI / 180;
  const a = chroma * Math.cos(angle), b = chroma * Math.sin(angle);
  const l = (L + .3963377774*a + .2158037573*b)**3;
  const m = (L - .1055613458*a - .0638541728*b)**3;
  const s = (L - .0894841775*a - 1.291485548*b)**3;
  return [4.0767416621*l - 3.3077115913*m + .2309699292*s,
    -1.2684380046*l + 2.6097574011*m - .3413193965*s,
    -.0041960863*l - .7034186147*m + 1.707614701*s];
}

function color(value, light) {
  if (value === 0) return light ? [255,255,255] : [0,0,0];
  const t = Math.abs(value), map = light ? maps.light : maps.dark;
  const stops = value < 0 ? map.negative : map.positive;
  const j = stops.findIndex(([stop]) => stop >= t);
  const [t0,c0,h0] = stops[j-1], [t1,c1,h1] = stops[j];
  const f = (t-t0)/(t1-t0), hue = h0+(h1-h0)*f;
  const L = light ? 1-.59*t : .91*t;
  let low = 0, high = c0 + (c1-c0)*f, rgb = linearRgb(L,high,hue);
  // Reduce chroma at fixed hue and lightness to remain in display sRGB.
  if (rgb.some(x => x < 0 || x > 1)) {
    for (let i=0; i<15; ++i) {
      const trial = (low+high)/2;
      if (linearRgb(L,trial,hue).every(x=>x>=0 && x<=1)) low=trial;
      else high=trial;
    }
    rgb = linearRgb(L,low,hue);
  }
  return rgb.map(x => Math.round(255*(x<=.0031308 ? 12.92*x : 1.055*x**(1/2.4)-.055)));
}

function makePalette(light) {
  const samples = 257;
  const rgba = new Uint8Array(4*samples), stops = [];
  for (let i=0; i<samples; ++i) {
    const rgb = color(2*i/(samples-1)-1,light);
    rgba.set([...rgb,255],4*i);
    stops.push('rgb('+rgb.join(' ')+')');
  }
  return {samples, rgba, gradient:'linear-gradient(to right in srgb, '+stops.join(',')+')'};
}

const lightPalette = makePalette(true), darkPalette = makePalette(false);
export const wignerPalette = light => light ? lightPalette : darkPalette;
