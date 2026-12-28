import assert from 'node:assert/strict';

// Chrome applies a native touch pinch on the compositor after touchEnd.
export async function restorePageScale(page, touch) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await touch.send('Emulation.setPageScaleFactor', {pageScaleFactor:1});
  await page.waitForFunction(()=>visualViewport.scale===1);
}

export async function scrollPlot(page, dx, dy) {
  const y = await page.evaluate(() => scrollY);
  await page.mouse.down();
  try {
    await page.mouse.wheel(dx, dy);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  } finally { await page.mouse.up(); }
  assert.equal(await page.evaluate(() => scrollY), y);
}

export async function checkPageGestures(plot) {
  const result = await plot.evaluate(el => {
    const r = el.getBoundingClientRect();
    const p = {clientX:r.x+r.width/2, clientY:r.y+r.height/2};
    const events = [
      ...[{deltaY:-100},{deltaX:3.5,deltaY:5.5},{ctrlKey:true,deltaY:-20}].map(delta =>
        new WheelEvent('wheel',{...p,...delta,bubbles:true,cancelable:true})),
      ...['gesturestart','gesturechange','gestureend'].map(type =>
        Object.assign(new Event(type,{cancelable:true}),p,{scale:type==='gesturestart' ? 1 : 2}))
    ];
    return [getComputedStyle(el).touchAction, events.filter(event=>!el.dispatchEvent(event)).map(e=>e.type)];
  });
  assert.deepEqual(result, ['auto',[]]);
}

export async function mountFixedLevelPlot(page) {
  await page.evaluate(() => {
    const plot = document.createElement('schroedinger-widget');
    plot.id = 'test-fixed-level';
    plot.setAttribute('potential-id', document.getElementById('primary').getAttribute('potential-id'));
    plot.setAttribute('view', 'density');
    plot.setAttribute('level', '1');
    document.querySelector('.experiment').after(plot);
  });
  const plot = page.locator('#test-fixed-level');
  await plot.locator('polyline.selected.density').waitFor();
  return plot;
}

export async function showQuantumView(widget, view) {
  const overview = widget.locator('[data-action=overview]');
  const pane = widget.locator('[data-view="'+view+'"]');
  if (await overview.isVisible()) {
    if (await pane.isVisible()) return;
    await overview.click();
  }
  if (view !== 'all') await pane.locator('[data-action=maximize]').click();
}

export async function showQuantumNavigation(widget, open) {
  const more = widget.locator('figcaption button.more');
  if ((await more.getAttribute('aria-expanded') === 'true') !== open) await more.click();
}

export async function showWavefunctionDetails(page) {
  const panel=page.locator('#evolving .evolving');
  await panel.waitFor();
  const more=panel.locator('[data-action=details][aria-expanded=false]');
  if (await more.count()) await more.click();
}
