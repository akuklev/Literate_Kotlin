import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { copyFile, mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { createWidget, curveFrame } from './build/js/hilbert.mjs';

// Decode a base-four Hilbert index independently of the four-quadrant recursion.
function cellAt(index, side) {
  let x = 0, y = 0;
  for (let scale = 1; scale < side; scale *= 2) {
    const right = (index >> 1) & 1;
    const up = (index ^ right) & 1;
    if (!up) {
      if (right) [x, y] = [scale - 1 - x, scale - 1 - y];
      [x, y] = [y, x];
    }
    x += scale * right;
    y += scale * up;
    index >>= 2;
  }
  return [(x + 0.5) / side, 1 - (y + 0.5) / side];
}

const model = createWidget();
const field = model.attribute('order');
const reads = [];
const body = model.render(dependency => reads.push(dependency));
const [row, caption] = body.children;
const [slider, canvas] = row.children;
const title = n => 'Hilbert curve of the order ' + n;
assert.equal(reads.length, 3);  // Slider value, drawing closure and caption.
assert.ok(reads.every(dependency => dependency === field));
assert.deepEqual([body.kind, row.kind, slider.kind, canvas.kind, caption.kind],
                 ['column', 'row', 'slider', 'canvas', 'text']);
assert.deepEqual([field.minimum, field.initial, field.maximum], [1, 3, 9]);
assert.deepEqual([slider.minimum, slider.value, slider.maximum], [1, 3, 9]);
assert.equal(canvas.frame.width, curveFrame(slider.value).width);
assert.equal(canvas.frame.ink, 'var(--hilbert-ink, green)');
assert.equal(curveFrame(1, 'tomato').ink, 'tomato');
assert.equal(caption.text, title(slider.value));
let notifications = 0;
const unsubscribe = field.subscribe(() => notifications++);
slider.onValueChange(6);
assert.equal(field.read(), 6);
field.update(n => n + 1);
const [updatedRow, updatedText] = model.render(() => {}).children;
assert.equal(updatedRow.children[0].value, 7);
assert.equal(updatedRow.children[1].frame.path, curveFrame(7).path);
assert.equal(updatedText.text, title(7));
assert.equal(canvas.frame.path, curveFrame(3).path);  // The first picture keeps its geometry.
unsubscribe();
slider.onValueChange(-1);
assert.equal(field.read(), 1);
slider.onValueChange(10);
assert.equal(field.read(), 9);
field.update(() => field.initial);
assert.equal(notifications, 2);

// Check every centre, retaining only a digest for the browser comparison.
const frames = [];
for (let n = field.minimum; n <= field.maximum; n++) {
  const side = 2 ** n;
  const { path, clip, cap, width, maskImage, maskComposite } = curveFrame(n);
  assert.equal(clip, 'M0 0L1 0L1 1L0 1Z');
  assert.equal(cap, 'round');
  assert.equal(width, n <= 4 ? 1 / 48 : 1 / (3 * side));
  assert.equal(maskComposite, 'intersect');
  const angles = [...maskImage.matchAll(/(-?\d+)deg in oklab/g)].map(([, angle]) => Number(angle));
  assert.deepEqual(angles, [45, -45]);
  const stops = [...maskImage.matchAll(/\/ ([\d.]+)\) ([\d.e+-]+)%/g)]
    .map(([, alpha, percent]) => [Number(alpha), Number(percent)]);
  const radius = width / 2;
  const expectedStops = [[0, 100 * radius], [1, 100 * (0.5 / side - radius / Math.SQRT2)]];
  assert.equal(stops.length, 4);
  for (const [i, [alpha, percent]] of stops.entries()) {
    const [expectedAlpha, expectedPercent] = expectedStops[i % 2];
    assert.equal(alpha, expectedAlpha);
    assert.ok(Math.abs(percent - expectedPercent) < 1e-12);
  }
  assert.match(path, /^M[^MZ]*$/);
  let i = 0;
  for (const [, x, y] of path.matchAll(/[ML]([^ML ]+) ([^ML ]+)/g)) {
    let expected;
    if (i === 0) expected = [width / 2, 1 - width / 2];
    else if (i === side ** 2 + 1) expected = [1 - width / 2, 1 - width / 2];
    else expected = cellAt(i - 1, side);
    assert.equal(Number(x), expected[0]);
    assert.equal(Number(y), expected[1]);
    i++;
  }
  assert.equal(i, side ** 2 + 2);
  frames[n] = { width, digest: createHash('sha256').update(path).digest('hex') };
}

function pathDigest(path) {
  return path.evaluate(async p => {
    const bytes = new TextEncoder().encode(p.getAttribute('d'));
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    return Array.from(hash, b => b.toString(16).padStart(2, '0')).join('');
  });
}

// Order one has long laces. Sample their centre lines against the actual paper and ink.
async function checkLacePixels(page, host) {
  const svg = host.locator('svg');
  const [mask, composite, mode] = await svg.evaluate(el => {
    const style = getComputedStyle(el);
    return [style.maskImage, style.maskComposite, style.maskMode];
  });
  assert.equal((mask.match(/linear-gradient\(/g) ?? []).length, 2);
  assert.ok(composite.split(',').every(value => value.trim() === 'intersect'));
  assert.ok(mode.split(',').every(value => value.trim() === 'alpha'));
  const pixels = await page.evaluate(async encoded => {
    const bytes = Uint8Array.from(atob(encoded), c => c.charCodeAt(0));
    const image = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const { width, height } = image;
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    image.close();
    const at = (x, y) => [...context.getImageData(x, y, 1, 1).data].slice(0, 3);
    const paper = at(width / 2, height / 2), ink = at(width / 2, height / 4);
    const distances = [0.005, 0.07, 0.13, 0.19, 0.25];
    const x = distances.map(t => Math.floor(width * t));
    return { paper, ink, left: x.map(d => at(d, height - 1 - d)),
             right: x.map(d => at(width - 1 - d, height - 1 - d)) };
  }, (await svg.screenshot()).toString('base64'));
  const contrast = pixels.ink.map((c, i) => Math.abs(c - pixels.paper[i]));
  const channel = contrast.indexOf(Math.max(...contrast));
  assert.ok(contrast[channel] > 40);
  for (const lace of [pixels.left, pixels.right]) {
    const coverage = lace.map(rgb => (rgb[channel] - pixels.paper[channel]) /
                                     (pixels.ink[channel] - pixels.paper[channel]));
    for (const [i, expected] of [0, 0.25, 0.5, 0.75, 1].entries()) {
      assert.ok(Math.abs(coverage[i] - expected) < 0.06, 'Lace coverage: ' + coverage.join(', '));
    }
  }
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
const directory = await mkdtemp(join(tmpdir(), 'hilbert-preview-'));
try {
  const preview = join(directory, 'hilbertCurve.html');
  await copyFile(new URL('../hilbertCurve.html', import.meta.url), preview);
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  const errors = [], requests = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', request => requests.push(request.url()));
  await page.addInitScript(() => {
    window.beforeDefinition = document.createElement('hilbert-widget');
    window.beforeDefinition.order = 4;
  });
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(preview).href);
  await page.locator('hilbert-widget').getByRole('slider').waitFor();
  assert.equal(await page.title(), 'An interactive Hilbert curve widget');
  await page.evaluate(() => {
    document.querySelector('hilbert-widget').id = 'a';
    const other = document.createElement('hilbert-widget');
    other.id = 'b';
    other.setAttribute('order', '1');
    other.style.cssText = '--hilbert-size: 192px; --hilbert-ink: navy; --hilbert-border: teal';
    document.body.append(other);
  });
  const a = page.locator('#a'), b = page.locator('#b');
  async function checkFrame(host, n) {
    await host.getByRole('img', { name: title(n), exact: true }).waitFor();
    await page.waitForFunction(({ id, n }) => {
      const root = document.getElementById(id).shadowRoot;
      const svg = root.querySelector('svg');
      if (!svg || !svg.animationsPaused()) return false;
      const paths = [...svg.querySelectorAll('path[data-order]')];
      const shown = paths.filter(path => getComputedStyle(path).visibility === 'visible');
      return shown.length === 1 && Number(shown[0].dataset.order) === n && shown[0].hasAttribute('d');
    }, { id: await host.getAttribute('id'), n });
    const path = host.locator('[data-order="' + n + '"]');
    assert.equal(await pathDigest(path), frames[n].digest);
    assert.equal(Number(await path.getAttribute('stroke-width')), frames[n].width);
  }

  await checkFrame(a, 3);
  await checkFrame(b, 1);
  await page.evaluate(() => {
    window.beforeDefinition.id = 'early';
    document.body.append(window.beforeDefinition);
  });
  const early = page.locator('#early');
  await checkFrame(early, 4);
  assert.equal(await early.getAttribute('order'), '4');
  await early.evaluate(el => el.remove());
  assert.equal(await a.getAttribute('order'), '3');
  await b.evaluate(el => el.setAttribute('order', '4'));
  await checkFrame(b, 4);
  assert.equal(await b.getByRole('slider').inputValue(), '4');
  await b.evaluate(el => { el.order = 1; });
  await checkFrame(b, 1);
  const frame = await b.evaluate(host => {
    const panel = getComputedStyle(host.shadowRoot.querySelector('.row'));
    const caption = getComputedStyle(host.shadowRoot.querySelector('p.caption'));
    return {
      padding: [caption.paddingLeft, caption.paddingRight],
      borders: [panel.borderBottom, caption.borderLeft, caption.borderBottom, caption.borderRight],
      captionTop: caption.borderTopWidth,
      corners: [panel.borderTopLeftRadius, panel.borderTopRightRadius,
                caption.borderBottomRightRadius, caption.borderBottomLeftRadius]
    };
  });
  assert.deepEqual(frame.padding, ['10px', '10px']);
  assert.ok(frame.borders.every(edge => edge === '1px solid rgb(0, 128, 128)'));
  assert.equal(frame.captionTop, '0px');
  assert.ok(frame.corners.every(radius => parseFloat(radius) > 0));
  assert.equal(await a.getByRole('radio').count(), 0);
  assert.equal((await a.locator('svg').boundingBox()).width, 384);
  assert.equal((await b.locator('svg').boundingBox()).width, 192);
  const firstCurve = a.locator('[data-order="3"]'), secondCurve = b.locator('[data-order="1"]');
  const stroke = path => path.evaluate(p => getComputedStyle(p).stroke);
  assert.equal(await stroke(firstCurve), 'rgb(0, 128, 0)');
  assert.equal(await stroke(secondCurve), 'rgb(0, 0, 128)');
  await b.evaluate(el => el.style.setProperty('--hilbert-ink', 'rebeccapurple'));
  assert.equal(await stroke(secondCurve), 'rgb(102, 51, 153)');
  assert.equal(await stroke(firstCurve), 'rgb(0, 128, 0)');
  assert.notEqual(await a.locator('clipPath').getAttribute('id'), await b.locator('clipPath').getAttribute('id'));
  await b.evaluate(el => el.style.setProperty('--hilbert-size', '160px'));
  assert.equal((await b.locator('svg').boundingBox()).width, 160);

  const handle = a.getByRole('slider');
  assert.deepEqual(await a.locator('datalist option').evaluateAll(options => options.map(o => Number(o.value))),
                   [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  await a.evaluate(el => { window.commits = []; el.addEventListener('orderchange', e => window.commits.push(e.detail.order)); });
  const rail = await handle.boundingBox();
  await page.mouse.move(rail.x + rail.width / 2, rail.y + rail.height * 0.75);
  await page.mouse.down();
  await page.mouse.move(rail.x + rail.width / 2, rail.y + 2, { steps: 6 });
  assert.equal(await handle.inputValue(), '9');
  await checkFrame(a, 3);
  assert.equal(await a.getAttribute('order'), '3');
  await page.mouse.up();
  await checkFrame(a, 9);
  assert.equal(await a.getAttribute('order'), '9');
  assert.equal(await a.evaluate(el => el.order), 9);
  assert.deepEqual(await page.evaluate(() => window.commits), [9]);

  await handle.press('Home');
  await checkFrame(a, 1);
  await checkLacePixels(page, a);
  await a.evaluate(el => {
    el.style.setProperty('--hilbert-ink', 'oklab(56% 0.13 -0.10 / 65%)');
    el.style.setProperty('--hilbert-paper', 'rgb(24 42 57)');
  });
  await checkLacePixels(page, a);
  await a.evaluate(el => {
    el.style.removeProperty('--hilbert-ink');
    el.style.removeProperty('--hilbert-paper');
  });
  assert.equal(await pathDigest(a.locator('[data-order="9"]')), frames[9].digest);
  await a.evaluate(el => { el.order = 3; });
  await checkFrame(a, 3);
  await a.evaluate(el => { el.order = 6; });
  await checkFrame(a, 6);
  assert.equal(await a.getAttribute('order'), '6');
  await a.evaluate(el => el.setAttribute('order', '10'));
  await checkFrame(a, 9);
  assert.equal(await handle.inputValue(), '9');
  assert.equal(await a.getAttribute('order'), '9');
  await a.evaluate(el => el.setAttribute('order', '-1'));
  await checkFrame(a, 1);
  assert.equal(await handle.inputValue(), '1');
  assert.equal(await a.getAttribute('order'), '1');
  await a.evaluate(el => el.removeAttribute('order'));
  await checkFrame(a, 3);
  assert.equal(await handle.inputValue(), '3');
  assert.equal(await a.evaluate(el => el.order), 3);
  assert.deepEqual(await page.evaluate(() => window.commits), [9, 1]);
  await b.evaluate(async el => {
    el.remove();
    await Promise.resolve();
    el.order = 3;
    document.body.append(el);
  });
  await checkFrame(b, 3);
  await b.evaluate(el => { el.order = 1; });
  await checkFrame(b, 1);

  // The page owns a shared setting. Either the toolbar or a widget can update it.
  await page.evaluate(() => {
    const toolbar = document.createElement('select');
    toolbar.setAttribute('aria-label', 'Shared order');
    for (let n = 1; n <= 9; n++) toolbar.add(new Option(String(n), String(n)));
    document.body.prepend(toolbar);
    const widgets = [...document.querySelectorAll('hilbert-widget')];
    const settings = new EventTarget();
    let order;
    function select(value) {
      if (value === order) return;
      order = value;
      settings.dispatchEvent(new Event('change'));
    }
    settings.addEventListener('change', () => {
      toolbar.value = String(order);
      for (const widget of widgets) widget.order = order;
    });
    toolbar.addEventListener('change', () => select(Number(toolbar.value)));
    window.widgetEvents = [];
    for (const widget of widgets) widget.addEventListener('orderchange', e => {
      window.widgetEvents.push([widget.id, e.detail.order]);
      select(e.detail.order);
    });
    select(3);
  });
  const toolbar = page.getByRole('combobox', { name: 'Shared order' });
  async function checkSharedOrder(n) {
    for (const host of [a, b]) {
      await checkFrame(host, n);
      assert.equal(await host.getByRole('slider').inputValue(), String(n));
      assert.equal(await host.getAttribute('order'), String(n));
    }
    assert.equal(await toolbar.inputValue(), String(n));
  }
  await toolbar.selectOption('4');
  await checkSharedOrder(4);
  assert.deepEqual(await page.evaluate(() => window.widgetEvents), []);
  await b.getByRole('slider').press('ArrowUp');
  await checkSharedOrder(5);
  assert.deepEqual(await page.evaluate(() => window.widgetEvents), [['b', 5]]);
  await page.evaluate(() => {
    document.querySelector('#b').style.removeProperty('--hilbert-ink');
    document.documentElement.style.setProperty('--hilbert-ink', 'maroon');
  });
  for (const host of [a, b]) assert.equal(await stroke(host.locator('[data-order="5"]')), 'rgb(128, 0, 0)');
  await checkSharedOrder(5);

  const manuscript = await readFile(new URL('../hilbertCurve.lkt', import.meta.url), 'utf8');
  const example = manuscript.match(/^~~~html\n([\s\S]*?)\n~~~$/m);
  assert.ok(example, 'Expected the HTML example in the manuscript');
  await page.evaluate(html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    const widget = template.content.querySelector('hilbert-widget');
    widget.id = 'paper-figure';
    document.body.append(widget);
  }, example[1]);
  const figure = page.locator('#paper-figure');
  await checkFrame(figure, 2);
  assert.equal(await stroke(figure.locator('[data-order="2"]')), 'rgb(0, 0, 128)');
  const snapshots = process.argv.includes('--snapshot');
  if (snapshots) await figure.screenshot({ path: 'order-two.png' });

  await figure.evaluate(widget => {
    document.documentElement.style.removeProperty('--hilbert-ink');
    widget.style.removeProperty('--hilbert-ink');
    widget.order = 4;
  });
  await checkFrame(figure, 4);
  assert.equal(await stroke(figure.locator('[data-order="4"]')), 'rgb(0, 128, 0)');
  if (snapshots) {
    // Align the square to whole pixels for the print-resolution crop.
    await page.setViewportSize({ width: 900, height: 900 });
    await figure.evaluate(widget => {
      Object.assign(widget.style, { position: 'fixed', top: '0', left: '0' });
      widget.style.setProperty('--hilbert-size', '768px');
    });
    const surface = figure.locator('svg');
    const box = await surface.boundingBox();
    assert.deepEqual([box.x % 1, box.y % 1, box.width, box.height], [0, 0, 768, 768]);
    await surface.screenshot({ path: 'order-four.png' });
  }

  assert.deepEqual(requests, [pathToFileURL(preview).href]);
  assert.deepEqual(errors, []);
  console.log('Verified orders 1 through 9, all 262,144 centres at order 9, both Oklab fades, and independent and shared widget state offline.');
} finally {
  await browser.close();
  await rm(directory, { recursive: true, force: true });
}
