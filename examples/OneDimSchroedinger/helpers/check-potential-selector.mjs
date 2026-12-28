import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

export async function checkPotentialSelector(browser) {
  const context = await browser.newContext({locale:'en', viewport:{width:1250,height:850}});
  try {
    await context.setOffline(true);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    // Load only the public widget bundle. A host page need not run the demo controller.
    await page.setContent('<html lang="en"><potential-selector id="a" potential-id="lab" for="wave"></potential-selector>' +
      '<potential-selector id="b" potential-id="lab" lang="de"></potential-selector>' +
      '<schroedinger-widget id="wave" potential-id="lab"></schroedinger-widget><potential-selector id="c"></potential-selector>');
    await page.addScriptTag({path:fileURLToPath(new URL('dist/schroedinger-widget.js', import.meta.url))});
    const a=page.locator('#a'), b=page.locator('#b'), c=page.locator('#c'), wave=page.locator('#wave');
    const active = s => s.getByRole('tab', {selected:true});
    const tab = (s,kind) => s.locator('[role=tab][value='+kind+']');
    const field = (s,name) => s.locator('input[name='+name+']');
    assert.equal(await a.getByRole('tab').count(),9);
    assert.equal(await active(a).getAttribute('value'),'freehand');
    assert.equal(await active(b).innerText(),'Freihand');
    assert.equal(await a.getByRole('slider').count(),4);
    assert.equal(await a.getByRole('combobox').count(),1);
    for (const selector of [a,b,c]) {
      assert.equal(await selector.getByRole('checkbox').count(),0);
      assert.ok(await selector.evaluate(el=>el.potential.radial));
    }
    const guide = a.locator('details.potential-guide'), toggle = guide.locator('summary');
    assert.equal(await toggle.innerText(),'About this potential');
    assert.ok(await guide.evaluate(el=>el.open));
    assert.ok(await a.locator('#description p').first().isVisible());
    await toggle.press('Space');
    assert.ok(await a.locator('#description').isHidden());
    assert.ok(await b.locator('#description p').first().isVisible());
    await toggle.press('Space');
    assert.ok(await guide.evaluate(el=>el.open));
    assert.equal(await a.locator('#description p').first().isVisible(),true);
    assert.equal(await a.locator('#description h2').count(),0);
    await active(a).press('End');
    assert.equal(await field(a,'radial').count(),0);
    assert.equal(await active(a).getAttribute('value'),'mie');
    assert.equal(await active(b).getAttribute('value'),'mie');
    assert.equal(await active(c).getAttribute('value'),'freehand');
    assert.equal(await a.getByRole('slider').count(),3);
    assert.equal(await a.getByRole('spinbutton').count(),5);
    assert.equal(await a.locator('[type=range]:is([data-parameter=repulsion],[data-parameter=attraction])').count(),0);
    for (const [name,heading,symbol] of [['repulsion','Repulsive exp.','n'],['attraction','Attractive exp.','m']]) {
      const labels=a.locator('label[for='+name+']');
      assert.equal(await labels.first().innerText(),heading);
      assert.equal(await labels.last().locator('mi').textContent(),symbol);
      assert.equal(await labels.last().locator('mo').textContent(),'=');
      await labels.last().locator('math').click();
      assert.ok(await field(a,name).evaluate(input=>input.matches(':focus')));
    }
    await field(a,'attraction').fill('7.4');
    await field(a,'attraction').press('Enter');
    assert.equal(await field(b,'attraction').inputValue(),'7.40');
    assert.equal(await field(a,'repulsion').getAttribute('min'),'7.5');
    await wave.evaluate(el=>{el.energy=3.25; el.potential.setNumber('equilibrium',2.4567);});
    assert.equal(await field(a,'equilibrium').inputValue(),'2.46');
    await active(a).press('ArrowRight');
    assert.equal(await active(a).getAttribute('value'),'freehand');
    await active(a).press('ArrowLeft');
    assert.equal(await wave.evaluate(el=>el.energy),3.25);
    assert.equal(await field(a,'attraction').inputValue(),'7.40');
    await active(a).press('Home');
    assert.equal(await a.getByRole('checkbox').count(),0);
    assert.ok(await b.evaluate(el=>el.potential.radial));
    await a.getByRole('combobox').selectOption('steps');
    assert.equal(await b.getByRole('combobox').inputValue(),'steps');
    const slider = a.locator('input[data-parameter=width]');
    await slider.press('ArrowLeft');
    assert.equal(await field(b,'width').inputValue(),'4.49');

    for (const width of [1250,720,320,240]) {
      await page.setViewportSize({width,height:850});
      for (const kind of ['freehand','mie']) {
        await tab(a,kind).click();
        const layout = await a.evaluate(el=>{
          const root=el.shadowRoot, box=node=>node.getBoundingClientRect();
          const bar=box(root.querySelector('[role=tablist]')), active=box(root.querySelector('[aria-selected=true]'));
          const panel=box(root.querySelector('[role=tabpanel]')), summary=root.querySelector('summary'), toggle=box(summary);
          const controls=[...root.querySelectorAll('.parameter')];
          const sliders=[...root.querySelectorAll('input[type=range]')].map(box);
          const exponents=['repulsion','attraction'].map(name=>root.getElementById(name)).filter(Boolean);
          const measure=document.createElement('canvas').getContext('2d');
          return {
            pageFits: document.documentElement.scrollWidth <= innerWidth,
            activeInStrip: active.left >= bar.left-1 && active.right <= bar.right+1,
            disclosureBelow: controls.every(control=>box(control).bottom<=toggle.top) &&
              Math.abs(toggle.left-box(controls[0]).left)<1 && toggle.right<=panel.right &&
              getComputedStyle(summary).display==='list-item',
            numberCapacity: [...root.querySelectorAll('input[type=number]')].every(input=>{
              const style=getComputedStyle(input);
              measure.font=style.fontSize+' '+style.fontFamily;
              return input.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)>=measure.measureText('1234.56').width+15;
            }),
            labelsAbove: controls.every(control=>{
              const slider=control.querySelector('[type=range]');
              return !slider || [control.querySelector('label'),control.querySelector('[type=number]')]
                .every(node=>box(node).bottom <= box(slider).top+1);
            }),
            descriptionBelow: controls.every(control=>box(control).bottom<=box(root.querySelector('#description')).top),
            onOneLine: controls.every(control=>Math.abs(box(control).top-box(controls[0]).top)<1),
            exponentsTogether: panel.width<=336 || !root.getElementById('repulsion') ||
              Math.abs(box(root.getElementById('repulsion')).top-box(root.getElementById('attraction')).top)<1,
            exponentLayout: exponents.every(input=>{
              const heading=box(input.labels[0]), prefix=box(input.labels[1].querySelector('math')), entry=box(input);
              const field=box(input.closest('.parameter'));
              return heading.bottom <= entry.top+1 && prefix.right <= entry.left && entry.right <= field.right+1 &&
                entry.width >= 3.5*parseFloat(getComputedStyle(input).fontSize) &&
                entry.left-prefix.right < 10 && Math.abs(prefix.top+prefix.height/2-entry.top-entry.height/2)<1 &&
                sliders.every(s=>s.width>=2*entry.width && s.height>=24);
            }),
            fits: controls.every(control=>box(control).right<=panel.right)
          };
        });
        if (width===1250) assert.ok(layout.onOneLine,'Side-by-side controls for '+kind);
        delete layout.onOneLine;
        for (const [part,ok] of Object.entries(layout)) assert.ok(ok, part+' for '+kind+' at '+width);
      }
    }

    await c.evaluate(el=>{ el.potential=document.getElementById('a').potential; });
    assert.equal(await active(c).getAttribute('value'),'mie');
    await c.evaluate(el=>{ el.remove(); document.body.append(el); });
    assert.equal(await active(c).getAttribute('value'),'mie');
    await c.evaluate(el=>{ el.potential=null; el.setAttribute('potential-id','another'); });
    assert.equal(await active(c).getAttribute('value'),'freehand');
    await c.evaluate(el=>{ el.setAttribute('potential-id','lab'); });
    assert.equal(await active(c).getAttribute('value'),'mie');
    assert.deepEqual(errors,[]);
    console.log('Verified standalone potential tabs, keyboard navigation, precision, shared and independent selectors, energy recall and responsive controls.');
  } finally { await context.close(); }
}
