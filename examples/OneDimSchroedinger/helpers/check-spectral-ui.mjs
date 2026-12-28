import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

export async function checkSpectralUI(browser) {
  const illustrate=process.argv.includes('--snapshot');
  const page=await browser.newPage({locale:'en',deviceScaleFactor:2,viewport:{width:1250,height:940}});
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  try {
    await page.goto(process.env.SCHROEDINGER_TEST_URL || new URL('../OneDimSchroedinger.html',import.meta.url).href);
    const primary=page.locator('#primary'), controls=page.locator('#evolving'), viewer=page.locator('#packets');
    const plot=viewer.locator('[data-components]'), editor=controls.locator('[data-spectrum-editor]');
    const command=key=>editor.locator('[data-spectrum='+key+']');
    const choose=name=>controls.locator('[data-source][value='+name+']').check();
    const potential=name=>page.locator('potential-selector [role=tab][value='+name+']').click();
    const channel=controls.locator('[data-channel]'), add=kind=>controls.locator('[data-add='+kind+']').click();
    const open=()=>controls.locator('[data-action=components]').click();
    const back=()=>viewer.locator('[data-action=back-to-views]').click();
    const clock=()=>primary.evaluate(p=>{
      let time;
      const cancel=p.playback.frames.subscribe(v=>time=v);
      cancel();return time;
    });
    const pause=()=>primary.evaluate(p=>p.playback.pause());
    const setRange=(control,n)=>control.evaluate((el,v)=>{
      el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));
    },n);
    const tick=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    async function illustratePanel(el,name) {
      if (!illustrate) return;
      await page.evaluate(()=>document.fonts.ready);
      await tick();
      await el.screenshot({path:fileURLToPath(new URL(name+'.png',import.meta.url))});
    }
    if (illustrate) await page.locator('#theme').selectOption('projector');
    await potential('box');await choose('custom');
    assert.equal(await controls.locator('[data-add=spectrum]').count(),0);
    for(let i=0;i<3;i++) await add('bound');
    for (const [i,degrees] of [10,325,65].entries()) {
      await setRange(channel.nth(i).locator('.phase-control input'),degrees);
      await setRange(channel.nth(i).locator('.weight input'),[1,.76,.53][i]);
    }
    await primary.evaluate(p=>p.playback.play(.23));
    await open();await plot.waitFor();
    assert.equal((await clock()).running,false);
    assert.equal(await plot.locator('[data-term]').count(),3);
    const nTerms=plot.locator('[data-count]'), timer=plot.locator('[data-clock=toggle]');
    const entry=plot.locator('input[name=time]'), plane=plot.locator('canvas[data-vectors]');
    assert.equal(await plot.locator('[data-step=play]').count(),0);
    const opening=await clock();
    // Use a reproducible time and position for the paper illustration.
    await primary.evaluate(p=>p.playback.seek(.023));
    await setRange(plot.locator('[data-cursor]'),128);
    await tick();await illustratePanel(viewer,'components');
    // Zooming an individual stationary mode must also zoom the sum without
    // shifting the probe. Dragging the sum reads the same position in all rows.
    const trace=plot.locator('[data-term-plot="0"]'), sum=plot.locator('[data-sum]');
    const pixels=el=>el.evaluate(c=>c.toDataURL());
    const slider=plot.locator('[data-cursor]');
    const originalCursor=await slider.inputValue();
    const beforeZoom=await pixels(sum);
    await trace.scrollIntoViewIfNeeded();
    const r=await trace.boundingBox();
    await page.mouse.move(r.x+r.width*.5,r.y+r.height*.5);await page.mouse.down();
    await page.evaluate(()=>document.dispatchEvent(Object.assign(new Event('gesturechange',{cancelable:true}),{scale:2})));
    await page.mouse.up();await tick();
    assert.equal(await slider.inputValue(),originalCursor);
    assert.ok(await pixels(sum)!==beforeZoom);
    await plot.locator('[data-action=reset-traces]').click();await tick();
    assert.ok(await pixels(sum)===beforeZoom);
    const vectors=await pixels(plane);
    await plane.hover();
    await plane.dispatchEvent('wheel',{ctrlKey:true,deltaY:-40,buttons:0});
    await tick();
    assert.notEqual(await pixels(plane),vectors);
    assert.equal(await pixels(sum),beforeZoom,'the complex plane has its own camera');
    await plot.locator('[data-action=reset-traces]').click();await tick();
    assert.equal(await pixels(plane),vectors);
    const bar=await sum.boundingBox();
    await page.mouse.move(bar.x+bar.width*.45,bar.y+25);await page.mouse.down();
    await page.mouse.move(bar.x+bar.width*.74,bar.y+28,{steps:4});await page.mouse.up();
    assert.ok(await slider.evaluate(el=>el.valueAsNumber/el.max>.7));
    await plot.locator('[data-action=snapshot]').click();
    assert.ok(Math.abs((await clock()).time-opening.time)<1e-10);
    const stable=await plot.boundingBox();
    await tick();await tick();
    assert.ok(stable.height<900 && Math.abs(stable.height-(await plot.boundingBox()).height)<1);
    const dial=plot.locator('[data-reverse="0"]');
    const original=await dial.innerText();
    await dial.click();assert.notEqual(await dial.innerText(),original);
    const turned=await dial.innerText();
    await plot.locator('[data-mode=decompose]').click();
    assert.equal(await dial.innerText(),'?');assert.ok(await dial.isDisabled());
    await plot.locator('[data-step=next]').click();
    await plot.locator('.scanning').waitFor();
    await plot.locator('.scanning').waitFor({state:'detached'});
    assert.equal(await nTerms.inputValue(),'1');
    assert.equal((await clock()).running,false);
    assert.equal(await dial.innerText(),turned);
    const remainder=()=>plot.locator('[data-progress]').getAttribute('data-mass').then(Number);
    const afterFirst=await remainder();
    await setRange(slider,0);await tick();assert.ok(Math.abs(1-await remainder())<1e-6);
    await setRange(slider,215);await tick();
    assert.ok(Math.abs(await remainder()-afterFirst)>.001);
    if (illustrate) {
      await primary.evaluate(p=>p.playback.seek(.445));
      await setRange(slider,283);
      await illustratePanel(viewer,'projection');
      await plot.locator('[data-action=snapshot]').click();
    }
    await setRange(nTerms,3);
    assert.ok(+(await plot.locator('[data-progress]').getAttribute('data-mass'))<1e-18);
    await plot.locator('[data-mode=compose]').click();
    await plot.locator('[data-action=restore-phases]').click();
    assert.equal(await dial.innerText(),original);
    await setRange(plot.locator('[data-cursor]'),80);
    const included=await nTerms.inputValue();
    const beforePlay=await pixels(sum);
    await timer.click();
    await plot.locator('[data-clock=toggle][aria-pressed=true]').waitFor();
    await page.waitForFunction(t=> {
      let value;
      const end=document.querySelector('#primary').playback.frames.subscribe(frame=>value=frame.time);
      end();return value>t+.03;
    },opening.time);
    await timer.click();
    assert.equal((await clock()).running,false);
    assert.equal(await nTerms.inputValue(),included);
    assert.notEqual(await pixels(sum),beforePlay);
    const frozen=await pixels(sum);
    await tick();await tick();assert.equal(await pixels(sum),frozen);
    await entry.fill('-0.05');await entry.press('Enter');
    assert.ok((await clock()).time<0);
    await plot.locator('[data-clock=stop]').click();
    assert.equal((await clock()).time,0);
    await primary.evaluate(p=>p.playback.play());
    await tick();
    assert.ok(await plot.isVisible());
    assert.equal(await nTerms.inputValue(),included);
    await viewer.locator('[data-action=expand]').click();
    assert.ok(await controls.locator('.evolving').isHidden());
    await viewer.locator('[data-action=expand]').click();
    await back();assert.ok((await clock()).running);await pause();
    assert.equal(await viewer.locator('[data-view]').count(),4);

    await potential('well');await choose('custom');
    await add('bound');await add('spectrum');await editor.waitFor();
    await editor.evaluate(el=>el.scrollIntoView({block:'center'}));await tick();
    const area=editor.locator('[data-stroke-area]');
    const snapshot=()=>editor.locator('[data-preview]').evaluate(c=>c.toDataURL());
    const before=await snapshot();
    const box=await area.boundingBox();
    await page.mouse.move(box.x+box.width*.41,box.y+box.height*.38);
    await page.mouse.down();
    await page.evaluate(()=>{
      for(const type of ['gesturestart','gesturechange','gestureend'])
        document.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{scale:type==='gesturestart'?1:1.75}));
    });
    await page.mouse.up();
    await command('reset').click();await tick();
    assert.equal(await editor.locator('[data-handle]').count(),0,'held pinch left a mark');
    assert.ok(before===await snapshot());
    await command('clear').click();
    assert.ok(before!==await snapshot());
    await command('undo').click();
    assert.ok(before===await snapshot());
    const pointer=async (path)=>{
      const box=await area.boundingBox();
      for (let i=0;i<path.length;i++) {
        const [u,v]=path[i];
        await page.mouse.move(box.x+u*box.width,box.y+v*box.height,{steps:i?4:1});
        if (!i) await page.mouse.down();
      }
      await page.mouse.up();await tick();
    };
    const drag=async (el,dx,dy)=>{
      const box=await el.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2;
      await page.mouse.move(x,y);await page.mouse.down();
      await page.mouse.move(x+dx,y+dy,{steps:5});await page.mouse.up();await tick();
    };
    await pointer([[.26,.2],[.39,.24],[.55,.29],[.46,.34],[.32,.42],[.27,.45],[.36,.51],[.48,.54],[.28,.6]]);
    const points=editor.locator('[data-field=density]:not([data-side])');
    const count=await points.count();
    assert.ok(count>=4 && count<=20);
    const after=await snapshot();
    assert.ok(before!==after);
    const position=editor.locator('[data-number=e]');
    const e=+await position.inputValue();
    await illustratePanel(editor,'spectrum-strokes');
    await drag(editor.locator('[data-field=density].chosen'),-25,9);
    assert.notEqual(+await position.inputValue(),e);
    await command('undo').click();
    assert.equal(+await position.inputValue(),e);
    await drag(editor.locator('[data-side=left]'),-24,0);
    assert.ok(await command('smooth').isEnabled());
    assert.ok(after!==await snapshot());
    await command('smooth').click();
    assert.equal(await command('smooth').isEnabled(),false);
    await pointer([[.76,.18],[.91,.32],[.84,.39],[.76,.48],[.89,.59]]);
    const phasePoints=editor.locator('[data-field=phase]:not([data-side])');
    assert.ok(await phasePoints.count()>=3);
    await editor.locator('[data-lead="-1"]').click();
    assert.equal(await points.count(),0);
    await editor.locator('[data-lead="1"]').click();
    assert.equal(await points.count(),count);
    await command('done').click();await editor.waitFor({state:'detached'});
    assert.equal(await channel.count(),2);
    assert.ok(await viewer.evaluate(w=>['heatmap','surface','phaseDensity','scatter3d'].every(view=>{
      const s=w.sceneAt(0,view);return s && s.z.length>0 && s.z.every(Number.isFinite);
    })));
    const shape=()=>viewer.evaluate(w=>Array.from(w.sceneAt(0,'phaseDensity').y));
    const saved=await shape();
    await controls.locator('[data-edit-spectrum]').click();
    assert.equal(await points.count(),count);
    assert.ok(await phasePoints.count()>=3);
    await editor.locator('[data-number=a]').fill('90');
    await editor.locator('[data-number=a]').press('Tab');
    await command('cancel').click();
    assert.deepEqual(await shape(),saved);
    await open();await plot.waitFor();
    assert.ok(await plot.locator('[data-count]').evaluate(el=>+el.max>4));
    await plot.getByRole('button',{name:'Next components'}).click();
    const first=await plot.locator('[data-term]').first().getAttribute('data-term');
    assert.ok(+first>0);
    await page.setViewportSize({width:413,height:900});
    for (const language of ['ru','de','en']) {
      await page.locator('#language').selectOption(language);await tick();
      assert.equal(await plot.getAttribute('lang'),language);
      assert.ok(await plot.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    await page.setViewportSize({width:1250,height:940});
    await back();
    await choose('packet');
    const details=controls.locator('[data-action=details]');
    if (await details.getAttribute('aria-expanded')==='false') await details.click();
    await controls.locator('[data-action=edit-spectrum]').click();
    await command('done').click();
    await controls.locator('[data-source][value=custom]:checked').waitFor();
    assert.equal(await channel.count(),3);
    await potential('wall');await choose('custom');await add('spectrum');
    assert.equal(await editor.locator('[data-lead]').count(),0);
    await page.setViewportSize({width:430,height:890});
    for (const language of ['ru','de','en']) {
      await page.locator('#language').selectOption(language);await tick();
      assert.equal(await editor.getAttribute('lang'),language);
      assert.ok(await editor.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    }
    await command('cancel').click();
    assert.deepEqual(failures,[]);
    console.log('Verified physical time at fixed term count, overlap sweeps, phase reversal, linked traces and plane zoom, pointer strokes and tangents, preview, undo, reopening, cancellation, packet import and responsive translations.');
  } finally {await page.close();}
}
