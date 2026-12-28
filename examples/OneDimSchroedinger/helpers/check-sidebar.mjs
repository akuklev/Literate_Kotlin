import assert from 'node:assert/strict';
import { SharedPotential, PlotPort, QuantumPort } from './build/js/solver.mjs';

function near(a,b,tolerance=1e-8) {
  assert.ok(Number.isFinite(a) && Math.abs(a-b)<=tolerance, a+' differs from '+b);
}

// Physical position, including on an exterior mesh after panning.
function amplitude(wave,x) {
  const j=wave.x.findIndex(value=>value>=x-1e-12);
  assert.ok(j>=0);
  if (!j || Math.abs(wave.x[j]-x)<1e-12) return wave.re[j];
  const t=(x-wave.x[j-1])/(wave.x[j]-wave.x[j-1]);
  return wave.re[j-1]*(1-t)+wave.re[j]*t;
}

export function checkTrialBoundaries() {
  const model=new SharedPotential(), plot=new PlotPort(model), observer=new QuantumPort(model);
  function trial(kind,energy) {
    plot.selectPotential(kind); plot.setEnergy(energy); plot.resetWindow();
    plot.navigate(.5,.5,0,0,3);
  }
  function branches() {
    plot.setFromRight(false); const left=plot.samples();
    assert.equal(plot.selectedCurveLabel,'Selected solution (escapes right)');
    plot.setFromRight(true); const right=plot.samples();
    assert.equal(plot.selectedCurveLabel,'Selected solution (escapes left)');
    assert.equal(plot.directionKind,'boundary'); assert.ok(plot.canReverse);
    assert.ok(left.re.every(Number.isFinite) && right.re.every(Number.isFinite));
    return [left,right];
  }
  for(const kind of ['freehand','well','wall']) {
    const energy=kind==='well' ? -3 : 3;
    trial(kind,energy);
    const [left,right]=branches(), a=3.80998212/model.mass;
    const lo=kind==='well' ? -model.radius : 0, hi=kind==='well' ? model.radius : model.width;
    if(kind==='wall') near(amplitude(left,0),0);
    else near(amplitude(left,lo-1)/amplitude(left,lo),Math.exp(-Math.sqrt((model.valueAt(lo-1)-energy)/a)),2e-8);
    near(amplitude(right,hi+1)/amplitude(right,hi),
      Math.exp(-Math.sqrt((model.valueAt(hi+1)-energy)/a)),2e-8);
    assert.ok(Math.abs(amplitude(left,lo)-amplitude(right,lo))>.01);
    if(kind==='well') near(amplitude(left,0),amplitude(right,0));
  }
  trial('well',0);
  plot.setEnergy(0);
  const [flatLeft,flatRight]=branches();
  near(amplitude(flatLeft,-1),amplitude(flatLeft,-2));
  near(amplitude(flatRight,1),amplitude(flatRight,2));
  assert.equal(plot.boundaryLabel,'flatRight');
  trial('box',3);
  const [boxLeft,boxRight]=branches();
  near(amplitude(boxLeft,0),0);near(amplitude(boxRight,model.width),0);
  near(amplitude(boxLeft,.5),amplitude(boxRight,model.width-.5),1e-10);
  trial('oscillator',5.1);
  const [oscLeft,oscRight]=branches();
  for(const x of [-7,-2,0,2,7]) {
    const expected=amplitude(oscLeft,-x);
    near(amplitude(oscRight,x),expected,2e-8*Math.max(1,Math.abs(expected)));
  }
  // Independent Whittaker W_(nu,1/2)(2 kappa r) ratios from 50-digit mpmath.
  for(const [energy,values] of [
    [-5,[-.40088369359462506,-.5586844732760284,1.4870442040774121,.11288947197696267,.0003822393554636007]],
    [-.02,[-.5039373911483437,3.1609476977442132,-5.725621156844469,6.086252585842694,-1.3703305065161868]]
  ]) {
    trial('coulomb',energy); const [regular,decaying]=branches();
    near(amplitude(regular,0),0);
    [0,.25,2,6,12].forEach((x,i)=>near(amplitude(decaying,x)/amplitude(decaying,1),values[i],2e-8));
  }
  trial('morse',-3); const [,morse]=branches();
  // exp(-z/2) z^mu M(mu+1/2-s,1+2mu,z), divided by its value at the minimum.
  const reference=[.3193256168042644,-1.3565596480774307,-.16529669659531107,-.008782985951786297];
  [1.8,3.8,6,8].forEach((x,i)=>near(amplitude(morse,x)/amplitude(morse,2.4),reference[i],1e-5));
  for(const kind of ['mie','morse','yukawa']) {
    trial(kind,-3); const [,outer]=branches();
    assert.ok(Math.abs(outer.re.at(-1))<Math.abs(amplitude(outer,9)));
    observer.configure('selected',-3,0,true);
    const state=observer.scene('phaseDensity',0);
    assert.ok(state && state.y.every(Number.isFinite) && state.positionLimit>0);
    plot.setEnergy(2); assert.equal(plot.directionKind,'incidence'); assert.ok(plot.directionRight && !plot.canReverse);
  }
  trial('freehand',8); plot.setFromRight(false);
  assert.ok(plot.directionRight && !plot.canReverse);
  plot.setEnergy(18); assert.ok(plot.canReverse && !plot.directionRight);
  plot.setFromRight(true); assert.ok(plot.directionRight);
  plot.setLevel(1); assert.equal(plot.directionKind,'bound'); assert.equal(plot.canReverse,false);
  for (const [kind, ceiling] of [['well',0],['woods-saxon',0],['wall',Infinity],['box',Infinity],
    ['oscillator',Infinity],['morse',Infinity],['mie',Infinity],['coulomb',0],['yukawa',0]]) {
    plot.selectPotential(kind);
    assert.equal(model.maximumValue,ceiling,kind);
  }
  plot.selectPotential('freehand');
  let sampledPeak = -Infinity;
  for (let i=0; i<=10000; i++) sampledPeak = Math.max(sampledPeak,model.valueAt(model.width*i/10000));
  assert.ok(sampledPeak>20);
  near(model.maximumValue,sampledPeak,2e-6);
  for (const mode of ['linear','steps']) {
    model.interpolate(mode);
    assert.equal(model.maximumValue,20);
  }
  console.log('Verified closed-end choices, reflected oscillator and box trials, Coulomb and Morse references, and the available incident leads.');
}

async function checkEnergySliders(page) {
  const view=page.locator('#selection'), main=page.locator('#primary');
  const coarse=view.getByRole('slider',{name:'Energy, eV',exact:true});
  const fine=view.getByRole('slider',{name:'Fine energy',exact:true});
  const entry=view.getByRole('spinbutton',{name:'Energy, eV',exact:true});
  const energy=()=>main.evaluate(plot=>plot.energy);
  const original=await energy(), size=page.viewportSize();
  const [min,max]=await coarse.evaluate(el=>[+el.min,+el.max]);
  const span=max-min;
  for (const width of [size.width,360]) {
    await page.setViewportSize({width,height:850});
    const parameter=await page.locator('potential-selector #mass').boundingBox();
    const number=await entry.boundingBox(), label=await view.locator('label[for="'+await entry.getAttribute('id')+'"]').boundingBox();
    const top=await coarse.boundingBox();
    const potentialRange=await page.locator('potential-selector [data-parameter=mass]').boundingBox();
    const panel=await page.locator('.view-controls').boundingBox();
    const selector=await page.locator('potential-selector .selector').boundingBox();
    const gap=top.y-(number.y+number.height);
    near(top.height,potentialRange.height,.5);
    near(top.x-panel.x,potentialRange.x-selector.x,1);
    near(panel.x+panel.width-top.x-top.width,potentialRange.x-selector.x,1);
    assert.ok(gap>=0 && gap<=potentialRange.y-(parameter.y+parameter.height)+.5);
    near(number.width,parameter.width,.5);
    near(label.x,top.x,.5);near(number.x+number.width,top.x+top.width,.5);
    assert.ok(top.y>=number.y+number.height && top.y>=label.y+label.height);
    assert.doesNotMatch(await view.innerText(),/Coarse energy|Fine energy/);
    for (const u of [0,.12,.5,.88,1]) {
      const selected=min+u*span;
      await coarse.fill(String(selected));
      await fine.scrollIntoViewIfNeeded();
      const tracks=await view.locator('.rail').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().toJSON()));
      const [full,short]=tracks;
      const [lo,hi,value]=await fine.evaluate(el=>[+el.min,+el.max,el.valueAsNumber]);
      near(short.width,full.width/2,.1);
      near(short.left,full.left+Math.max(0,Math.min(.5,u-.25))*full.width,.1);
      assert.ok(short.top>=full.bottom && lo>=min && hi<=max);
      near((hi-lo)/short.width,span/full.width/10,.00001);
      const thumb=full.left+u*full.width;
      near(short.left+(value-lo)/(hi-lo)*short.width,thumb,.05);
      const dx=u>.5 ? -15 : 15;
      async function drag(track) {
        await page.mouse.move(Math.round(thumb),Math.round(track.top+track.height/2));
        await page.mouse.down();await page.mouse.move(Math.round(thumb)+dx,Math.round(track.top+track.height/2));await page.mouse.up();
      }
      await drag(short);
      const delta=await energy()-selected;
      near(delta,dx*span/full.width/10,1.1*span/full.width/10);
      near(+await coarse.inputValue(),selected,.00001);
      near(+await fine.getAttribute('min'),lo);
      await drag(full);
      near(await energy()-selected,10*delta,1.2*span/full.width);
    }
  }
  await page.setViewportSize(size);
  await main.evaluate((plot,value)=>{plot.energy=value;},original);
}

export async function checkSidebar(browser,url=new URL('../OneDimSchroedinger.html',import.meta.url).href) {
  const page=await browser.newPage({locale:'en',viewport:{width:1250,height:950}});
  try {
    await page.context().setOffline(true);
    await page.goto(url);
    const main=page.locator('#primary'), viewer=page.locator('#packets'), view=page.locator('.view-controls');
    await page.locator('potential-selector [role=tab][aria-selected=true]').waitFor();
    const transport=page.locator('.transport'), play=transport.locator('button[name=play]'), time=transport.locator('input[name=time]');
    await page.waitForFunction(()=>document.querySelector('.transport input[name=time]').valueAsNumber>0);
    const firstTime=Number(await time.inputValue());
    await page.waitForFunction(first=>document.querySelector('.transport input[name=time]').valueAsNumber>first,firstTime);
    assert.equal(await play.getAttribute('aria-label'),'Pause');
    const ink=button=>button.locator('svg').evaluate(svg=>getComputedStyle(svg).fill);
    assert.equal(await ink(play),'rgb(194, 88, 13)');
    assert.equal(await ink(transport.locator('[name=resetTime]')),'rgb(130, 29, 64)');
    assert.ok(await viewer.evaluate(w=>w.playback===document.querySelector('#primary').playback));
    await play.click();
    assert.equal(await ink(play),'rgb(23, 97, 55)');
    const pausedAt=await time.inputValue();
    await checkEnergySliders(page);
    assert.equal(await time.inputValue(),pausedAt);
    assert.equal(await view.locator('h2').innerText(),'Stationary wavefunctions');
    assert.equal(await view.locator('.modes input[type=checkbox]').count(),2);
    const details=view.locator('#custom-energy'), button=view.locator('button[name=direction]');
    const selected=main.locator('.legend .selected'), readout=main.locator('figcaption .readout');
    async function checkIncidenceRow() {
      const {arrow,checkbox,label,panel}=await view.evaluate(el=>{
        const box=s=>el.querySelector(s).getBoundingClientRect().toJSON();
        return {arrow:box('[name=direction]'),checkbox:box('[name=separate]'),label:box('.toggle'),panel:el.getBoundingClientRect().toJSON()};
      });
      assert.ok(checkbox.width>0 && checkbox.left>=arrow.right+4 && label.right<=panel.right);
      near(checkbox.top+checkbox.height/2,arrow.top+arrow.height/2,1);
    }
    assert.equal(await selected.textContent(),'Scattering state');
    await checkIncidenceRow();
    await view.locator('input[name=separate]').check();
    assert.equal(await selected.count(),0); assert.equal(await main.locator('.legend .incident').count(),1);
    await view.locator('input[name=separate]').uncheck();
    await main.evaluate(p=>{p.energy=p.potential.levels[0];});
    assert.equal(await selected.textContent(),'Selected bound state');
    assert.match(await readout.innerText(),/ · n = 1$/);
    assert.ok(await button.isHidden() && await view.locator('input[name=separate]').isHidden());
    await main.evaluate(p=>{p.level=100000;});
    assert.equal(await selected.count(),0); assert.equal(await readout.innerText(),'');
    await main.evaluate(p=>{p.energy=8;});
    const mode=value=>view.locator('input[name=display][value='+value+']');
    const clock=()=>main.evaluate(p=>{let frame;p.playback.frames.subscribe(f=>frame=f)();return {...frame,fs:frame.time*p.femtosecondsPerUnit};});
    assert.ok(await button.isDisabled()); assert.equal(await button.textContent(),'←');
    await view.locator('input[name=energy]').fill('3');
    await view.locator('input[name=energy]').press('Enter');
    assert.equal(await selected.textContent(),'Trial escaping right');
    assert.equal(await readout.innerText(),'E = 3\u00a0eV');
    assert.ok(await view.locator('input[name=separate]').isHidden());
    assert.equal(await button.textContent(),'→'); assert.ok(await button.isEnabled());
    await button.click();
    assert.equal(await view.locator('[data-boundary]').getAttribute('data-boundary'),'zeroRight');
    assert.equal(await selected.textContent(),'Trial escaping left');
    assert.match(await view.locator('[data-boundary] math annotation').textContent(),/infty/);
    await details.locator('summary').press('Enter');
    await main.locator('polyline.selected').first().waitFor({state:'detached'});
    assert.ok(await main.evaluate(p=>p.boundOnly));
    assert.equal(await selected.count(),0);
    assert.ok(await page.locator('#evolving [data-source][value=coherent]').isChecked());
    assert.equal(await main.locator('polyline.selected, [data-handle=energy]').count(),0);
    assert.ok(await main.locator('polyline.eigen').count()>0);
    await details.locator('summary').press('Space');
    await main.locator('polyline.selected').first().waitFor();
    assert.ok(await page.locator('#evolving [data-source][value=selected]').isChecked());
    assert.equal(await button.textContent(),'←');near(await main.evaluate(p=>p.energy),3);
    await mode('density').check();
    await mode('real').uncheck();
    await time.fill('1.23456789');await time.press('Enter');
    near((await clock()).fs,1.23456789,1e-12);
    await play.click();
    assert.equal(await play.getAttribute('aria-label'),'Pause');
    await page.waitForFunction(()=>+document.querySelector('input[name=time]').value>1.24);
    assert.equal(await main.locator('polyline.selected:not(.density)').count(),0);
    assert.equal(await main.locator('polyline.selected.density').count(),1);
    await mode('real').check();assert.ok((await clock()).running);
    await time.focus();
    const focusedTime=await time.inputValue();
    await page.waitForTimeout(100);
    assert.equal(await time.inputValue(),focusedTime);
    await time.fill('4.5');
    await page.waitForTimeout(100);
    assert.equal(await time.inputValue(),'4.5');
    await time.press('Enter');
    await play.click();
    const held=await clock(); assert.ok(!held.running && held.fs>=4.5);
    await mode('density').uncheck();near((await clock()).fs,held.fs,1e-12);
    await viewer.scrollIntoViewIfNeeded();
    await page.waitForFunction(fs=>Math.abs(+document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.timeFs-fs)<1e-7,held.fs);
    await transport.getByRole('button',{name:'Stop',exact:true}).click();
    assert.equal((await clock()).fs,0); assert.equal(await play.getAttribute('aria-label'),'Play');
    assert.equal(await play.locator('svg[aria-hidden=true]').count(),1);
    assert.equal(await play.textContent(),'');
    assert.equal(await main.evaluate(p=>p.presentation),'real');
    await time.fill('-1');await time.press('Enter');near((await clock()).fs,-1);
    await transport.locator('button[name=resetTime]').click();
    const restored=await page.evaluate(()=>{
      const plot=document.createElement('schroedinger-widget');
      plot.playback.play();
      plot.presentation='density';
      document.body.append(plot);
      plot.playback.seek(2);
      plot.remove();
      document.body.append(plot);
      let frame; plot.playback.frames.subscribe(value=>frame=value)();
      const result=[frame.running,frame.time,plot.presentation];
      plot.remove();
      return result;
    });
    assert.deepEqual(restored,[true,2,'density']);
    await main.evaluate(p=>{p.energy=18;});
    for (const width of [800,360]) {
      await page.setViewportSize({width,height:844});
      for (const language of ['en','de','ru']) {
        await page.locator('#language').selectOption(language);
        await checkIncidenceRow();
        const [playName,stopName] = {en:['Play','Stop'],de:['Abspielen','Stopp'],ru:['Пуск','Стоп']}[language];
        assert.equal(await play.getAttribute('aria-label'),playName);
        assert.equal(await transport.getByRole('button',{name:stopName,exact:true}).getAttribute('title'),stopName);
        if (language === 'ru') {
          assert.equal(await view.locator('.direction > span').first().innerText(),'Направление');
          assert.equal(await view.locator('label:has([name=separate]) span').innerText(),'Отделить отражённую');
        }
        assert.ok(await view.evaluate(v=>v.getBoundingClientRect().right<=innerWidth && v.scrollWidth<=v.clientWidth+1));
      }
    }
    await page.setViewportSize({width:320,height:844});
    await main.evaluate(p=>{p.selectPotential('well');p.energy=18;p.presentation='real density';p.setAttribute('separate','');});
    await main.locator('svg[role=application]').press('+');
    for (const language of ['en','de','ru']) {
      await page.locator('#language').selectOption(language);
      const key=main.locator('.compact-key');
      await key.scrollIntoViewIfNeeded();
      const row=await main.locator('figcaption').evaluate(el=>{
        const key=el.querySelector('.compact-key'), r=key.getBoundingClientRect();
        const boxes=[key,el.querySelector('.readout'),...el.querySelectorAll('.navigation button')].map(n=>n.getBoundingClientRect());
        return {roles:[...el.querySelectorAll('.legend li')].map(n=>n.className.split(' ')[0]),
          sameLine:boxes.every(b=>Math.abs(b.top+b.height/2-r.top-r.height/2)<1),
          ordered:boxes.every((b,i)=>!i || b.left>=boxes[i-1].right),
          fits:[...key.querySelectorAll('i,.arrow')].every(n=>n.getBoundingClientRect().right<=r.right+1)};
      });
      assert.deepEqual(row.roles,['potential','eigen','incident','complementary','solid','dashed']);
      assert.ok(row.sameLine && row.ordered && row.fits,language+' caption at 320px');
      await key.press('Enter');
      const names=main.locator('.key-popup:popover-open li');
      assert.deepEqual(await names.allInnerTexts(),await main.locator('.legend li').allTextContents());
      await page.keyboard.press('Escape');
      assert.equal(await names.count(),0);
    }
    await page.setViewportSize({width:1250,height:950});
    const pane=viewer.locator('[data-view=scatter3d]');
    await pane.scrollIntoViewIfNeeded();
    await pane.locator('.potential-key input').check();
    for (const [language,action,wave] of [
      ['en','Separate complementary wave','Complementary wave'],
      ['de','Die komplementäre Welle trennen','Komplementäre Welle'],
      ['ru','Отделить дополнительную','Дополнительная волна']
    ]) {
      await page.locator('#language').selectOption(language);
      assert.ok(await view.getByRole('checkbox',{name:action,exact:true}).isChecked());
      assert.ok(await pane.getByRole('checkbox',{name:action,exact:true}).isChecked());
      assert.equal(await main.locator('.legend .complementary').textContent(),wave);
      assert.equal(await pane.locator('.trace').last().locator('..').textContent(),wave);
    }
    await page.locator('#language').selectOption('en');
    await main.evaluate(p=>{p.selectPotential('freehand'); p.potential.interpolate('smooth'); p.energy=p.potential.maximumValue;});
    await pane.scrollIntoViewIfNeeded();
    async function checkSplit(above) {
      const mainName=above ? 'Separate complementary wave' : 'Separate reflected wave';
      assert.ok(await view.getByRole('checkbox',{name:mainName,exact:true}).isChecked());
      assert.ok(await pane.getByRole('checkbox',{name:mainName,exact:true}).isChecked());
      assert.equal(await main.locator('.legend li').nth(3).textContent(),above ? 'Complementary wave' : 'Reflected wave');
    }
    await checkSplit(false); // Equal to the peak, with both incident directions available.
    await main.evaluate(p=>{p.energy=20.02;});
    await checkSplit(false); // Above every knot, below the smooth maximum.
    await main.evaluate(p=>p.potential.interpolate('linear'));
    await checkSplit(true);
    await button.click();
    await checkSplit(true);
    await main.evaluate(p=>p.potential.interpolate('smooth'));
    await checkSplit(false);
    console.log('Verified complementary-wave labels in both plots, all three languages and across edits to the freehand barrier.');
    console.log('Verified the stationary and time controls, custom-energy disclosure, boundary arrow, editable femtoseconds and synchronized transport in all display modes.');
  } finally {await page.close();}
}
