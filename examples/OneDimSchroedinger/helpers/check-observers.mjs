import assert from 'node:assert/strict';
import { checkSpatialViews } from './check-spatial.mjs';
import { checkCoherentSpectrum, checkLayout } from './check-unified.mjs';
import { checkHeatmap } from './check-heatmap.mjs';
import { scrollPlot, checkPageGestures, restorePageScale, mountFixedLevelPlot, showQuantumView, showQuantumNavigation, showWavefunctionDetails } from './check-fixtures.mjs';
import { SharedPotential, QuantumPort } from './build/js/solver.mjs';

function close(value, expected, tolerance) {
  assert.ok(Math.abs(value - expected) <= tolerance, `${value} ≠ ${expected} (tolerance ${tolerance})`);
}

function moments(scene, potential) {
  const { x, y: re, z: im } = scene;
  const dx = x[1] - x[0];
  const kinetic = 3.80998212 / potential.mass;
  let norm = 0, position = 0, momentum = 0, energy = 0;
  for (let i = 0; i < x.length; i++) {
    const probability = (re[i] ** 2 + im[i] ** 2) * dx;
    norm += probability;
    position += x[i] * probability;
    energy += potential.valueAt(x[i]) * probability;
    if (i > 0) {
      energy += kinetic * ((re[i] - re[i - 1]) ** 2 + (im[i] - im[i - 1]) ** 2) / dx;
      momentum += re[i - 1] * im[i] - im[i - 1] * re[i];
    }
  }
  return { norm, position, momentum, energy };
}

function checkTravellingComponents() {
  const model=new SharedPotential(), port=new QuantumPort(model);
  const restore=scene=>{
    const c=scene.components;
    assert.ok(c && c.incidentRe.length===scene.x.length);
    for(let i=0;i<scene.x.length;i++) {
      close(c.incidentRe[i]+c.reflectedRe[i],scene.y[i],1e-12);
      close(c.incidentIm[i]+c.reflectedIm[i],scene.z[i],1e-12);
    }
    return c;
  };
  port.separate=true;
  model.select('well');
  for(const right of [false,true]) {
    port.configure('selected',18,0,right);
    const t=-.075, a=port.complexWindow(-8,12,0), b=port.complexWindow(-8,12,t);
    const parts=restore(a), rotated=restore(b);
    assert.equal(port.scene('phaseDensity',t).components,null);
    let incident=0, reflected=0;
    for(let i=1;i<a.x.length;i++) {
      if(right ? a.x[i]<7 : a.x[i]>-2) continue;
      for (const name of ['incident','reflected']) {
        const re=parts[name+'Re'], im=parts[name+'Im'];
        const flux=re[i-1]*im[i]-im[i-1]*re[i];
        if(name==='incident') incident+=flux; else reflected+=flux;
        close(rotated[name+'Re'][i],Math.cos(18*t)*re[i]+Math.sin(18*t)*im[i],1e-10);
      }
    }
    assert.ok((right ? -1 : 1)*incident>0 && (right ? 1 : -1)*reflected>0);
  }
  port.configure('selected',-8,0,false);
  assert.ok(!port.canSeparate && !port.scene('scatter3d',0).components);
  model.select('freehand');port.configure('packet',8,0,false);
  const initial=port.scene('scatter3d',0), later=port.scene('scatter3d',port.duration*2);
  const mass=(s,re,im)=>re.reduce((sum,v,i)=>sum+v*v+im[i]*im[i],0)*(s.x[1]-s.x[0]);
  const a=restore(initial), b=restore(later);
  assert.ok(mass(initial,a.incidentRe,a.incidentIm)>.95 && mass(later,b.reflectedRe,b.reflectedIm)>.75);
  const control=port.presetControls.find(c=>c.name==='momentum');
  const reverse=new QuantumPort(model);reverse.configure('packet',8,0,false);
  // Identify the adjoint evolution with conjugation of the momentum-reversed launch.
  for (const p of [port,reverse]) {
    p.setPresetParameter('momentum',(p===port ? .9 : -.9)*control.value);
    p.configure('packet',8,0,false);
  }
  for (const t of [.18,1.1,3.8,.22]) {
    const f=port.scene('scatter3d',-t), g=reverse.scene('scatter3d',t);
    assert.equal(f.x.length,g.x.length);
    for(let j=0;j<f.x.length;j+=5){close(f.y[j],g.y[j],1e-11);close(f.z[j],-g.z[j],1e-11);}
  }
  for(const t of [-1e6,1e6]) {
    const late=port.scene('scatter3d',t), c=restore(late);
    assert.ok(c.incidentRe.every(Number.isFinite));
    // At fixed positions the escaping continuum disperses even after a very distant seek.
    assert.ok(mass(late,late.y,late.z)<.25);
  }
  model.select('well');port.configure('custom',18,0,false);
  assert.ok(port.addChannel(1) && port.addPacket());port.configure('custom',18,0,false);
  const trapped=port.presetSpectrum().probabilities.reduce((s,p)=>s+p,0);
  for(const time of [-1e6,1e6]) {
    const late=port.scene('scatter3d',time);
    close(mass(late,late.y,late.z),trapped,.002);
  }
  model.select('freehand');model.remove(1);model.remove(1);
  model.setNumber('left',1);model.setNumber('right',1);
  port.configure('packet',8,0,false);
  const launch=Object.fromEntries(port.presetControls.map(c=>[c.name,c.value]));
  const aFree=3.80998212/model.mass, sigma=launch.positionSpread;
  for(const time of [-1e4,-6,32,1e4]) {
    const width=Math.hypot(sigma,aFree*time/sigma), centre=launch.position+2*aFree*launch.momentum*time;
    const wave=port.scene('scatter3d',time);
    for(let i=0;i<wave.x.length;i+=7) {
      const expected=Math.exp(-.5*((wave.x[i]-centre)/width)**2)/(Math.sqrt(2*Math.PI)*width);
      close(wave.y[i]**2+wave.z[i]**2,expected,1e-10);
    }
  }
  console.log('Verified stationary scattering flux in both directions, reconstruction of both traces, packet reflection, signed time reversal and long-range time seeks.');
}

function checkMarginals({ x, y: k, z: wigner, marginalX, marginalY }) {
  const dx = x[1] - x[0], dk = k[1] - k[0];
  let total = 0;
  for (let i = 0; i < x.length; i++) {
    let density = 0;
    for (let j = 0; j < k.length; j++) density += wigner[j * x.length + i] * dk;
    close(density, marginalX[i], .0005);
    total += density * dx;
  }
  close(total, 1, .001);
  for (let j = 0; j < k.length; j++) {
    let density = 0;
    for (let i = 0; i < x.length; i++) density += wigner[j * x.length + i] * dx;
    close(density, marginalY[j], .0005);
  }
}

export function checkObserverMath() {
  checkTravellingComponents();
  checkCoherentSpectrum();
  const model = new SharedPotential();
  const port = new QuantumPort(model);
  model.select('oscillator');
  for (const n of [1, 2, 3]) {
    port.configure('selected', 8, n, false);
    const field = port.scene('heatmap', 0);
    checkMarginals(field);
    const midpoint = Math.floor(field.y.length / 2) * field.x.length + Math.floor(field.x.length / 2);
    close(field.z[midpoint], (-1) ** (n - 1) / Math.PI, .0002);
    const trace = port.realTrace(0);
    trace.forEach((v, i) => close(v*v, field.marginalX[i], 1e-11));
    assert.ok(port.realTrace(Math.PI/(2*port.energy)).every(v => Math.abs(v) < 1e-12));
    assert.equal(port.scene('surface', 0).z, field.z);
    assert.equal(port.windowed, false);
  }
  port.configure('coherent', 8, 2, false);
  close(port.energy, model.levels[1], 1e-10);
  const orbit = port.scene('heatmap', port.duration / 8);
  assert.ok(orbit.z.every(w => w >= 0));
  checkMarginals(orbit);
  const turning = moments(port.scene('phaseDensity', 0), model);
  const crossing = moments(port.scene('scatter3d', port.duration / 8), model);
  close(turning.norm, 1, 1e-8);
  close(turning.energy, port.energy, .002);
  close(crossing.energy, port.energy, .002);
  assert.ok(turning.position > 1 && crossing.momentum < -1);
  close(crossing.position, 0, 1e-6);
  port.configure('coherent', 0, 0, false);
  assert.equal(port.status, 'belowGround');

  model.select('freehand');
  port.configure('selected', 8, 0, false);
  assert.ok(port.scene('heatmap', 0).z.every(Number.isFinite));
  assert.equal(port.windowed, true);
  port.configure('selected', 18, 0, false);
  const scatter = port.scene('heatmap', 0);
  const re = port.realTrace(0), im = port.realTrace(Math.PI/(2*port.energy));
  assert.ok(im.some(v => Math.abs(v) > .01));
  re.forEach((v,i) => close(v*v+im[i]*im[i], scatter.marginalX[i], 1e-10));
  port.configure('auto', 8, 0, false);
  const packet = t => {
    const home=port.scene('scatter3d',t), pad=(home.x.at(-1)-home.x[0])/3;
    return moments(port.complexWindow(home.x[0]-pad,home.x.at(-1)+pad,t),model);
  };
  const start = packet(0), middle = packet(port.duration / 2), end = packet(port.duration);
  for (const state of [start, middle, end]) {
    close(state.norm, 1, 1e-9);
    close(state.energy, 8, 1e-8);
  }
  assert.ok(start.momentum < 0 && end.momentum > 0);
  assert.ok(start.position > middle.position && middle.position < end.position);
  close(packet(0).position, start.position, 1e-12);
  for (const fromRight of [false, true]) {
    port.configure('packet', 18, 0, fromRight);
    assert.equal(packet(0).momentum < 0, fromRight);
  }
  port.configure('coherent', 8, 0, false);
  assert.equal(port.family, 'gkContinuum');
  assert.equal(port.status, '');
  model.select('box');
  port.configure('packet', 8, 0, false);
  assert.equal(port.status, 'openLead');
  assert.equal(port.scene('scatter3d', 0), null);
  console.log('Verified Wigner parity, both marginals, coherent-state orbit and energy, packet incidence, reflection, energy, norm and rewind.');
}

function span(b) { return b.xmax - b.xmin; }
function pointIn(b, u, v) { return [b.xmin + u * span(b), b.ymin + v * (b.ymax - b.ymin)]; }

async function checkNavigation(page, compare) {
  const widget = page.locator('#primary');
  const svg = widget.locator('svg');
  const more = widget.getByRole('button', { name: 'Plot navigation', exact: true });
  const reset = widget.getByRole('button', { name: 'Reset view', exact: true });
  const gesture = widget.getByRole('combobox', { name: 'Scroll gesture' });
  const view = () => widget.evaluate(el => el.viewport);
  async function checkCaptionRow(moved) {
    const caption = await widget.locator('figcaption .readout').boundingBox();
    const key = await widget.locator('figcaption .key-space').boundingBox();
    assert.ok(key.x+key.width<=caption.x);
    const figure = await widget.locator('figure').boundingBox();
    const button = await more.boundingBox();
    close(button.y + button.height/2, caption.y + caption.height/2, 2);
    const rightInset = figure.x + figure.width - button.x - button.width;
    assert.ok(rightInset >= 0 && rightInset <= 18);
    assert.equal(await reset.count(), moved ? 1 : 0);
    if (moved) {
      const restore = await reset.boundingBox();
      close(restore.y + restore.height/2, button.y + button.height/2, 1);
      assert.ok(restore.x >= caption.x + caption.width - 1 && restore.x + restore.width <= button.x);
    }
  }
  const screen = (u, v) => svg.evaluate((el, [u, v]) => {
    const r = el.querySelector("clipPath rect").getBBox();
    const p = new DOMPoint(r.x + r.width * u, r.y + r.height * (1 - v)).matrixTransform(el.getScreenCTM());
    return { x: p.x, y: p.y };
  }, [u, v]);
  await svg.scrollIntoViewIfNeeded();
  assert.equal(await more.innerText(), '...');
  assert.equal(await more.getAttribute('aria-expanded'), 'false');
  await checkCaptionRow(false);
  const initial = await view();
  const fixed = await compare.evaluate(el => el.viewport);
  const selected = await widget.evaluate(el => [el.energy, ...el.potential.knots]);
  const u = .31, v = .81, anchor = await screen(u, v);
  const mouse = page.mouse;
  await mouse.move(anchor.x, anchor.y);
  await checkPageGestures(svg);
  const oldScroll = await page.evaluate(() => scrollY);
  await mouse.wheel(0, 100);
  await page.waitForFunction(y => scrollY > y, oldScroll);
  assert.deepEqual(await view(), initial);
  await page.evaluate(y => window.scrollTo(0, y), oldScroll);
  await page.waitForFunction(y => scrollY === y, oldScroll);
  await mouse.move(anchor.x, anchor.y);
  await scrollPlot(page, 0, -100);
  await checkPageGestures(svg);
  assert.deepEqual(await widget.evaluate(el => [el.energy, ...el.potential.knots]), selected);
  await page.waitForFunction(w => {
    const b = document.querySelector('#primary').viewport;
    return b.xmax - b.xmin < w;
  }, span(initial));
  const zoomed = await view();
  await checkCaptionRow(true);
  const at = pointIn(initial, u, v), zoomAt = pointIn(zoomed, u, v);
  close(zoomAt[0], at[0], .02);
  close(zoomAt[1], at[1], .05);

  async function wheel(...samples) {
    return svg.evaluate((el, { samples, anchor }) => {
      // Timestamp the entire gesture before rendering can delay the next sample.
      const events = samples.map(sample => new WheelEvent('wheel', {
        clientX: anchor.x, clientY: anchor.y, buttons: 1, cancelable: true, bubbles: true, ...sample
      }));
      return events.map(event => !el.dispatchEvent(event));
    }, { anchor: await screen(u, v), samples });
  }
  // The second event belongs to the same trackpad gesture despite its round delta.
  assert.deepEqual(await wheel({ deltaX: 18.5, deltaY: 9.5 }, { deltaY: 100 }), [true, true]);
  const scrolled = await view();
  close(span(scrolled), span(zoomed), 1e-10);
  assert.ok(scrolled.xmin > zoomed.xmin && scrolled.ymin < zoomed.ymin);
  assert.deepEqual(await wheel({ deltaY: -14, ctrlKey: true }), [true]);
  assert.ok(span(await view()) < span(zoomed));
  const beforeWheelOut = span(await view());
  await wheel({ deltaY: 3, deltaMode: 1 });
  assert.ok(span(await view()) > beforeWheelOut);
  await svg.press('Home');
  assert.deepEqual(await view(), initial);

  const origin = await screen(u, v), destination = await screen(.44, .68);
  await mouse.move(origin.x, origin.y);
  await mouse.down();
  await mouse.move(destination.x, destination.y, { steps: 5 });
  await mouse.up();
  const dragged = await view();
  close(span(dragged), span(initial), 1e-10);
  close(dragged.xmin, initial.xmin - .13 * span(initial), .02);
  close(dragged.ymin, initial.ymin + .13 * (initial.ymax - initial.ymin), .05);
  assert.deepEqual(await widget.evaluate(el => [el.energy, ...el.potential.knots]), selected);
  assert.deepEqual(await compare.evaluate(el => el.viewport), fixed);
  await reset.click();
  assert.deepEqual(await view(), initial);
  assert.equal(await more.evaluate(el => el.matches(':focus')), true);

  // Native touchscreen pinches belong to the browser.
  const touch = await page.context().newCDPSession(page);
  const a = await screen(.25, .6), b = await screen(.45, .6), c = await screen(.6, .6);
  const contact = (id, p) => ({ id, x: p.x, y: p.y, radiusX: 2, radiusY: 2 });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [contact(1, a)] });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [contact(1, a), contact(2, b)] });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [contact(1, a), contact(2, c)] });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await restorePageScale(page, touch);
  await touch.detach();
  assert.deepEqual(await view(), initial);
  assert.deepEqual(await widget.evaluate(el => [el.energy, ...el.potential.knots]), selected);

  await svg.press('Home');
  const pinch = await screen(u, v);
  await mouse.move(pinch.x, pinch.y);
  await mouse.down();
  await svg.evaluate((el, p) => {
    for (const [type, scale] of [['gesturestart', 1], ['gesturechange', 2], ['gestureend', 2]]) {
      const e = Object.assign(new Event(type, { cancelable: true }), { clientX: p.x, clientY: p.y, scale });
      el.dispatchEvent(e);
    }
  }, pinch);
  await mouse.up();
  close(span(await view()) / span(initial), .5, 1e-10);
  assert.deepEqual(await widget.evaluate(el => [el.energy, ...el.potential.knots]), selected);
  await mouse.down();
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await checkPageGestures(svg);
  await mouse.up();
  await svg.press('Home');
  await more.press('Enter');
  assert.equal(await more.getAttribute('aria-expanded'), 'true');
  assert.equal(await compare.getByRole('button', { name: 'Plot navigation' }).getAttribute('aria-expanded'), 'false');
  await gesture.selectOption('zoom');
  await checkPageGestures(svg);
  await wheel({ deltaY: 8.3 });
  assert.ok(span(await view()) > span(initial));
  await gesture.selectOption('pan');
  await checkPageGestures(svg);
  const width = span(await view());
  await wheel({ deltaY: 100 });
  close(span(await view()), width, 1e-10);
  await gesture.press('Escape');
  assert.equal(await more.getAttribute('aria-expanded'), 'false');
  assert.equal(await more.evaluate(el => el.matches(':focus')), true);
  await svg.press('Home');
  const pick = await screen(u, v);
  await mouse.click(pick.x, pick.y);
  assert.notEqual(await widget.evaluate(el => el.energy), selected[0]);
  const desktop = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await svg.press('ArrowRight');
  await checkCaptionRow(true);
  await more.click();
  assert.equal(await gesture.inputValue(), 'pan');
  await checkCaptionRow(true);
  await more.click();
  await reset.click();
  await checkCaptionRow(false);
  await page.setViewportSize(desktop);
}

async function checkContinuedPlot(page, compare) {
  const widget = page.locator('#primary'), svg = widget.locator('svg');
  const extent = el => {
    const s = el.samples();
    return [s.x[0], s.x.at(-1), s.energy, s.reflection, s.transmission];
  };
  await widget.evaluate(el => { el.resetView(); el.energy = 18; });
  const home = await widget.evaluate(extent);
  const independent = await compare.evaluate(extent);
  for (let i = 0; i < 12; i++) await svg.press('ArrowRight');
  const away = await widget.evaluate(extent);
  assert.ok(away[0] > home[1], 'pan completely past the original mesh');
  assert.deepEqual(away.slice(2), home.slice(2));
  assert.deepEqual(await compare.evaluate(extent), independent);

  const amplitude = el => {
    const s = el.samples(), i = Math.floor(s.x.length / 2);
    return [s.re[i], s.im[i]];
  };
  const original = await widget.evaluate(amplitude);
  const mass = await widget.evaluate(el => el.potential.mass);
  await widget.evaluate(el => el.potential.setNumber('mass', el.potential.mass + 1));
  assert.notDeepEqual(await widget.evaluate(amplitude), original);
  await widget.evaluate((el, m) => el.potential.setNumber('mass', m), mass);
  assert.deepEqual(await widget.evaluate(amplitude), original);
  await widget.evaluate(el => { el.energy = 17; });
  assert.notDeepEqual(await widget.evaluate(amplitude), original);
  await widget.evaluate(el => { el.energy = 18; });

  async function covers(selector) {
    const paths = await svg.locator(selector).evaluateAll(lines => lines.map(path => {
      const area = path.ownerSVGElement.querySelector('clipPath rect').getBBox();
      const p = path.points;
      return p.numberOfItems > 1 && p.getItem(0).x <= area.x + .1 &&
        p.getItem(p.numberOfItems - 1).x >= area.x + area.width - .1 &&
        !/NaN|Infinity/.test(path.getAttribute('points'));
    }));
    assert.ok(paths.length && paths.every(Boolean), selector + ' spans the new viewport');
  }
  await covers('polyline.selected');
  await covers('polyline.eigen');
  await page.locator('input[name=display][value=density]').check();
  await page.locator('#selection input[name=separate]').check();
  await covers('polyline.incident.density');
  await covers('polyline.reflected:not(.density)');
  const tex = await widget.evaluate(el => el.toTikz());
  assert.match(tex, /\\draw\[incidentDensity\]/);
  assert.doesNotMatch(tex, /NaN|Infinity/);

  await page.locator('button[name=play][aria-pressed=false]').click();
  const incident = svg.locator('polyline.incident:not(.density)').first();
  const old = await incident.getAttribute('points');
  await page.waitForFunction(old => document.querySelector('#primary').shadowRoot
    .querySelector('polyline.incident:not(.density)').getAttribute('points') !== old, old);
  assert.deepEqual(await widget.evaluate(extent), away);
  await page.locator('button[name=play][aria-pressed=true]').click();
  await page.locator('#selection input[name=separate]').uncheck();
  await page.locator('input[name=display][value=density]').uncheck();
  await page.locator('#custom-energy[open] > summary').click();
  await svg.locator('polyline.selected').first().waitFor({ state: 'detached' });
  assert.equal(await svg.locator('polyline.selected').count(), 0);
  await covers('polyline.eigen');
  await page.locator('#custom-energy:not([open]) > summary').click();
  await svg.locator('polyline.selected').first().waitFor();

  await svg.press('Home');
  assert.deepEqual(await widget.evaluate(extent), home);
  await svg.press('-');
  const zoom = await widget.evaluate(extent);
  assert.ok(zoom[0] < home[0] && zoom[1] > home[1]);
  await covers('polyline.selected');
  await svg.press('Home');
}

async function checkRenderers(page) {
  const packets = page.locator('#packets');
  await page.locator('potential-selector [role=tab][value=oscillator]').click();
  await page.locator('#primary').evaluate(p => { p.level = 2; });
  const capture = async widget => {
    const canvas = widget.locator('canvas');
    await canvas.scrollIntoViewIfNeeded();
    await canvas.waitFor({ state: 'visible' });
    await page.waitForFunction(id => +document.getElementById(id).shadowRoot.querySelector('canvas').dataset.frame > 0, await widget.getAttribute('id'));
    return canvas.screenshot();
  };
  assert.equal(await page.locator('superposition-widget').count(),1);
  assert.equal(await page.locator('phasespace-widget').count(),0);
  assert.ok(await packets.evaluate(el=>el.potential === document.querySelector('#primary').potential));
  await showQuantumView(packets,'heatmap');
  const heat = await capture(packets);
  assert.ok(heat.length > 2000);
  await checkHeatmap(page);
  const f = await packets.evaluate(el => {
    const field = el.sceneAt();
    return [el.level, field.kind, Math.min(...field.z), field.marginalX.length];
  });
  assert.equal(f[0], 2); assert.equal(f[1], 'heatmap'); assert.ok(f[2] < -.3 && f[3] > 100);
  await showQuantumView(packets,'surface');
  const surface = await capture(packets);
  assert.ok(!surface.equals(heat));
  const canvas = packets.locator('canvas');
  const box = await canvas.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down(); await page.mouse.move(box.x + box.width * .66, box.y + box.height * .6, { steps: 3 }); await page.mouse.up();
  assert.ok(!surface.equals(await capture(packets)), 'surface rotates');
  const low = await capture(packets);
  await page.locator('#theme').selectOption('projector');
  assert.equal(await packets.getAttribute('contrast'), 'high');
  assert.ok(!low.equals(await capture(packets)), 'both surface palettes are drawn');

  await page.locator('#evolving [data-source][value=coherent]').check();
  const gaussian = await packets.evaluate(el => el.sceneAt().z.every(w => w >= 0));
  assert.ok(gaussian);
  await showQuantumView(packets,'phaseDensity');
  const density = await capture(packets);
  assert.ok(density.length > 2000);

  const play = packets.locator('[aria-pressed]');
  await showQuantumNavigation(packets,true);
  await play.click();
  await page.waitForFunction(() => document.querySelector('#packets').shadowRoot.querySelector('.playback input[type=number]').valueAsNumber > 0);
  await play.click();
  await packets.locator('.playback input[type=range]').evaluate(input => {
    input.value = Number(input.max) * .125;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  assert.ok(Number(await packets.locator('.playback input[type=number]').inputValue()) > 0);
  await showQuantumNavigation(packets,false);
  assert.ok(!density.equals(await capture(packets)), 'phase and density evolve');
  await showQuantumView(packets,'scatter3d');
  const wire = await capture(packets);
  assert.ok(!wire.equals(density));
  await packets.locator('canvas').press('ArrowRight');
  assert.ok(!wire.equals(await capture(packets)), 'the complex wave rotates');
  await showWavefunctionDetails(page);
  const oldEnergy = await page.locator('#evolving [data-preset-spectrum] .level').first().getAttribute('data-energy');
  await page.locator('#mass').fill('2');
  await page.locator('#mass').press('Tab');
  await packets.scrollIntoViewIfNeeded();
  await page.waitForFunction(old=>{
    const level=document.querySelector('#evolving [data-preset-spectrum] .level');
    return level && level.dataset.energy!==old;
  },oldEnergy);
  await page.locator('#language').selectOption('de');
  assert.equal(await page.locator('#evolving fieldset.sources').getAttribute('aria-label'),'Zustand');
  await page.locator('#language').selectOption('en');
  await page.locator('potential-selector [role=tab][value=freehand]').click();
  await page.locator('#evolving [data-source][value=selected]').check();
  await page.locator('#selection input[name=energy]').fill('8');
  await page.locator('#selection input[name=energy]').press('Tab');
  await packets.scrollIntoViewIfNeeded();
  await page.locator('#evolving [data-source][value=coherent]').check();
  await page.locator('#evolving [data-preset-spectrum] .band').first().waitFor({state:'attached'});
  await page.locator('#evolving [data-source][value=packet]').check();
  const snapshots = await packets.evaluate(el => {
    const first = el.sceneAt(0), i = first.y.findIndex(x => Math.abs(x) > .05), before = first.y[i];
    const later = el.sceneAt(.8);
    return [first.kind, first.y[i], before, later.y[i]];
  });
  assert.equal(snapshots[0], 'scatter3d'); assert.equal(snapshots[1], snapshots[2]); assert.notEqual(snapshots[1], snapshots[3]);
}

export async function checkObserverUI(browser) {
  const context = await browser.newContext({ locale: 'en-US', hasTouch: true, viewport: { width: 1200, height: 920 } });
  try {
    await context.setOffline(true);
    const page = await context.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(new URL('../OneDimSchroedinger.html', import.meta.url).href);
    await page.locator('#primary svg').waitFor();
    await page.locator('#primary').evaluate(plot=>{plot.playback.pause();plot.playback.seek(0);});
    const compare = await mountFixedLevelPlot(page);
    await checkNavigation(page, compare);
    await checkContinuedPlot(page, compare);
    await compare.evaluate(el => el.remove());
    await checkRenderers(page);
    await checkSpatialViews(page);
    await checkLayout(page);
    assert.deepEqual(errors, []);
    console.log('Verified normal page scrolling, button-held wheel and pinch zoom, two-axis pan, empty-space dragging, private cameras, four offline WebGL views, palettes, rotation and playback.');
  } finally { await context.close(); }
}
