import assert from 'node:assert/strict';

function rgb(hex) {
  return 'rgb(' + hex.match(/../g).map(pair => parseInt(pair, 16)).join(', ') + ')';
}

export async function checkAppearance(page, primary) {
  const preferences = page.locator('.preferences');
  const selector = preferences.getByRole('combobox', { name: 'Color theme', exact: true });
  assert.equal(await preferences.getByRole('combobox', { name: 'Language', exact: true }).count(), 1);
  assert.deepEqual(await preferences.locator(':scope > *').evaluateAll(nodes => nodes.map(n => n.tagName)),
    ['SELECT', 'SELECT']);
  const initialFrame = await primary.evaluate(el => el.toTikz());
  const gridCommand = /^\\draw\[grid\] .+\n/m;
  assert.match(initialFrame, gridCommand);
  for (const [pen,color] of [['selected','1924C7'],['incident','1924C7'],['reflected','A91D6F'],['selectedDensity','AD4920']])
    assert.ok(initialFrame.includes('\\definecolor{ink'+pen+'}{HTML}{'+color+'}'));
  assert.ok(initialFrame.search(gridCommand) < initialFrame.indexOf('\\draw[axis]'));

  const themes = [
    // Theme, color scheme, page, plot paper, potential, selected wave, grid.
    ['monitor', 'dark', '242a35', '333340', '94a8ff', '6ba1ff', '515260'],
    ['projector', 'light', 'e7f0f4', 'ffffff', '183ab2', '1924c7', 'ccd4d9'],
    ['teal-dark', 'dark', '142122', '17282a', '65cbbf', '6ba1ff', '354c4e'],
    ['teal-light', 'light', 'f7f8f4', 'ffffff', '00605d', '1924c7', 'dce5e4'],
  ];
  assert.deepEqual(await selector.locator('option').evaluateAll(options => options.map(o => o.value)),
    themes.map(([theme]) => theme));
  for (const [theme, scheme, background, paper, potential, wave, grid] of themes) {
    await selector.selectOption(theme);
    const colors = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      const bg = el => getComputedStyle(el).backgroundColor;
      const plot = document.getElementById('primary').shadowRoot;
      const inks = [bg(plot.querySelector('figure')), ...['polyline.potential', 'polyline.selected', '.grid line']
        .map(selector => getComputedStyle(plot.querySelector(selector)).stroke)];
      return { theme: document.documentElement.dataset.theme, scheme: root.colorScheme,
        background: root.backgroundColor, inks, legend: getComputedStyle(plot.querySelector('.legend .potential i')).color,
        field: bg(document.querySelector('potential-selector').shadowRoot.querySelector('#mass')), themeField: bg(document.querySelector('#theme')),
        contrast: document.querySelector('#packets').getAttribute('contrast') };
    });
    assert.deepEqual(colors.inks, [paper, potential, wave, grid].map(rgb));
    assert.deepEqual([colors.theme, colors.scheme, colors.background, colors.legend, colors.contrast],
      [theme, scheme, rgb(background), rgb(potential), scheme === 'light' ? 'high' : 'low']);
    assert.equal(colors.field, colors.themeField);
    assert.match(await primary.evaluate(el => el.toTikz()), gridCommand);
  }

  await selector.selectOption('monitor');
  assert.equal(await primary.locator('.grid line').first().evaluate(el => getComputedStyle(el).pointerEvents), 'none');
  assert.equal(await primary.evaluate(el => el.toTikz()), initialFrame);
  await checkWaveSynchronization(page,primary,selector,themes);
  console.log('Verified the two preference controls and permanent grid lines in all four palettes and TikZ exports.');
}

async function checkWaveSynchronization(page,primary,selector,themes) {
  for (const [theme,scheme] of themes) {
    await selector.selectOption(theme);
    const wave=await primary.locator('polyline.selected:not(.density)').first().evaluate(el=>getComputedStyle(el).stroke);
    const viewer = page.locator('#packets');
    const wire = viewer.locator('[data-view=scatter3d]');
    const stationary = page.locator('#selection [name=separate]'), spatial = wire.locator('[type=checkbox]');
    await stationary.check();
    await wire.scrollIntoViewIfNeeded();
    await wire.locator('.traces .trace').first().waitFor();
    assert.ok(await spatial.isChecked());
    const swatches = await wire.locator('.traces .trace').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).color));
    const strokes = await primary.evaluate(el=>['incident','reflected'].map(part=>
      getComputedStyle(el.shadowRoot.querySelector('polyline.'+part)).stroke));
    assert.deepEqual(strokes,swatches);
    assert.deepEqual(strokes,[wave,rgb(scheme==='light' ? 'a91d6f' : 'ff8fc2')]);
    const accent = box=>box.evaluate(el=>getComputedStyle(el).accentColor);
    assert.equal(await accent(stationary),await accent(spatial));
    assert.equal(await accent(spatial),strokes[1]);
    await spatial.uncheck();
    await primary.locator('polyline.selected').first().waitFor();
    assert.ok(!await stationary.isChecked());
  }
  await selector.selectOption('monitor');
  const energy=await primary.evaluate(el=>el.energy);
  await primary.evaluate(el=>el.energy=el.potential.maximumValue+1);
  const complement=page.locator('#packets [data-view=scatter3d]').getByRole('checkbox',{name:'Separate the complementary wave'});
  await complement.check();
  const stationary=page.locator('#selection [name=separate]');
  assert.ok(await stationary.isChecked());
  await primary.locator('.legend .complementary').waitFor({state:'attached'});
  await stationary.uncheck();
  assert.ok(!await complement.isChecked());
  await primary.evaluate((el,e)=>el.energy=e,energy);
}
