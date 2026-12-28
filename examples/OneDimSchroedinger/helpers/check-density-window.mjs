import assert from 'node:assert/strict';
import { showQuantumView, scrollPlot, checkPageGestures } from './check-fixtures.mjs';
import { PhaseViewport, QuantumPort, SharedPotential, densityTicks } from './build/js/solver.mjs';
import { pixels } from './check-wigner-display.mjs';

const density = (frame, i) => frame.y[i] ** 2 + frame.z[i] ** 2;
const step = frame => frame.x[1] - frame.x[0];
function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
    actual + ' differs from ' + expected + ' by more than ' + tolerance);
}

export function checkDensityWindow() {
  const model = new SharedPotential(), port = new QuantumPort(model), camera = new PhaseViewport();
  const frame = (time = 0) => port.densityWindow(camera, time);
  const pan = distance => camera.navigate(.5, .5, -distance, 0, 1);
  model.select('well');
  port.configure('selected', 18, 0, false);
  const home = frame();
  assert.equal(camera.ymin, home.potentialCurve.minimum);
  assert.equal(camera.ymax, home.potentialCurve.maximum);
  for (const [lo, hi] of [[0, 1], [-3.5, 4.5], [.123, .873], [-1, .6], [.71, 2], [1, 2], [-1, 0], [1.01, 2], [-2, -.01]]) {
    const ticks = densityTicks(lo, hi, 280, 'de');
    const values = ticks.map(t => t.value);
    assert.ok(values.every(v => lo <= v && v <= hi && 0 <= v && v <= 1));
    assert.deepEqual(values, [...new Set(values)].sort((a,b) => a-b));
    for (const end of [0, 1]) {
      assert.equal(ticks.some(t => t.value === end && t.label === String(end)), lo <= end && end <= hi);
    }
  }
  pan(.2);
  const first = frame();
  pan(.2);
  const second = frame();
  const indices = new Map(Array.from(first.x, (x, i) => [x, i]));
  let overlap = 0;
  second.x.forEach((x, i) => {
    if (!indices.has(x)) return;
    const j = indices.get(x);
    assert.equal(first.y[j], second.y[i]);
    assert.equal(first.z[j], second.z[i]);
    overlap++;
  });
  assert.ok(overlap > .7 * first.x.length);
  camera.navigate(.5, .5, 0, .1, 1);
  assert.equal(frame(), second);
  pan(1);
  const lead = frame(), rho = density(home, home.x.length - 1);
  assert.ok(lead.x[0] > home.x.at(-1));
  const k = Math.sqrt(port.energy * model.mass / 3.80998212);
  const t = Math.PI / (2 * port.energy), later = frame(t);
  for (let i = 0; i + 1 < lead.x.length; i += 13) {
    near(density(lead, i), rho);
    const angle = k * (lead.x[i+1] - lead.x[i]);
    near(lead.y[i+1], lead.y[i]*Math.cos(angle) - lead.z[i]*Math.sin(angle));
    near(lead.z[i+1], lead.y[i]*Math.sin(angle) + lead.z[i]*Math.cos(angle));
    near(later.y[i], lead.z[i]); near(later.z[i], -lead.y[i]);
  }
  assert.equal(later.positionLimit, home.positionLimit);
  assert.equal(later.potentialCurve.minimum, home.potentialCurve.minimum);
  assert.equal(later.potentialCurve.maximum, home.potentialCurve.maximum);
  port.configure('selected', 20, 0, false);
  const changed = frame();
  near(changed.x[0], lead.x[0]);
  assert.notEqual(changed.y[20], lead.y[20]);
  port.configure('selected', 18, 0, false);
  near(frame().y[20], lead.y[20]);
  camera.resetWindow();
  camera.navigate(.5, .5, 0, 0, 4);
  const wide = frame();
  assert.ok(wide.x[0] < home.x[0] && wide.x.at(-1) > home.x.at(-1));
  near(step(wide), step(home));
  camera.resetWindow();
  assert.equal(frame(), port.scene('phaseDensity', 0));

  for (const kind of ['coherent', 'custom']) {
    if (kind === 'custom') assert.ok(port.addChannel(1, 0));
    port.configure(kind, model.levels[0], 0, false);
    camera.resetWindow(); frame(); pan(1.1);
    const tail = frame(.14), i = 20;
    const decay = Math.sqrt((-model.levels[0])*model.mass/3.80998212);
    near(density(tail, i+1) / density(tail, i), Math.exp(-2*decay*step(tail)));
  }

  model.select('box');
  port.configure('selected', 0, 6, false);
  const box = frame();
  camera.navigate(.37, .5, 0, 0, .05);
  const fine = frame();
  assert.ok(step(fine) < step(box)/8);
  for (let i = 5; i < fine.x.length; i += 13) {
    near(fine.y[i], Math.sqrt(2/model.width)*Math.sin(6*Math.PI*fine.x[i]/model.width));
  }
  camera.resetWindow(); pan(-1.3);
  const forbidden = frame();
  assert.ok(forbidden.x.at(-1) < 0 && forbidden.y.every(v => v === 0) && forbidden.z.every(v => v === 0));

  model.select('oscillator');
  port.configure('coherent', 8, 2, false);
  const gaussian = frame();
  pan(.35);
  const stiffness = .06241509*model.spring, a = 3.80998212/model.mass;
  const length = (2*a/stiffness)**.25, omega = 2*a/length**2;
  const displacement = Math.sqrt(2*(port.energy - omega/2)/stiffness);
  for (const time of [0, port.duration/8]) {
    const patch = frame(time), i = patch.x.findIndex(x => x > gaussian.x.at(-1)) + 6;
    assert.ok(patch.x[i] > gaussian.x.at(-1));
    const centre = displacement*Math.cos(omega*time);
    const expected = Math.exp(-(((patch.x[i]-centre)/length)**2))/(Math.sqrt(Math.PI)*length);
    near(density(patch, i)/expected, 1);
    const phase = -displacement*Math.sin(omega*time)/length**2*(patch.x[i]-centre/2) - omega*time/2;
    near(patch.y[i]/Math.sqrt(expected), Math.cos(phase));
    near(patch.z[i]/Math.sqrt(expected), Math.sin(phase));
    assert.equal(patch.positionLimit, gaussian.positionLimit);
  }

  model.select('freehand');
  port.configure('packet', 8, 0, false);
  const packet = frame();
  pan(.17);
  const launch = frame(), i = launch.x.findIndex(x => x > packet.x.at(-1));
  assert.ok(i > 0 && density(launch, i) > 0);
  const propagated = frame(.15);
  assert.ok(density(propagated, i) > 0 && propagated.y[i] !== launch.y[i]);
  assert.equal(propagated.positionLimit, packet.positionLimit);
  near(frame().y[i] / launch.y[i], 1);
  console.log('Verified position sampling on pan and zoom, transmitted phase, bound tails, the analytic Gaussian and wavepacket replay.');
}

async function phaseCoverage(canvas) {
  const png = (await canvas.screenshot()).toString('base64');
  return canvas.evaluate(async (_, data) => {
    const image = new Image();
    image.src = 'data:image/png;base64,' + data;
    await image.decode();
    const buffer = document.createElement('canvas');
    buffer.width = image.width; buffer.height = image.height;
    const ctx = buffer.getContext('2d');
    ctx.drawImage(image, 0, 0);
    const pixels = ctx.getImageData(0, 0, buffer.width, buffer.height).data;
    const left = Math.ceil(buffer.width*.2), right = Math.floor(buffer.width*.8);
    let columns = 0;
    for (let x = left; x < right; x++) {
      let colored = 0;
      for (let y = Math.ceil(buffer.height*.1); y < buffer.height*.88; y++) {
        const i = 4*(y*buffer.width+x), r = pixels[i], g = pixels[i+1], b = pixels[i+2];
        if (Math.max(r,g,b) - Math.min(r,g,b) > 36) colored++;
      }
      if (colored > 6) columns++;
    }
    return columns/(right-left);
  }, png);
}

async function checkZeroAlignment(pane) {
  const {zero,crossing,leftTicks} = await pane.evaluate(el => {
    const height = line => line.y1.baseVal.value;
    return {
      zero:height(el.querySelector('.density-scale line[data-value="0"]')),
      crossing:height(el.querySelector('.axes g[data-axis=x] .shaft')),
      leftTicks:Array.from(el.querySelectorAll('.axes g[data-axis=y] line:not(.shaft)'),height)
    };
  });
  near(zero,crossing,.002);
  assert.ok(leftTicks.some(y => Math.abs(y-zero)<.002),'Both vertical axes have a tick at the same zero');
}

async function checkDensityScale(pane, canvas) {
  const rail = pane.locator('.density-scale');
  const labels = () => rail.locator('[data-label=tick] annotation').allTextContents();
  const values = () => rail.locator('line[data-value]').evaluateAll(lines => lines.map(l => Number(l.dataset.value)));
  const ends = () => rail.locator('.shaft').evaluate(l => [l.y1.baseVal.value, l.y2.baseVal.value]);
  assert.equal(await pane.locator('.axes g[data-axis=y] path.head').count(), 1);
  assert.equal(await rail.locator('.head').count(), 0);
  const {gap,headLength} = await pane.evaluate(el => {
    const head=el.querySelector('.axes g[data-axis=x] .head'), shaft=el.querySelector('.density-scale .shaft');
    const m=head.getScreenCTM(), tip=new DOMPoint(0,0).matrixTransform(m);
    const rail=new DOMPoint(shaft.x1.baseVal.value,shaft.y1.baseVal.value).matrixTransform(shaft.getScreenCTM());
    return {gap:rail.x-tip.x,headLength:head.getBBox().width*Math.hypot(m.a,m.b)};
  });
  near(gap,headLength,.02);
  const domain = await pane.evaluate(el => {
    const rect = el.querySelector('clipPath rect').getBBox();
    const curve = el.getRootNode().host.sceneAt(0,'phaseDensity').potentialCurve;
    const points = el.querySelector('[data-potential]').points;
    const zero = curve.energy.findIndex(e => e === 0);
    return {top:rect.y, bottom:rect.y+rect.height, min:curve.minimum, max:curve.maximum,
      zero:points.getItem(zero).y, crossing:el.querySelector('.axes g[data-axis=x] .shaft').y1.baseVal.value};
  });
  near(domain.zero, domain.crossing, .02);
  near(domain.zero, domain.bottom+(domain.bottom-domain.top)*domain.min/(domain.max-domain.min), .02);
  const [top,bottom] = await ends();
  near(top,domain.top,.01); near(bottom,domain.zero,.01);
  await checkZeroAlignment(pane);
  for (let i=0; i<5; i++) await canvas.press('-');
  const [upper,lower] = await ends(), ticks = await values();
  // A symmetric energy window leaves the shared zero at the centre during zoom.
  near(lower,bottom,.01);
  near(lower-upper,(bottom-top)/1.25**5,.01);
  assert.equal(ticks[0],0); assert.equal(ticks.at(-1),1);
  assert.ok(ticks.every(n => n >= 0 && n <= 1));
  assert.ok((await labels()).includes('0') && (await labels()).includes('1'));
  await checkZeroAlignment(pane);
  for (const [gesture,missing] of [['ArrowUp','0'],['ArrowDown','1']]) {
    await canvas.press('Home');
    const steps = gesture === 'ArrowUp' ? 6 : 4;
    for (let i=0; i<steps; i++) await canvas.press(gesture);
    const visible = await labels();
    assert.ok(visible.length && !visible.includes(missing) && visible.every(n => Number(n)>=0 && Number(n)<=1));
    for (let i=0; i<8; i++) await canvas.press(gesture);
    assert.deepEqual(await values(),[]);
    assert.deepEqual(await labels(),[]);
    assert.equal(await rail.locator('.shaft').count(),0);
    assert.equal(await rail.locator('[data-label=title]').count(),0);
  }
  await canvas.press('Home');
}

export async function checkDensityNavigation(browser) {
  const page = await browser.newPage({locale:'en', viewport:{width:1150, height:940}});
  try {
    await page.context().setOffline(true);
    await page.goto(new URL('../OneDimSchroedinger.html', import.meta.url).href);
    const viewer = page.locator('#packets'), main = page.locator('#primary');
    await main.evaluate(p => { p.playback.pause(); p.selectPotential('well'); p.energy = 18; });
    await page.locator('#evolving [data-source][value=selected]').check();
    const pane = viewer.locator('[data-view=phaseDensity]'), canvas = pane.locator('canvas');
    const bounds = kind => viewer.evaluate((widget, view) => {
      const {x} = widget.sceneAt(0, view);
      return {lo:x[0], hi:x.at(-1), step:x[1]-x[0]};
    }, kind);
    for (const mode of ['phaseDensity', 'all']) {
      await showQuantumView(viewer,mode);
      await pane.scrollIntoViewIfNeeded();
      await pane.locator('polyline[data-potential]').waitFor();
      await canvas.press('Home');
      await checkDensityScale(pane,canvas);
      const home = await bounds('phaseDensity'), heat = await bounds('heatmap');
      for (let i = 0; i < 13; i++) await canvas.press('ArrowRight');
      const lead = await bounds('phaseDensity');
      assert.ok(lead.lo > home.hi && await phaseCoverage(canvas) > .9, mode+' draws the transmitted wave');
      assert.deepEqual(await bounds('heatmap'), heat);
      assert.deepEqual(await bounds('scatter3d'), home);
      for (let i = 0; i < 5; i++) await canvas.press('=');
      const fine = await bounds('phaseDensity');
      assert.ok(fine.lo > lead.lo && fine.hi < lead.hi && fine.step < home.step*.6);
      await pane.locator('button.reset').click();
      assert.deepEqual(await bounds('phaseDensity'), home);
    }
    await showQuantumView(viewer,'phaseDensity');
    await pane.scrollIntoViewIfNeeded();
    await pane.locator('polyline[data-potential]').waitFor();
    const box = await canvas.boundingBox(), x = box.x+box.width*.54, y = box.y+box.height*.52;
    const home = await bounds('phaseDensity');
    await page.mouse.move(x, y); await page.mouse.down();
    await page.mouse.move(x-box.width*.23, y, {steps:4}); await page.mouse.up();
    const dragged = await bounds('phaseDensity');
    assert.ok(dragged.hi > home.hi && dragged.lo > home.lo);
    await checkPageGestures(canvas);
    await scrollPlot(page, 0, 100);
    await page.waitForFunction(width => {
      const f = document.querySelector('#packets').sceneAt(0, 'phaseDensity');
      return f.x.at(-1)-f.x[0] > width;
    }, (dragged.hi-dragged.lo)*1.05);

    await main.evaluate(p => { p.selectPotential('oscillator'); p.energy = 5.1; });
    await canvas.press('Home');
    for (let i = 0; i < 24; i++) await canvas.press('ArrowRight');
    const amplitude = await viewer.evaluate(w => Math.abs(w.sceneAt(0,'phaseDensity').y.at(-1)));
    assert.ok(amplitude > 1e38 && await phaseCoverage(canvas) > .9, 'the growing trial remains visible beyond the WebGL float range');

    // The attractive well places 0 eV well inside the plot. Follow the zero of
    // both scales through a zoom, a pan in each direction and a clock change.
    await main.evaluate(p => { p.selectPotential('coulomb'); p.level=1; });
    for (const key of ['Home','=','ArrowUp','ArrowDown','-']) {
      await canvas.press(key);
      await checkZeroAlignment(pane);
    }
    await main.evaluate(p => p.playback.seek(.37));
    await checkZeroAlignment(pane);

    // At a quarter of the box width the ground state has half its peak density.
    // Its physical peak is 2/L = 1.25, so plotting raw density would miss this edge.
    await page.locator('#theme').selectOption('projector');
    await main.evaluate(p => { p.selectPotential('box'); p.potential.setNumber('width',1.6); p.level=1; p.playback.seek(0); });
    for (const key of ['Home','-']) {
      await canvas.press(key);
      const {reference,points} = await pane.evaluate(el => {
        const scene = el.getRootNode().host.sceneAt(0,'phaseDensity');
        const rect = el.querySelector('clipPath rect').getBBox();
        const x = rect.x+rect.width*(.4-scene.x[0])/(scene.x.at(-1)-scene.x[0]);
        const rail = el.querySelector('.density-scale .shaft');
        const top = rail.y1.baseVal.value, bottom = rail.y2.baseVal.value;
        return {reference:scene.positionLimit, points:[.41,.59].map(r => [x,bottom+r*(top-bottom)])};
      });
      near(reference,1.25,.001);
      const [filled,empty] = await pixels(canvas,points);
      assert.ok(Math.max(...filled)-Math.min(...filled)>45 && Math.min(...empty)>245);
    }
    console.log('Verified potential and relative-density scales, painted density values, bounded ticks, and continuation in both layouts.');
  } finally { await page.close(); }
}
