import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { checkSpectral } from './check-spectral.mjs';
import { checkSpectralUI } from './check-spectral-ui.mjs';
import { checkTrackpad } from './check-navigation.mjs';
import { checkMixer, checkMixerUI } from './check-mixer.mjs';
import { checkSpectrum } from './check-spectrum.mjs';
import { checkResize } from './check-resize.mjs';
import { checkStateGuide } from './check-state-guide.mjs';
import { checkInteractions, checkInteractionControls } from './check-interactions.mjs';
import { checkPotentialSelector } from './check-potential-selector.mjs';
import { checkAxisScales, checkAxesUI } from './check-axes.mjs';
import { checkWignerScales, checkWignerColors } from './check-wigner-display.mjs';
import { checkTrialBoundaries, checkSidebar } from './check-sidebar.mjs';
import { checkWignerWindow } from './check-wigner-window.mjs';
import { checkPlanckCells, checkPlanckDisplay } from './check-planck-cells.mjs';
import { checkDensityWindow, checkDensityNavigation } from './check-density-window.mjs';
import { checkSpatialWindows, checkSpatialNavigation } from './check-spatial-window.mjs';
import { checkAppearance } from './check-appearance.mjs';
import { checkPotentialCloud } from './check-potential-cloud.mjs';
import { checkMarginSamples, checkPlotFades } from './check-plot-fades.mjs';
import { mountFixedLevelPlot } from './check-fixtures.mjs';
import { checkLanguages } from './check-languages.mjs';
import { checkTypesetting } from './check-typesetting.mjs';
import { checkObserverMath, checkObserverUI } from './check-observers.mjs';
import { checkOrbitalMath, checkOrbitalUI } from './check-orbitals.mjs';
import { checkAdditionalSpectra, checkAdditionalControls } from './check-wells.mjs';
import { SharedPotential, PlotPort } from './build/js/solver.mjs';

function close(value, expected, tolerance = 1e-8) {
  assert.ok(Number.isFinite(value) && Math.abs(value - expected) <= tolerance,
    String(value) + ' differs from ' + expected + ' by more than ' + tolerance);
}
function norm(samples) {
  let total = 0;
  for (let i = 1; i < samples.x.length; i++) {
    const density = j => samples.re[j] ** 2 + samples.im[j] ** 2;
    total += (samples.x[i] - samples.x[i - 1]) * (density(i) + density(i - 1)) / 2;
  }
  return total;
}
checkInteractions();
checkMixer();
checkSpectral();
const p = new SharedPotential();
const v = new PlotPort(p);
// Independent Taylor solutions on each cubic piece, matched to both decaying leads.
close(p.levels[0], 4.576514387822625, 4e-8);
v.setEnergy(p.levels[0] + 1e-10);
close(v.energy, v.samples().energy, 1e-12);
p.select('box');
close(p.levels[0], Math.PI ** 2 * 3.80998212 / 18);
v.setLevel(2);
close(norm(v.samples()), 1, 1e-9);
close(v.samples().re[0], 0);
close(v.samples().re.at(-1), 0);
p.setNumber('width', 4);
close(v.samples().energy, Math.PI ** 2 * 4 * 3.80998212 / 32);
p.setNumber('width', 0.1);
assert.equal(p.levels.length, 0);
v.setLevel(1);
close(v.samples().energy, Math.PI ** 2 * 3.80998212 / 0.02);
assert.ok(v.ymax > v.samples().energy);
p.select('oscillator');
close(p.levels[1] / p.levels[0], 3);
v.setLevel(1);
close(norm(v.samples()), 1, 2e-6);
v.setEnergy(5.1);
const oscillator = v.samples();
// The decaying left solution is the parabolic cylinder function Dν(−√2 x/L).
const nearest = (s, x) => s.x.reduce((best, value, i) =>
  Math.abs(value - x) < Math.abs(s.x[best] - x) ? i : best, 0);
for (const [x, ratio] of [[-1, 0.8573844874807584], [1, 0.04542674016865194], [2, -1.2374329673465655]]) {
  const i = nearest(oscillator, x);
  close(oscillator.x[i], x, 1e-12);
  close(oscillator.re[i] / oscillator.re[nearest(oscillator, 0)], ratio, 1e-7);
}
p.select('coulomb');
close(p.levels[0], -13.6056931, 2e-7);
close(p.levels[1] / p.levels[0], 0.25);
v.setEnergy(4);
// Independent Coulomb F₀ and G₀ at 4 eV (mpmath, 50 decimal digits).
// The ratio of two determinants also checks the irregular solution,
// independently of the amplitude and phase chosen for the travelling parts.
for (const [mass, charge, regular, determinant] of [
  [1, 1, [4.249533343143017, -4.900488543128612, -4.769410224742831], 1.3696590344517058],
  [3, 4, [-0.5356206618647304, 3.6164495614282668, 1.2342722510460704], 1.6084052306156783],
]) {
  p.setNumber('mass', mass);
  p.setNumber('charge', charge);
  const wave = v.samples();
  const at = (values, x) => values[wave.x.indexOf(x)];
  const f = x => at(wave.re, x);
  const g = x => at(wave.incidentIm, x);
  const det = x => f(1) * g(x) - f(x) * g(1);
  for (const [i, x] of [2, 4, 8].entries()) close(f(x) / f(1), regular[i], 2e-8);
  close(det(4) / det(8), determinant, 2e-8);
}

for (const kind of ['well', 'wall']) {
  p.select(kind);
  const a = 3.80998212 / p.mass;
  for (const [i, energy] of p.levels.entries()) {
    const kinetic = energy - p.valueAt(0);
    const boundary = (kind === 'well' ? 2 : 1) * Math.asin(Math.sqrt(kinetic / p.height));
    close(p.width * Math.sqrt(kinetic / a) + boundary, (i + 1) * Math.PI, 1e-9);
  }
  v.setEnergy(17);
  let s = v.samples();
  const inside = Math.sqrt((17 - p.valueAt(0)) / a);
  const expected = kind === 'wall' ? 0 : 1 / (1 + p.height ** 2 * Math.sin(inside * p.width) ** 2 / (4 * 17 * (17 - p.bottom)));
  close(s.transmission, expected);
  close(s.reflection + s.transmission, 1);
}
p.select('freehand');
p.interpolate('steps');
assert.deepEqual(Array.from(p.knots), [0,14, 0,0.2, 2.25,0.2, 2.25,20, 4.5,20, 4.5,6]);
v.move('knot-2', 2, 1);
assert.deepEqual(Array.from(p.knots).slice(2, 8), [0,1, 2,1, 2,20]);
p.insert(1, 3);
assert.equal(p.knots.length, 16);
p.remove(2);
assert.equal(p.knots.length, 12);
v.move('knot-5', 4.8, 6);
close(p.width, 4.8);
p.interpolate('linear');
v.setEnergy(18);
for (const mode of ['linear', 'smooth', 'steps']) {
  p.interpolate(mode);
  v.setFromRight(false);
  const forward = v.samples();
  v.setFromRight(true);
  const reverse = v.samples();
  close(forward.transmission, reverse.transmission);
  close(forward.transmission + forward.reflection, 1);
  for (const s of [forward, reverse]) for (let i = 0; i < s.x.length; i++) {
    close(s.re[i], s.incidentRe[i] + s.reflectedRe[i]);
    close(s.im[i], s.incidentIm[i] + s.reflectedIm[i]);
  }
}
v.setEnergy(8);
close(v.samples().reflection, 1);
close(v.samples().transmission, 0);
p.select('coulomb');
v.setEnergy(0);
assert.ok(v.samples().incidentRe.every(Number.isFinite));
close(v.samples().reflection, 1);
p.select('freehand');
p.interpolate('linear');
// Equal heights in the interior and both leads make an empty spectrum and a reflectionless channel.
Array.from(p.knots).forEach((_, i, xy) => { if (i % 2 === 0) v.move('knot-' + i / 2, xy[i], 4); });
assert.equal(p.levels.length, 0);
v.setEnergy(10);
close(v.samples().reflection, 0);
close(v.samples().transmission, 1);
v.setLevel(1);
assert.equal(v.samples().re.length, 0);
assert.equal(v.frame(0).caption,'');
v.setBoundOnly(true);
assert.equal(v.frame(0).caption,'');
assert.deepEqual(v.frame(0).key.map(entry=>entry.role),['potential']);
assert.ok(v.frame(0).layers.every(layer => layer.marks.every(mark => mark.id !== 'energy')));
v.setBoundOnly(false);
console.log('Verified analytic spectra, normalization, thresholds, flux, reciprocity and complex-wave reconstruction.');

checkObserverMath();
checkOrbitalMath();
checkAdditionalSpectra();
checkAxisScales();
checkWignerWindow();
checkPlanckCells();
checkDensityWindow();
checkSpatialWindows();
checkMarginSamples();
checkTrialBoundaries();
checkWignerScales();
const browser = await chromium.launch({
  executablePath: process.env.CHROME_BIN || undefined,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
try {
  const page = await browser.newPage({ locale: 'en-US', viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  const network = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => { if (/^https?:/.test(req.url())) network.push(req.url()); });
  await page.context().setOffline(true);
  await page.goto(new URL('../OneDimSchroedinger.html', import.meta.url).href);
  const primary = page.locator('#primary');
  await primary.locator('svg').waitFor();
  await primary.evaluate(plot=>{plot.playback.pause();plot.playback.seek(0);});
  assert.equal(await page.locator('#comparison').count(), 0);
  assert.equal(await page.locator('schroedinger-widget').count(), 1);
  assert.equal(await page.locator('superposition-widget').count(), 1);
  await page.waitForSelector('potential-selector [role=tab][aria-selected=true]');
  const geometry = await page.evaluate(() => {
    const box = s => document.querySelector('potential-selector').shadowRoot.querySelector(s).getBoundingClientRect();
    const heading = document.querySelector('h1'), caption = document.querySelector('#primary').shadowRoot.querySelector('figcaption');
    const centers = [...caption.children].map(node=>{const r=node.getBoundingClientRect();return r.top+r.height/2;});
    return [heading.clientHeight / parseFloat(getComputedStyle(heading).lineHeight),Math.max(...centers)-Math.min(...centers),
      Math.abs(box('[role=tablist]').left - box('[role=tab]').left)];
  });
  assert.ok(geometry[0] < 1.1 && geometry[1] < 1.1 && geometry[2] < 5, String(geometry));
  assert.equal(await page.locator('math').first().evaluate(el => el.namespaceURI), 'http://www.w3.org/1998/Math/MathML');
  if (process.argv.includes('--snapshot')) {
    await primary.scrollIntoViewIfNeeded();
    await primary.screenshot({path: fileURLToPath(new URL('freehand.png', import.meta.url))});
  }
  await checkAppearance(page, primary);
  const compare = await mountFixedLevelPlot(page);
  assert.ok(await compare.locator('.grid line').count());
  await compare.evaluate(el => {
    el.setAttribute('grid', '');
    el.removeAttribute('grid');
    el.grid = false;
  });
  assert.equal(await compare.evaluate(el => el.grid), true);
  assert.ok(await compare.locator('.grid line').count());
  assert.match(await compare.evaluate(el => el.toTikz()), /\\draw\[grid\]/);
  assert.ok(await primary.locator('.grid line').count());
  await checkAxesUI(page, primary, compare);
  const realPath = () => primary.locator('polyline.selected:not(.density)');
  const densityPath = () => primary.locator('polyline.selected.density');
  const initialReal = await realPath().getAttribute('points');
  const realBox = page.locator('input[type=checkbox][name=display][value=real]');
  const densityBox = page.locator('input[type=checkbox][name=display][value=density]');
  assert.ok(await realBox.isChecked() && await realBox.isEnabled());
  await realBox.press('Space');
  assert.ok(await densityBox.isChecked() && !await realBox.isChecked());
  assert.equal(await primary.getAttribute('view'),'density');
  await densityBox.uncheck();
  assert.ok(await realBox.isChecked() && !await densityBox.isChecked());
  assert.equal(await primary.getAttribute('view'),'real');
  await densityBox.check();
  assert.equal(await primary.getAttribute('view'), 'real density');
  assert.equal(await realPath().getAttribute('points'), initialReal);
  const density = await densityPath().getAttribute('points');
  assert.notEqual(density, initialReal);
  assert.ok(await densityPath().getAttribute('stroke-dasharray'));
  await realBox.uncheck();
  assert.ok(await densityBox.isChecked() && await densityBox.isEnabled());
  assert.equal(await realPath().count(), 0);
  assert.equal(await densityPath().getAttribute('points'), density);
  await realBox.check();
  await page.locator('button[name=play][aria-pressed=false]').click();
  await page.waitForFunction(old => document.querySelector('#primary').shadowRoot.querySelector('.selected:not(.density)').getAttribute('points') !== old, initialReal);
  assert.equal(await densityPath().getAttribute('points'), density);
  await page.locator('button[name=play][aria-pressed=true]').click();
  const energyField = page.locator('#selection input[name=energy]');
  const trialEnergy = await energyField.inputValue();
  await primary.evaluate(p => { p.level = 1; });
  await page.locator('#custom-energy[open] > summary').click();
  await page.locator('#primary[bound-only]').waitFor();
  assert.equal(await page.locator('#selection input[name=sweep]').isDisabled(), true);
  assert.equal(await primary.locator('polyline.selected,polyline.incident,polyline.reflected,polyline.energy,[data-handle=energy]').count(), 0);
  assert.ok(await primary.locator('polyline.eigen.density').count());
  assert.ok(await primary.locator('polyline.eigen:not(.density)').count());
  assert.equal(await primary.locator('figcaption .readout').innerText(),'');
  assert.deepEqual(await primary.locator('figcaption .legend li').allTextContents(),['Potential','Bound states','Real part','Density']);
  assert.equal(await compare.locator('polyline.selected').count(), 1);
  const boundTikz = await primary.evaluate(el => el.toTikz());
  assert.ok(boundTikz.includes('\\draw[eigenDensity]') && !/\\draw\[(?:selected|energy|incident|reflected)/.test(boundTikz));
  await page.locator('#custom-energy:not([open]) > summary').click();
  await page.locator('#primary:not([bound-only])').waitFor();
  assert.equal(await primary.evaluate(el => el.level), 1);
  await energyField.fill(trialEnergy);
  await energyField.press('Tab');
  assert.equal(await primary.evaluate(p => p.level), 0);
  await densityBox.uncheck();
  const knot = compare.locator('[data-handle="knot-1"]');
  await knot.focus(); await page.keyboard.press('ArrowUp');
  close(await primary.evaluate(el => el.potential.knots[3]), 0.3);
  assert.equal(await compare.evaluate(el => el.potential === document.getElementById('primary').potential), true);
  await knot.focus(); await page.keyboard.press('Delete');
  assert.equal(await primary.locator('[data-handle^="knot-"]').count(), 3);
  const hit = primary.locator('polyline.hit');
  await hit.scrollIntoViewIfNeeded();
  const target = await hit.evaluate(line => {
    const widget=line.getRootNode().host, v=widget.viewport, x=1, y=widget.potential.valueAt(x);
    const svg=line.ownerSVGElement, r=svg.querySelector('clipPath rect').getBBox();
    const pt=new DOMPoint(r.x+r.width*(x-v.xmin)/(v.xmax-v.xmin),r.y+r.height*(v.ymax-y)/(v.ymax-v.ymin))
      .matrixTransform(svg.getScreenCTM());
    return {x:pt.x,y:pt.y,onCurve:line.getRootNode().elementFromPoint(pt.x,pt.y) === line};
  });
  assert.deepEqual(errors, []);
  assert.ok(target.onCurve, 'The rendered potential agrees with the shared model after a knot is removed');
  await page.mouse.click(target.x,target.y);
  await compare.locator('[data-handle="knot-3"]').waitFor();
  assert.equal(await compare.locator('[data-handle^="knot-"]').count(), 4);
  const compiledPen = await primary.locator('polyline.potential').getAttribute('stroke-width');
  const pens = JSON.parse(await readFile(new URL('build/pens.json', import.meta.url), 'utf8'));
  assert.equal(compiledPen, pens.potential['stroke-width']);
  close(Number(compiledPen), 2.8, 0.015);
  await page.locator('potential-selector [role=tab][value="well"]').click();
  const widthField = page.locator('input[name="width"]');
  await widthField.fill('3.2012345');
  await widthField.press('Tab');
  assert.equal(await widthField.inputValue(), '3.20');
  assert.equal(await compare.evaluate(el => el.potential.width), 3.2012345);
  const handle = primary.locator('[data-handle="corner"]');
  await handle.scrollIntoViewIfNeeded();
  const point = await handle.boundingBox();
  await page.mouse.move(point.x + point.width / 2, point.y + point.height / 2);
  await page.mouse.down(); await page.mouse.move(point.x + 26, point.y + 18, { steps: 4 }); await page.mouse.up();
  const draggedWidth = await compare.evaluate(el => el.potential.width);
  assert.notEqual(draggedWidth, 3.2012345);
  assert.notEqual(draggedWidth, Number(draggedWidth.toFixed(2)));
  assert.equal(await widthField.inputValue(), draggedWidth.toFixed(2));
  await widthField.focus();
  await widthField.press('Tab');
  assert.equal(await primary.evaluate(el => el.potential.width), draggedWidth);
  await page.locator('#selection input[name="energy"]').fill('18');
  await page.locator('#selection input[name="energy"]').press('Tab');
  const fine = page.locator('#selection input[name=fine]');
  const limits = await fine.evaluate(el => [Number(el.min), Number(el.max)]);
  close(limits[1] - limits[0], 44 / 20);
  await fine.focus(); await page.keyboard.press('ArrowRight');
  close(await primary.evaluate(el => el.energy), 18.0001, 1e-7);
  assert.deepEqual(await fine.evaluate(el => [Number(el.min), Number(el.max)]), limits);
  await page.locator('#selection input[name="separate"]').check();
  assert.equal(await primary.locator('polyline.incident').count(), 1);
  const pinned = await compare.evaluate(el => el.energy);
  const still = await compare.locator('polyline.selected').getAttribute('points');
  await page.locator('button[name=play][aria-pressed=false]').click();
  const initial = await primary.locator('polyline.incident').getAttribute('points');
  await page.waitForFunction(a => document.querySelector('#primary').shadowRoot.querySelector('polyline.incident').getAttribute('points') !== a, initial);
  close(await compare.evaluate(el => el.energy), pinned);
  assert.equal(await compare.locator('polyline.selected').getAttribute('points'), still);
  const independent = await page.evaluate(() => {
    const a = document.createElement('schroedinger-widget');
    document.body.append(a);
    const p = document.querySelector('#primary').potential;
    const different = a.potential !== p;
    a.potential = p;
    const bound = a.potential === p;
    a.remove(); document.body.append(a);
    const reconnect = a.potential === p;
    a.remove(); return [different, bound, reconnect];
  });
  assert.deepEqual(independent, [true, true, true]);
  await page.locator('button[name=play][aria-pressed=true]').click();
  const tex = await primary.evaluate(el => el.toTikz());
  assert.ok(tex.includes('\\begin{tikzpicture}') && tex.includes('\\draw['));
  await writeFile(new URL('build/verified-picture.tex', import.meta.url), tex);
  await page.setViewportSize({ width: 390, height: 800 });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  assert.deepEqual(errors, []); assert.deepEqual(network, []);
  await checkPotentialSelector(browser);
  await checkAdditionalControls(browser);
  await checkResize(browser,new URL('../OneDimSchroedinger.html',import.meta.url).href);
  await checkInteractionControls(browser);
  await checkMixerUI(browser);
  await checkStateGuide(browser);
  await checkSpectrum(browser);
  await checkLanguages(browser);
  await checkTypesetting(browser);
  await checkPotentialCloud(browser);
  await checkPlotFades(browser);
  await checkPlanckDisplay(browser);
  await checkDensityNavigation(browser);
  await checkSpatialNavigation(browser);
  await checkWignerColors(browser);
  await checkSidebar(browser);
  await checkObserverUI(browser);
  await checkTrackpad(browser);
  await checkSpectralUI(browser);
  await checkOrbitalUI(browser);
  console.log('Verified offline HTML, MathML, pointer and keyboard edits, independent energies, animation and shared potential.');
} finally { await browser.close(); }
