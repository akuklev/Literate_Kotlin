import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

async function checkViewFormulas(page) {
  // Measure the same ψ relative to its label, including when the options wrap.
  const offsets = await page.locator('.modes label:has(math)').evaluateAll(labels => labels.map(label => {
    const psi = [...label.querySelectorAll('mi')].find(token => token.textContent === 'ψ');
    return psi.getBoundingClientRect().top - label.querySelector('[data-text]').getBoundingClientRect().top;
  }));
  assert.equal(offsets.length, 2);
  const difference = Math.abs(offsets[0] - offsets[1]);
  assert.ok(difference < .25, 'Real-part and density baselines differ by ' + difference + ' CSS pixels');
  const endGap=await page.locator('.modes').evaluate(group=>
    group.getBoundingClientRect().right-group.querySelector('input[value=density]').labels[0].getBoundingClientRect().right);
  assert.ok(Math.abs(endGap)<1,'Density is aligned with the right edge of the View controls');
}

// Compare the occupied space and semantic text with Pandoc's unadorned output.
async function checkFractionLayout(math) {
  const tex = await math.locator('annotation[encoding="application/x-tex"]').textContent();
  const html = execFileSync('pandoc', ['--from=latex','--to=html5','--mathml','--wrap=none'],
    {input:'\\(' + tex + '\\)', encoding:'utf8'});
  const [actual, plain] = await math.evaluate((node, source) => {
    const box = document.createElement('div'), template = document.createElement('template');
    template.innerHTML = source;
    const original = template.content.querySelector('math'), copy = node.cloneNode(true);
    // Compare fraction spacing at equal exponent widths. The inverse-unit test measures the compact minus separately.
    for (const padding of copy.querySelectorAll('msup > :last-child mpadded')) {
      const sign=padding.firstElementChild;
      if (sign?.textContent==='−') {
        sign.removeAttribute('style');
        padding.replaceWith(sign);
      }
    }
    original.dataset.equation = node.dataset.equation;
    box.style.cssText = 'position:fixed;visibility:hidden;white-space:nowrap';
    box.append(copy, original);
    node.parentElement.append(box);
    const result = [copy, original].map(root => {
      const {width,height} = root.getBoundingClientRect();
      const fences = [...root.querySelectorAll('mo[stretchy=true]')].map(e=>e.getBoundingClientRect().height);
      for (const hidden of root.querySelectorAll('[aria-hidden=true]')) hidden.remove();
      return {metrics:[width,height,...fences], text:root.textContent};
    });
    box.remove();
    return result;
  }, html);
  assert.equal(actual.text, plain.text);
  assert.equal(actual.metrics.length, plain.metrics.length);
  actual.metrics.forEach((value,i)=>assert.ok(Math.abs(value-plain.metrics[i])<.25,
    'Operator spacing or fence size changed: '+actual.metrics+' / '+plain.metrics));
}

// DOM rectangles describe the glyph boxes. To check the visible math axis,
// measure the painted strokes in a screenshot of the native MathML.
async function checkPaintedAxis(math) {
  await math.scrollIntoViewIfNeeded();
  const geometry = await math.evaluate(root => {
    const rect = root.getBoundingClientRect();
    const relative = element => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      return { x: left - rect.left, width: right - left, middle: (top + bottom) / 2 - rect.top };
    };
    const signs = [...root.querySelectorAll('mi,mo')].filter(n => ['−','+'].includes(n.textContent) &&
      !n.closest('msup,msub,mfrac,[aria-hidden="true"]'));
    const bars = [...root.querySelectorAll('mfrac')].filter(n => !n.closest('[aria-hidden="true"]'));
    const surface = root.closest('.selector') ?? document.documentElement;
    return { signs: signs.map(n => ({...relative(n), symbol:n.textContent})), bars: bars.map(relative),
      background: Number(getComputedStyle(surface).backgroundColor.match(/\d+/)[0]) };
  });
  assert.ok(geometry.bars.length && geometry.signs.length, 'Expected a fraction and a sign on the same axis');
  const image = (await math.screenshot()).toString('base64');
  const {centers,stems} = await math.page().evaluate(async ({ image, geometry }) => {
    const bitmap = new Image();
    bitmap.src = 'data:image/png;base64,' + image;
    await bitmap.decode();
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const scale = window.devicePixelRatio;
    const inkAt = (x,y) => Math.abs(pixels[4*(y*canvas.width+x)] - geometry.background);
    function center(stroke, near) {
      const left = Math.ceil((stroke.x + .25 * stroke.width) * scale);
      const right = Math.floor((stroke.x + .75 * stroke.width) * scale);
      const bands = [];
      for (let y = Math.max(0, Math.floor(near - 8 * scale)); y < Math.min(canvas.height, near + 8 * scale); y++) {
        let ink = 255;
        for (let x = left; x <= right; x++) ink = Math.min(ink, inkAt(x,y));
        if (ink <= 8) continue;
        if (!bands.length || bands.at(-1).end < y-1) bands.push({end:y, sum:0, weight:0});
        const band = bands.at(-1);
        band.end = y;
        band.sum += (y+.5)*ink;
        band.weight += ink;
      }
      return bands.map(b=>b.sum/b.weight).sort((a,b)=>Math.abs(a-near)-Math.abs(b-near))[0];
    }
    const reference = center(geometry.signs[0], geometry.signs[0].middle*scale);
    const centers = [...geometry.signs,...geometry.bars].map(stroke => center(stroke,reference));
    const stems = geometry.signs.filter(sign=>sign.symbol==='+').every(sign=>{
      const left=Math.ceil((sign.x+.3*sign.width)*scale), right=Math.floor((sign.x+.7*sign.width)*scale);
      return [-1,1].every(direction=>{
        const y=Math.floor(reference + direction*.23*sign.width*scale);
        for (let x=left;x<=right;x++) if (inkAt(x,y)>30) return true;
        return false;
      });
    });
    return {centers, stems};
  }, { image, geometry });
  const spread=Math.max(...centers)-Math.min(...centers);
  assert.ok(spread<.2, (await math.getAttribute('data-equation'))+' horizontal strokes disagree in device pixels: '+centers);
  assert.ok(stems,'The plus sign has a visible stem above and below its crossbar');
}

export async function checkTypesetting(browser) {
  const page = await browser.newPage({ locale: 'en-US', deviceScaleFactor: 2, viewport: { width: 1250, height: 940 } });
  try {
    await page.context().setOffline(true);
    await page.goto(new URL('../OneDimSchroedinger.html', import.meta.url).href);
    const realPart = page.locator('.modes math[data-equation=real-part] semantics > mrow');
    const wavePane = page.locator('#packets [data-view=scatter3d]');
    await wavePane.scrollIntoViewIfNeeded();
    const realAxis = wavePane.locator('[data-axis=z][data-label=title] math');
    assert.equal(await realPart.innerHTML(), await realAxis.locator('semantics > mrow').innerHTML(),
      'ℜψ spacing matches the complex-wave axis');
    assert.ok(await page.locator('potential-selector details.potential-guide').evaluate(el=>el.open));
    const weight = await page.locator('#primary figcaption .readout').evaluate(el => getComputedStyle(el).fontWeight);
    assert.ok(Number(weight) < 400);
    await page.locator('potential-selector [role=tab][value=morse]').click();
    const inverse = page.locator('#inverseRange-label math');
    const exponentOffset = await inverse.evaluate(math => {
      const row=document.createElement('span');
      row.style.cssText='position:absolute;visibility:hidden;white-space:nowrap';
      math.after(row);
      const angstrom=math.cloneNode(true), ordinary=math.cloneNode(true);
      const a=document.createElementNS(math.namespaceURI,'mi');
      a.setAttribute('mathvariant','normal'); a.textContent='A';
      ordinary.querySelector('msup').firstElementChild.replaceWith(a);
      row.append(angstrom,ordinary);
      const top=m=>m.querySelector('msup').lastElementChild.getBoundingClientRect().top;
      const diff=top(angstrom)-top(ordinary);
      row.remove(); return diff;
    });
    assert.ok(Math.abs(exponentOffset)<.25, 'Ring raised the inverse-unit exponent by '+exponentOffset+' px');
    assert.match(await page.locator('#inverseRange-label').textContent(),/β,\u00a0/);
    assert.match(await page.locator('#equilibrium-label').textContent(),/rₑ,\u00a0Å/);
    const minusWidth=await inverse.evaluate(math=>{
      const minus=math.querySelector('msup > :last-child mpadded > :is(mi,mo)');
      const compact=minus.getBoundingClientRect().width;
      const transform=minus.style.transform;
      minus.style.transform='none';
      const full=minus.getBoundingClientRect().width;
      minus.style.transform=transform;
      return compact/full;
    });
    assert.ok(Math.abs(minusWidth-.625)<.02);
    const fonts = await page.evaluate(async () => (await document.fonts.load('22px "STIX Two Math Web"')).map(font => font.status));
    assert.deepEqual(fonts, ['loaded']);
    assert.equal(await page.locator('.modes math[data-equation=real-part] mi').first().textContent(), 'ℜ');
    assert.equal(await page.locator('.modes math[data-equation=density] msup > mrow').textContent(), '|ψ|');
    await checkViewFormulas(page);
    await page.locator('potential-selector [role=tab][value=coulomb]').click();
    const stationary = page.locator('math[data-equation=stationary]');
    const sizes = await stationary.evaluate(math => {
      const size = element => parseFloat(getComputedStyle(element).fontSize);
      const fences = [...math.querySelectorAll('mo')].filter(op => '()'.includes(op.textContent));
      const [first, second] = [...math.querySelectorAll('mfrac')].filter(f=>!f.closest('[aria-hidden="true"]')).map(f => f.getBoundingClientRect());
      return { prose: size(math.parentElement), inline: size(document.querySelector('#introduction p > math:not([data-equation])')),
        equation: size(math), gap: second.left - first.right,
        fences: fences.map(f => [f.textContent, f.getAttribute('form'), f.getAttribute('stretchy')]) };
    });
    assert.ok(sizes.equation > sizes.inline && sizes.inline > sizes.prose);
    assert.ok(sizes.gap >= .15 * sizes.equation);
    assert.deepEqual(sizes.fences, [['(', 'prefix', 'false'], [')', 'postfix', 'false']]);
    await checkFractionLayout(stationary);
    await checkFractionLayout(page.locator('math[data-equation=coulomb]'));
    for (const theme of ['monitor', 'projector', 'teal-light', 'teal-dark']) {
      await page.locator('#theme').selectOption(theme);
      for (const id of ['stationary', 'coulomb']) await checkPaintedAxis(page.locator('math[data-equation=' + id + ']'));
    }
    for (const kind of ['mie','yukawa']) {
      await page.locator('potential-selector [role=tab][value='+kind+']').click();
      const equation = page.locator('math[data-equation='+kind+']');
      await checkPaintedAxis(equation);
      await checkFractionLayout(equation);
    }
    await page.setViewportSize({ width: 360, height: 800 });
    for (const language of ['en', 'de', 'ru']) {
      await page.locator('#language').selectOption(language);
      await checkViewFormulas(page);
      for (const kind of ['box', 'wall', 'well', 'oscillator', 'coulomb']) {
        await page.locator('potential-selector [role=tab][value=' + kind + ']').click();
        const fits = await page.locator('#introduction math, #description math, .modes math').evaluateAll(formulas =>
          formulas.filter(formula=>!formula.closest('[aria-hidden="true"]')).every(formula => {
            const box = formula.getBoundingClientRect();
            return box.left >= 0 && box.right <= innerWidth && formula.querySelector('annotation[encoding="application/x-tex"]');
          }));
        assert.ok(fits, language + '/' + kind + ' MathML on a narrow screen');
      }
    }
  } finally { await page.context().close(); }
  for (const deviceScaleFactor of [1,1.5,3]) {
    const context=await browser.newContext({locale:'en-US',deviceScaleFactor,viewport:{width:1250,height:940}});
    try {
      const page=await context.newPage();
      await context.setOffline(true);
      await page.goto(new URL('../OneDimSchroedinger.html',import.meta.url).href);
      await page.evaluate(()=>document.fonts.ready);
      for (const zoom of [.8,1,1.25,1.5]) {
        await page.evaluate(scale=>document.documentElement.style.zoom=scale,zoom);
        await checkPaintedAxis(page.locator('math[data-equation=stationary]'));
      }
    } finally {await context.close();}
  }
  console.log('Verified painted plus, minus and fraction alignment across zoom, pixel densities and themes, native MathML, fence spacing and mobile formulas.');
}
