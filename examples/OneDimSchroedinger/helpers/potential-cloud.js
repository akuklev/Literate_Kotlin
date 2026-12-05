// The full transverse axis spans two scene units. Its diameter represents this many eV.
export const diameterScale = curve => curve.diameterScale || Math.max(Math.abs(curve.minimum), Math.abs(curve.maximum)) || 1;

// Physical endpoints are ordered from left to right. Older scenes carry only box or half-line walls.
export const potentialBoundaries = curve => curve.boundaries ?? Array.from(curve.hardWalls ?? [], x => ({x, sign:1}));

const lightInks = { positive:[.60,.30,.05], negative:[.02,.43,.45] };
const darkInks = { positive:[1,.74,.44], negative:[.25,.85,.77] };
export const potentialInks = light => light ? lightInks : darkInks;

export function sampleCloud(curve, xmin, xmax, count, homeMin = xmin, homeMax = xmax) {
  const scale = diameterScale(curve);
  const [lower, upper] = potentialBoundaries(curve);
  const lo = Math.min(xmax, Math.max(xmin, lower?.x ?? xmin));
  const hi = Math.max(xmin, Math.min(xmax, upper?.x ?? xmax));
  const bytes = new Uint8Array(4 * count);
  let largest = 0, index = 0;
  for (let i = 0; i < count && lo < hi && curve.x.length; i++) {
    const x = lo + (hi - lo) * (i + .5) / count;
    while (index + 1 < curve.x.length && curve.x[index + 1] <= x) index++;
    let energy = curve.energy[index];
    if (x > curve.x[index] && index + 1 < curve.x.length) {
      const t = (x - curve.x[index]) / (curve.x[index + 1] - curve.x[index]);
      energy += t * (curve.energy[index + 1] - energy);
    }
    const radius = Math.abs(energy) / scale;
    largest = Math.max(largest, radius);
    // Red and green encode R/(1+R) at 16-bit precision. Blue records a negative potential.
    const compact = Number.isFinite(radius) ? radius / (1 + radius) : 1;
    const code = Math.round(65535 * compact);
    bytes[4*i] = code >>> 8;
    bytes[4*i+1] = code & 255;
    bytes[4*i+2] = energy < 0 ? 255 : 0;
    bytes[4*i+3] = 255;
  }
  const position = x => 2 * (x - homeMin) / (homeMax-homeMin) - 1;
  return { bytes, xmin: position(lo), xmax: position(hi),
    radius: Math.min(largest * 1.001, 1e6) };
}

const vertex = `
attribute vec2 corner;
uniform mat4 inverseCamera;
varying vec2 uv;
varying vec3 nearPoint;
void main() {
  uv = .5 * (corner + 1.0);
  nearPoint = (inverseCamera * vec4(corner, -1.0, 1.0)).xyz;
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const fragment = `
precision highp float;
varying vec2 uv;
varying vec3 nearPoint;
uniform bool cached;
uniform highp sampler2D image;
uniform vec3 ray;
uniform vec2 domain;
uniform float extent;
uniform vec3 paper, positive, negative;

// Intersect the viewing ray with one pair of parallel planes, including edge-on views.
void slab(float origin, float direction, float lo, float hi, inout float first, inout float last) {
  if (abs(direction) < .000001) {
    if (origin < lo || origin > hi) last = -1.0;
  } else {
    vec2 ends = (vec2(lo, hi) - origin) / direction;
    first = max(first, min(ends.x, ends.y));
    last = min(last, max(ends.x, ends.y));
  }
}
vec2 integrateField() {
  if (extent == 0.0 || domain.y <= domain.x) return vec2(0.0);
  float first = 0.0, last = 1.0;
  slab(nearPoint.x, ray.x, domain.x, domain.y, first, last);
  slab(nearPoint.y, ray.y, -extent, extent, first, last);
  slab(nearPoint.z, ray.z, -extent, extent, first, last);
  if (last <= first) return vec2(0.0);

  // Concentrate samples near the axis so thin clouds survive zoom and rotation.
  float transverse = dot(ray.yz, ray.yz);
  float middle = transverse < .000001 ? .5 * (first + last)
      : clamp(-dot(nearPoint.yz, ray.yz) / transverse, first, last);
  float a = -sqrt(max(0.0, middle - first)), b = sqrt(max(0.0, last - middle));
  const int samples = 96;
  float stepSize = (b - a) / float(samples);
  float rayLength = length(ray);
  vec2 amount = vec2(0.0);
  for (int i = 0; i < samples; i++) {
    float s = a + float(i) * stepSize, next = s + stepSize;
    float t0 = s * abs(s), t1 = next * abs(next);
    vec3 p = nearPoint + (middle + .5 * (t0 + t1)) * ray;
    vec3 encoded = texture2D(image, vec2((p.x - domain.x) / (domain.y - domain.x), .5)).rgb;
    float compact = dot(encoded.rg, vec2(256.0, 1.0)) / 257.0;
    if (compact == 0.0) continue;
    // The path across a wide section is proportionately longer.
    float inverseRadius = max(0.0, 1.0 - compact) / compact;
    float radial = length(p.yz) * inverseRadius;
    float density = 1.0 - smoothstep(0.0, 1.0, radial);
    float weight = density * (t1 - t0) * rayLength * min(inverseRadius, 5.0);
    amount += vec2(1.0 - encoded.b, encoded.b) * weight;
  }
  return amount;
}
void main() {
  if (cached) { gl_FragColor = texture2D(image, uv); return; }
  vec2 amount = integrateField();
  float total = amount.x + amount.y;
  if (total == 0.0) { gl_FragColor = vec4(paper, 1.0); return; }
  vec3 pigment = mix(positive, negative, amount.y / total);
  float opacity = .30 * (1.0 - exp(-2.0 * total));
  gl_FragColor = vec4(mix(paper, pigment, opacity), 1.0);
}`;

// Integrate the static field once for each camera, theme or potential change.
// Animation then composites the cached image and draws the opaque wave above it.
export function createPotentialCloud(gl, makeProgram) {
  const program = makeProgram(gl, vertex, fragment);
  const corner = gl.getAttribLocation(program, 'corner');
  const uniforms = Object.fromEntries(
    ['inverseCamera','cached','image','ray','domain','extent','paper','positive','negative']
      .map(name => [name, gl.getUniformLocation(program, name)]));
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);

  function texture(filter) {
    const value = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, value);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return value;
  }
  const profile = texture(gl.NEAREST), image = texture(gl.LINEAR);
  const framebuffer = gl.createFramebuffer();
  const samples = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE));
  let lastCurve, lastXmin, lastXmax, lastHomeMin, lastHomeMax, field, lastCamera, lastTheme, imageWidth, imageHeight;
  function draw(curve, xmin, xmax, high, paper, camera, width, height, homeMin=xmin, homeMax=xmax) {
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(uniforms.image, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    if (lastCurve !== curve || lastXmin !== xmin || lastXmax !== xmax || lastHomeMin !== homeMin || lastHomeMax !== homeMax) {
      field = sampleCloud(curve, xmin, xmax, samples,homeMin,homeMax);
      gl.bindTexture(gl.TEXTURE_2D, profile);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, samples, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, field.bytes);
      lastCurve = curve; lastXmin = xmin; lastXmax = xmax; lastCamera = null;
      lastHomeMin = homeMin; lastHomeMax = homeMax;
    }
    // A soft field needs at most one sample per CSS pixel, even on a Retina display.
    const factor = Math.min(1, 1 / (window.devicePixelRatio || 1), 768 / Math.max(width,height));
    const w = Math.max(1, Math.round(width * factor)), h = Math.max(1, Math.round(height * factor));
    if (w !== imageWidth || h !== imageHeight) {
      gl.bindTexture(gl.TEXTURE_2D, image);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      imageWidth = w; imageHeight = h; lastCamera = null;
    }
    if (!lastCamera || lastTheme !== high || !camera.every((v,i) => v === lastCamera[i])) {
      const inverse = new DOMMatrix(camera).inverse().toFloat32Array();
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, image, 0);
      gl.viewport(0, 0, w, h);
      gl.bindTexture(gl.TEXTURE_2D, profile);
      gl.uniform1i(uniforms.cached, 0);
      gl.uniformMatrix4fv(uniforms.inverseCamera, false, inverse);
      gl.uniform3f(uniforms.ray, 2*inverse[8], 2*inverse[9], 2*inverse[10]);
      gl.uniform2f(uniforms.domain, field.xmin, field.xmax);
      gl.uniform1f(uniforms.extent, field.radius);
      gl.uniform3fv(uniforms.paper, paper);
      const {positive, negative} = potentialInks(high);
      gl.uniform3fv(uniforms.positive, positive);
      gl.uniform3fv(uniforms.negative, negative);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      lastCamera = camera.slice(); lastTheme = high;
    }
    gl.viewport(0, 0, width, height);
    gl.bindTexture(gl.TEXTURE_2D, image);
    gl.uniform1i(uniforms.cached, 1);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disableVertexAttribArray(corner);
  }
  return { draw, destroy() {
    gl.deleteBuffer(quad); gl.deleteTexture(profile); gl.deleteTexture(image);
    gl.deleteFramebuffer(framebuffer); gl.deleteProgram(program);
  } };
}
