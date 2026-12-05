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
