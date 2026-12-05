import { showWavefunctionDetails } from './check-fixtures.mjs';
import assert from 'node:assert/strict';

export async function checkStateGuide(browser, url=new URL('../OneDimSchroedinger.html',import.meta.url).href) {
  const page=await browser.newPage({locale:'en',viewport:{width:1150,height:850}});
  try {
    await page.context().setOffline(true);
    await page.goto(url);
    const main=page.locator('#primary'), viewer=page.locator('#packets');
    const guide=page.locator('#evolving [data-state-guide]'), pin=page.locator('#evolving [name=pin-level]'), number=page.locator('#evolving [name=bound-level]');
    const modes=page.locator('#evolving fieldset.sources'), choose=s=>modes.locator('[value='+s+']').check();
    const note=name=>guide.locator('[data-note='+name+']').waitFor();
    const trial=async(kind,e,right=false)=>{
      await main.evaluate((p,{kind,e,right})=>{
        p.selectPotential(kind); p.energy=e; p.toggleAttribute('from-right',right);
      },{kind,e,right});
    };
    const grid=async()=>{
      const buttons=await modes.locator('input').evaluateAll(nodes=>nodes.map(el=>{
        const box=el.getBoundingClientRect();return [el.value,box.x,box.y];
      }));
      assert.deepEqual(buttons.map(b=>b[0]),['coherent','selected','packet','custom']);
      for(const [a,b] of [[0,2],[1,3]]) assert.ok(Math.abs(buttons[a][1]-buttons[b][1])<1);
      for(const [a,b] of [[0,1],[2,3]]) assert.ok(Math.abs(buttons[a][2]-buttons[b][2])<1);
      assert.ok(buttons[0][1]<buttons[1][1] && buttons[0][2]<buttons[2][2]);
    };
    const panel=page.locator('#evolving .evolving'), more=panel.locator('[data-action=details]');
    const originalSize=page.viewportSize();
    async function checkCorners(frame, expected) {
      const square=await frame.evaluate(el=>{
        const style=getComputedStyle(el);
        return ['top-left','top-right','bottom-right','bottom-left'].filter(corner=>
          style.getPropertyValue('border-'+corner+'-radius')==='0px');
      });
      assert.deepEqual(square,expected,frame+' square corners');
    }
    async function checkPanel(detailed, desktop) {
      const bounds=await page.evaluate(()=>{
        const rect=el=>el.getBoundingClientRect().toJSON();
        const unit=document.createElement('span');
        unit.style.cssText='position:absolute;width:1em;visibility:hidden';
        document.querySelector('.experiment').append(unit);
        const em=rect(unit).width;
        unit.remove();
        return {em,plot:rect(document.querySelector('#primary')), stationary:rect(document.querySelector('.view-controls')),
          time:rect(document.querySelector('.transport')), panel:rect(document.querySelector('#evolving .evolving')),
          views:rect(document.querySelector('#packets').shadowRoot.querySelector('figure'))};
      });
      await Promise.all([
        checkCorners(page.locator('potential-selector .selector'),[]),
        checkCorners(main.locator('.plot'),desktop ? ['top-right'] : ['bottom-right','bottom-left']),
        checkCorners(page.locator('.view-controls'),desktop ? ['top-left','bottom-left'] : ['top-left','top-right']),
        checkCorners(page.locator('.transport'),[]),
        checkCorners(panel,['bottom-right','bottom-left']),
        checkCorners(viewer.locator('figure'),desktop && !detailed ? ['top-right'] : ['top-left','top-right'])
      ]);
      const {em,plot,stationary,time,panel:box,views}=bounds;
      const near=(a,b)=>assert.ok(Math.abs(a-b)<1.1,a+' differs from '+b);
      if (desktop) near(plot.right,stationary.left);
      else { near(plot.bottom,stationary.top); near(plot.width,stationary.width); }
      assert.ok(views.top-plot.bottom>=em-.1,'At least 1em between the stationary plot and the viewer');
      assert.ok(time.top-stationary.bottom>=em-.1 && box.top-time.bottom>=em-.1 && time.left-stationary.left>=em-.1,
        'At least 1em of space above, below, and to the left of the clock');
      near(stationary.right,time.right);
      near(box.bottom,views.top);near(box.right,views.right);
      if(desktop && !detailed) {
        assert.ok(box.left-plot.right>=em-.1,'At least 1em between the plot and compact editor');
        near(box.left,time.left);
      } else near(box.left,views.left);
    }
    assert.equal(await panel.locator('h2').innerText(),'Evolving wavefunctions');
    assert.equal(await more.innerText(),'Show more');assert.equal(await guide.count(),0);
    const visibility=panel.locator('[data-action=visibility]'), figure=viewer.locator('figure');
    for (const width of [1150,360]) {
      await page.setViewportSize({width,height:850});await checkPanel(false,width>760);
      const compact=await panel.boundingBox();
      await more.click();await checkPanel(true,width>760);await note('fixed');
      assert.deepEqual(await panel.locator('header button').allTextContents(),['Show less','Hide widget']);
      await visibility.press('Enter');
      await panel.getByRole('button',{name:'Show',exact:true}).waitFor();
      assert.equal(await panel.getByRole('button').count(),1);
      assert.ok(await figure.isHidden() && await panel.locator('[data-state-box]').isHidden());
      await checkCorners(panel,[]);
      assert.equal(await visibility.getAttribute('aria-expanded'),'false');
      assert.ok(await visibility.evaluate(b=>b===document.activeElement &&
        b.getAttribute('aria-controls').split(' ').every(id=>document.getElementById(id))));
      const bar=await panel.boundingBox(), header=await panel.locator('header').boundingBox();
      assert.ok(Math.abs(bar.x-compact.x)<1 && Math.abs(bar.width-compact.width)<1);
      assert.ok(bar.height-header.height<=2 && await viewer.evaluate(el=>!el.offsetHeight));
      if(width>760) {
        const plot=await main.boundingBox();
        assert.ok(Math.abs(bar.y+bar.height-plot.y-plot.height)<1);
      }
      await visibility.press('Space');await note('fixed');
      assert.ok(await figure.isVisible());
      await more.click();assert.equal(await guide.count(),0);
    }
    await page.setViewportSize(originalSize);
    await choose('coherent');
    assert.equal(await panel.locator('[data-preset-spectrum]').count(),0);
    await choose('custom');await checkPanel(true,true);
    assert.equal(await more.count(),0);assert.ok(await panel.locator('[data-mixer]').isVisible());
    await panel.locator('[data-add=bound]').click();
    const dial=panel.getByRole('slider',{name:/^Initial phase/});
    await dial.press('Shift+ArrowUp');
    const phase=await dial.getAttribute('aria-valuetext');
    assert.equal(phase,'15°');
    await viewer.scrollIntoViewIfNeeded();
    await viewer.locator('[data-view=scatter3d] [data-action=maximize]').click();
    const canvas=viewer.locator('canvas');
    await viewer.locator('button.reset').waitFor({state:'attached'});
    await canvas.press('ArrowRight');
    await viewer.locator('button.reset:enabled').waitFor();
    await visibility.click();
    const frame=await canvas.getAttribute('data-frame');
    await main.evaluate(p=>p.playback.seek(-1));
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    assert.equal(await canvas.getAttribute('data-frame'),frame);
    await visibility.click();await viewer.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>Number(document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.timeFs)<0);
    assert.equal(await dial.getAttribute('aria-valuetext'),phase);
    assert.ok(await viewer.locator('[data-view=scatter3d] button.reset').isEnabled());
    await main.evaluate(p=>p.playback.seek(0));
    await viewer.locator('[data-action=overview]').click();
    await choose('selected');await checkPanel(false,true);assert.ok(await pin.isVisible());
    await viewer.scrollIntoViewIfNeeded();await viewer.locator('.pane-caption').first().waitFor();
    for (const theme of ['monitor','projector','teal-light','teal-dark']) {
      await page.locator('#theme').selectOption(theme);
      const {stationary,evolving,inactive,pane,overview}=await page.evaluate(()=>{
        const bg=el=>getComputedStyle(el).backgroundColor;
        const viewer=document.querySelector('#packets').shadowRoot;
        const tabs=document.querySelector('potential-selector').shadowRoot.querySelector('[role=tablist]');
        const tab=bg(tabs.querySelector('[aria-selected=false]'));
        return {stationary:bg(document.querySelector('#stationary-title')),evolving:bg(document.querySelector('#evolving header')),
          inactive:tab==='rgba(0, 0, 0, 0)' ? bg(tabs) : tab,
          pane:bg(viewer.querySelector('.pane-caption')),overview:bg(viewer.querySelector('figure'))};
      });
      assert.equal(stationary,inactive);assert.equal(evolving,inactive);
      assert.notEqual(stationary,pane);assert.notEqual(stationary,overview);
    }
    await showWavefunctionDetails(page);
    await choose('selected');await grid();await note('fixed');
    assert.match(await guide.innerText(),/superpositions.*solutions of the equation above/);
    await trial('box',3);await note('wallRight');await note('cavity');
    assert.match(await guide.innerText(),/Faraday/);
    assert.match(await guide.innerText(),/“escape” through the wall/);
    await pin.check();await note('bound');
    assert.match(await guide.innerText(),/every bound state can be written as a superposition of bound stationary solutions/);
    assert.equal(await number.inputValue(),'1');
    await number.focus();await number.press('ArrowUp');
    assert.equal(await main.evaluate(p=>p.level),2);
    assert.equal(await viewer.evaluate(w=>w.level),2);
    const energy=await main.evaluate(p=>p.energy);
    await main.evaluate(p=>p.potential.setNumber('width',p.potential.width*1.1));
    assert.equal(await main.evaluate(p=>p.level),2);assert.notEqual(await main.evaluate(p=>p.energy),energy);
    await pin.uncheck();await note('wallRight');
    assert.equal(await main.evaluate(p=>p.energy),3);
    await pin.check();assert.equal(await number.inputValue(),'2');
    await number.fill('19');await number.press('Tab');assert.equal(await main.evaluate(p=>p.level),19);
    await number.fill('99999');await number.press('Tab');assert.equal(await number.inputValue(),'19');
    await main.evaluate(p=>p.energy=3);await note('wallRight');assert.equal(await pin.isChecked(),false);
    await main.evaluate(p=>p.energy=p.potential.levels[1]);await note('bound');
    assert.equal(await number.inputValue(),'2');
    for (const [kind,e,right,expected] of [
      ['box',3,true,'wallLeft'],['wall',3,false,'divergesRight'],['oscillator',5.1,true,'divergesLeft'],
      ['coulomb',-5,true,'radialOrigin'],['mie',-3,true,'repulsiveCore'],['well',13.6,true,'threshold'],
      ['coulomb',0,false,'threshold'],['freehand',8,true,'reflecting'],['freehand',18,true,'transmitting']
    ]) {
      await trial(kind,e,right);await note(expected);
    }
    await note('scatteringPacket');
    assert.match(await guide.innerText(),/wavepackets and their combinations/);
    await trial('yukawa',-2);await main.evaluate(p=>p.potential.setNumber('screening',4));
    assert.ok(await pin.isDisabled() && await number.isDisabled());
    await trial('oscillator',5);await choose('coherent');await note('oscillator');
    await trial('freehand',8);await note('coherent');await choose('packet');await note('packet');
    assert.equal(await pin.count(),0);
    for(const [lang,mix] of [['de','Eigene Superposition'],['ru','Своя суперпозиция'],['en','Custom superposition']]) {
      await page.locator('#language').selectOption(lang);
      await page.setViewportSize({width:320,height:790});await grid();
      assert.equal(await guide.getAttribute('lang'),lang);
      assert.equal(await modes.locator('[value=custom]').evaluate(el=>el.labels[0].textContent.trim()),mix);
      await choose('custom');assert.equal(await guide.count(),0);await grid();await choose('packet');await note('packet');
      assert.ok(await page.locator('#evolving .editor').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    console.log('Verified joined and exposed corners, collapsed sidebar alignment, keyboard controls, custom mix and view restoration, state selector, synchronized bound levels and localized explanations.');
  } finally { await page.close(); }
}
