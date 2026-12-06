import assert from 'node:assert/strict';
import { showQuantumView, showQuantumNavigation } from './check-fixtures.mjs';

const near=(actual,expected,tolerance=1e-7)=>assert.ok(Math.abs(actual-expected)<tolerance,actual+' differs from '+expected);

async function shafts(widget) {
  return widget.locator('line.shaft').evaluateAll(lines=>lines.map(l=>['x1','y1','x2','y2'].map(k=>l[k].baseVal.value)));
}
function crossing([x,y]) {
  const dx=x[2]-x[0], dy=x[3]-x[1], ex=y[2]-y[0], ey=y[3]-y[1];
  const t=((y[0]-x[0])*ey-(y[1]-x[1])*ex)/(dx*ey-dy*ex);
  return [x[0]+t*dx,x[1]+t*dy];
}

async function checkCamera(page,phase) {
  await phase.scrollIntoViewIfNeeded();
  await phase.locator('[data-axis=z][data-label=title] math').waitFor();
  const canvas=phase.locator('canvas'), reset=phase.locator('button.reset');
  await canvas.press('Home');
  // Wait for the newly selected second oscillator level to replace any offscreen Gaussian frame.
  await page.waitForFunction(()=>{
    const root=document.querySelector('#packets').shadowRoot, svg=root.querySelector('.stage svg');
    if (!svg || Math.abs(svg.viewBox.baseVal.width-root.querySelector('canvas').getBoundingClientRect().width)>1) return false;
    return Array.from(svg.querySelectorAll('[data-axis=z][data-label=tick] annotation')).some(node=>node.textContent.startsWith('-'));
  });
  const home=await shafts(phase), [cx,cy]=crossing(home);
  assert.equal(home.length,3);
  assert.ok(await reset.isDisabled() && await reset.isHidden());
  for(const key of ['x','y','z']) {
    const ticks=phase.locator('g[data-axis='+key+'] line:not(.shaft)');
    const lengths=await ticks.evaluateAll(nodes=>nodes.map(l=>Math.round(Math.hypot(
      l.x1.baseVal.value-l.x2.baseVal.value,l.y1.baseVal.value-l.y2.baseVal.value))));
    assert.deepEqual(new Set(lengths),new Set([4,6,8]));
    assert.ok(await phase.locator('[data-axis='+key+'][data-label=tick] math mn').count()>0);
  }
  const box=await canvas.boundingBox(), x=Math.round(box.x+box.width*.36), y=Math.round(box.y+box.height*.46);
  await page.mouse.move(x,y); await page.mouse.wheel(0,-100);
  await page.waitForFunction(()=>!document.querySelector('#packets').shadowRoot.querySelector('button.reset').disabled);
  const zoom=crossing(await shafts(phase)), factor=Math.exp(.25);
  near(zoom[0],x-box.x+(cx-x+box.x)*factor,.1); near(zoom[1],y-box.y+(cy-y+box.y)*factor,.1);

  await page.keyboard.down('Shift'); await page.mouse.down();
  await page.mouse.move(x+42,y-16,{steps:4}); await page.mouse.up(); await page.keyboard.up('Shift');
  const dragged=crossing(await shafts(phase));
  near(dragged[0]-zoom[0],42,.1); near(dragged[1]-zoom[1],-16,.1);
  const beforeScroll=await canvas.getAttribute('data-frame');
  await page.mouse.wheel(17.5,8.5);
  await page.waitForFunction(frame=>document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.frame!==frame,beforeScroll);
  const scrolled=crossing(await shafts(phase));
  near(scrolled[0]-dragged[0],-17.5,1.1); near(scrolled[1]-dragged[1],-8.5,1.1);

  await canvas.press('ArrowRight'); assert.notDeepEqual(await shafts(phase),home);
  await reset.click(); assert.deepEqual(await shafts(phase),home);
  const touch=await page.context().newCDPSession(page);
  try {
    const contact=(id,u)=>({id,x:box.x+box.width*u,y:box.y+box.height*.47,radiusX:2,radiusY:2});
    const a=contact(1,.26), b=contact(2,.46), c=contact(2,.66);
    await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a,b]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[a,c]});
    await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    const pinched=crossing(await shafts(phase));
    near(pinched[0],.46*box.width+2*(cx-.36*box.width),2);
    near(pinched[1],.47*box.height+2*(cy-.47*box.height),2);
  } finally {await touch.detach();}
  await canvas.press('Shift+ArrowLeft'); await canvas.press('+'); await canvas.press('ArrowUp');
  await canvas.press('Home'); assert.deepEqual(await shafts(phase),home);
}

async function checkPhaseWheel(widget) {
  const caption=widget.locator('figcaption');
  const dial=widget.locator('[data-view=heatmap] .phase-corner').getByRole('group',{name:'Complex phase',exact:true});
  assert.equal(await caption.locator('.ramp,[role=group],.planck-key').count(),0);
  const formulas=await dial.locator('math annotation').allTextContents();
  assert.deepEqual(new Set(formulas),new Set(['0','\\pi/2','\\pi']));
  const png=(await dial.locator('i').screenshot()).toString('base64');
  const colors=await widget.evaluate(async(_,data)=>{
    const image=new Image(); image.src='data:image/png;base64,'+data; await image.decode();
    const c=document.createElement('canvas'); c.width=image.width; c.height=image.height;
    const ctx=c.getContext('2d'); ctx.drawImage(image,0,0);
    return [[.88,.5],[.5,.12],[.12,.5],[.5,.88]].map(([u,v])=>
      Array.from(ctx.getImageData(Math.floor(c.width*u),Math.floor(c.height*v),1,1).data).slice(0,3));
  },png);
  // sRGB samples of the shader at positive real, positive imaginary, negative real and negative imaginary.
  const expected=[[219,136,162],[190,162,82],[75,186,167],[139,161,231]];
  colors.forEach((rgb,i)=>rgb.forEach((v,j)=>near(v,expected[i][j],5)));
}

export async function checkSpatialViews(page) {
  const packets=page.locator('#packets'), main=page.locator('#primary');
  await main.evaluate(p=>{p.playback.pause();p.playback.seek(0);p.presentation='real';p.selectPotential('oscillator');p.level=2;});
  await page.locator('#evolving [data-source][value=selected]').check();
  await showQuantumView(packets,'surface');
  await checkCamera(page,packets);
  assert.equal(await packets.locator('.head').count(),0);
  await page.locator('#evolving [data-source][value=coherent]').check();
  await showQuantumView(packets,'all');
  await packets.getByRole('button',{name:'Fill window'}).click();
  const density=packets.locator('[data-view=phaseDensity]');
  const wire=packets.locator('[data-view=scatter3d]');
  await checkPhaseWheel(packets);
  const profile = await packets.evaluate(el=>el.sceneAt(0,'scatter3d').potentialCurve);
  assert.ok(profile.maximum>profile.minimum && profile.x.length>100);
  for (const mode of ['scatter3d','all']) {
    await showQuantumView(packets,mode);
    const key = wire.locator('.potential-key');
    await key.waitFor();
    assert.equal(await wire.getByRole('checkbox').count(),0);
    assert.equal(await key.locator('.swatch').count(),2);
    assert.ok(!(await key.innerText()).includes('diameter'));
    assert.deepEqual(await key.locator('math annotation').allTextContents(),['V(x)>0','V(x)<0']);
    const [plot,positive,negative]=await Promise.all([wire.locator('canvas').boundingBox(),
      key.locator('.positive').boundingBox(),key.locator('.negative').boundingBox()]);
    near(positive.x,negative.x,1);
    assert.ok(positive.y>=plot.y && negative.y>=positive.y+positive.height && negative.y+negative.height<=plot.y+plot.height,
      'Both signed potential colors are stacked inside the plot');
  }
  assert.ok(await wire.locator('.head').count()>0);
  assert.equal(await density.locator('[data-axis=density][data-label=title] math annotation').textContent(),'\\rho/\\rho_{\\mathrm{ref}}');
  for(const key of ['x','y']) assert.ok(await density.locator('[data-axis='+key+'][data-label=tick] math').count()>1);
  const state=()=>page.evaluate(()=>{
    let clock; const p=document.querySelector('#primary');
    p.playback.frames.subscribe(frame=>{clock=frame;})();
    const panes=[...document.querySelector('#packets').shadowRoot.querySelectorAll('canvas')];
    const times=panes.map(c=>+c.dataset.timeFs);
    return {running:clock.running,time:clock.time,phase:times[0],packet:times.at(-1),times,
      main:p.shadowRoot.querySelector('polyline.eigen:not(.density)')?.getAttribute('points')};
  });
  const hbar=.6582119569;
  const toggle=packets.locator('button[aria-pressed]');
  await showQuantumNavigation(packets,true);
  await toggle.click();
  await page.waitForFunction(()=>document.querySelector('button[name=play]').getAttribute('aria-pressed')==='true' &&
    +document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.timeFs>.005);
  let frame=await state();
  near(frame.phase,frame.time*hbar); near(frame.packet,frame.phase);
  await toggle.click();
  const held=await state(); assert.equal(held.running,false);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.deepEqual(await state(),held);
  near(held.packet,held.time*hbar);
  const seek=packets.locator('.playback input[type=range]');
  const editor=packets.getByRole('spinbutton',{name:'Time, fs',exact:true});
  const mainTime=page.locator('form input[name=time]');
  const aligned=async (widget,count)=>{
    const buttons=widget.locator('figcaption .size button');
    const rects=await buttons.evaluateAll(items=>items.map(b=>b.getBoundingClientRect().toJSON()));
    assert.equal(rects.length,count);
    for (const [i,r] of rects.entries()) {
      near(r.height,rects[0].height,1);near(r.y,rects[0].y,1);
      if (i) assert.ok(r.left>rects[i-1].right);
    }
  };
  await aligned(packets,3);
  await editor.fill('-1.75');await editor.press('Enter');
  near((await state()).packet,-1.75);
  near(Number(await mainTime.inputValue()),-1.75);
  await editor.fill('-0.9');await editor.press('Escape');
  near(Number(await editor.inputValue()),-1.75);
  await mainTime.evaluate(el=>{el.value='-0.125';el.dispatchEvent(new Event('input'));
    el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));});
  near(Number(await editor.inputValue()),-.125);
  await seek.evaluate(el=>{el.value=.22;el.dispatchEvent(new Event('input',{bubbles:true}));});
  frame=await state(); near(frame.time,.22);near(frame.phase,frame.packet);near(frame.packet,.22*hbar);
  assert.notEqual(frame.main,held.main);
  assert.equal(await wire.locator('[data-label=title] math').count(),3);
  for (const [axis,symbol] of [['y','ℑ'],['z','ℜ']]) {
    const title=wire.locator('[data-axis='+axis+'][data-label=title] math');
    assert.deepEqual(await title.locator('mi').allTextContents(),[symbol,'ψ']);
    assert.equal(await title.locator('annotation').textContent(),'\\operatorname{'+symbol+'}\\psi');
  }
  assert.deepEqual(frame.times,Array(4).fill(frame.packet));
  await main.evaluate(p=>{p.view='time density';});
  await page.waitForFunction(()=>+document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.timeFs>.22*.6582119569+.01);
  frame=await state(); near(frame.packet,frame.phase); near(frame.phase,frame.time*hbar);
  await packets.getByRole('button',{name:'Stop',exact:true}).click();
  frame=await state(); assert.equal(frame.running,false);near(frame.time,0);near(frame.phase,0);near(frame.packet,0);

  await main.evaluate(p=>{p.selectPotential('freehand');p.energy=8;});
  await packets.getByRole('button',{name:'Return to page'}).click();
  await page.locator('#evolving [data-source][value=packet]').check();
  await packets.getByRole('button',{name:'Fill window'}).click();
  const end=Number(await seek.getAttribute('max'));
  await main.evaluate((p,t)=>p.playback.seek(t+1),end);
  // Filling the window can make the panes visible on the next observer callback.
  await page.waitForFunction(time=>{
    const panes=[...document.querySelector('#packets').shadowRoot.querySelectorAll('canvas')];
    return panes.length===4 && panes.every(pane=>Math.abs(Number(pane.dataset.timeFs)-time)<1e-7);
  },(end+1)*hbar);
  frame=await state(); near(frame.time,end+1);
  assert.equal(await packets.locator('figure > .plots:last-child').count(),1);
  await toggle.click();
  await page.waitForFunction(t=>+document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.timeFs>t,frame.packet);
  await toggle.click();
  const split=wire.getByRole('checkbox',{name:'Separate incident and reflected waves'});
  const beforeSplit=await wire.locator('canvas').screenshot();
  await split.check();
  await wire.getByText('Reflected',{exact:true}).waitFor();
  assert.ok(!beforeSplit.equals(await wire.locator('canvas').screenshot()));
  assert.ok(await packets.evaluate(el=>el.sceneAt(.1,'scatter3d').components?.reflectedRe.length>0));
  await split.uncheck();
  await showQuantumView(packets,'phaseDensity');
  await seek.evaluate(el=>{el.value=.18;el.dispatchEvent(new Event('input',{bubbles:true}));});
  frame=await state(); near(frame.packet,.18*hbar);
  const staticImage=await packets.locator('canvas').screenshot();
  await toggle.click();
  await page.waitForFunction(()=>+document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.timeFs>.20*.6582119569);
  await toggle.click(); assert.ok(!staticImage.equals(await packets.locator('canvas').screenshot()));
  await packets.getByRole('button',{name:'Return to page'}).click();

  await showQuantumNavigation(packets,false);
  await page.locator('#language').selectOption('de');
  await packets.scrollIntoViewIfNeeded();
  assert.ok((await packets.locator('[data-axis=density][data-label=tick] math mn').allTextContents()).some(t=>t.includes(',')));
  await page.locator('#language').selectOption('en');
  const size=page.viewportSize();
  await page.setViewportSize({width:390,height:800});
  await showQuantumView(packets,'scatter3d'); await packets.scrollIntoViewIfNeeded();
  await aligned(packets,4);
  await packets.locator('[data-axis=z][data-label=title] math').waitFor();
  await page.waitForFunction(()=>{
    const svg=document.querySelector('#packets').shadowRoot.querySelector('.stage svg');
    return svg && Math.abs(svg.viewBox.baseVal.width-svg.getBoundingClientRect().width)<1;
  });
  const fit=await packets.evaluate(el=>{
    const span=el.shadowRoot.querySelector('.stage').getBoundingClientRect();
    const labels=Array.from(el.shadowRoot.querySelectorAll('.stage [data-label=title] math'),m=>m.getBoundingClientRect());
    return labels.length===3 && labels.every(r=>r.left>=span.left && r.right<=span.right && r.top>=span.top && r.bottom<=span.bottom);
  });
  assert.ok(fit,'All three MathML titles fit on a narrow screen'); await page.setViewportSize(size);
  await main.evaluate(p=>p.playback.pause());
  await page.evaluate(()=>{
    const widget=document.createElement('superposition-widget');
    widget.id='standalone-packet'; widget.potential=document.querySelector('#primary').potential;
    widget.setAttribute('state','packet'); widget.energy=8; document.body.append(widget);
  });
  const standalone=page.locator('#standalone-packet');
  await standalone.scrollIntoViewIfNeeded();
  await showQuantumNavigation(standalone,true);
  const localEditor=standalone.locator('.playback input[type=number]');
  await localEditor.fill('-0.5');await localEditor.press('Tab');
  near(Number(await standalone.locator('canvas').first().getAttribute('data-time-fs')),-.5);
  const firstRange=Number(await standalone.locator('.playback input[type=range]').getAttribute('max'))*hbar;
  await localEditor.fill(String(firstRange+1));await localEditor.press('Enter');
  await standalone.locator('button[aria-pressed]').click();
  await page.waitForFunction(t=>+document.querySelector('#standalone-packet').shadowRoot.querySelector('canvas').dataset.timeFs>t,firstRange+1.001);
  const offscreenStart=Number(await standalone.locator('canvas').first().getAttribute('data-time-fs'));
  await main.scrollIntoViewIfNeeded();
  await standalone.evaluate(el=>new Promise(resolve=>{
    const observer=new IntersectionObserver(([entry])=>{
      if (!entry.isIntersecting) {observer.disconnect();setTimeout(resolve,300);}
    });observer.observe(el);
  }));
  const firstVisible=await standalone.evaluate(el=>new Promise(resolve=>{
    const observer=new IntersectionObserver(([entry])=>{
      if (entry.isIntersecting) {
        observer.disconnect();
        requestAnimationFrame(()=>resolve(+el.shadowRoot.querySelector('canvas').dataset.timeFs));
      }
    });observer.observe(el);el.scrollIntoView({block:'center'});
  }));
  assert.ok(firstVisible>offscreenStart+firstRange*.02,'The standalone clock advances while its canvas is offscreen');
  assert.equal((await state()).running,false);
  await standalone.locator('button[aria-pressed]').click();
  const times=()=>standalone.locator('canvas').evaluateAll(nodes=>nodes.map(c=>c.dataset.timeFs));
  const t=await times();
  assert.equal(t.length,4); assert.equal(new Set(t).size,1);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  assert.deepEqual(await times(),t);
  await standalone.getByRole('button',{name:'Play',exact:true}).click();
  await standalone.getByRole('button',{name:'Stop',exact:true}).click();
  assert.equal(await standalone.locator('button[aria-pressed]').getAttribute('aria-label'),'Play');
  assert.ok((await times()).every(fs=>Number(fs)===0));
  await standalone.evaluate(el=>el.remove());
  console.log('Verified projected axes, 3D navigation, split wave rendering, caption actions, and signed time and continuing playback on shared and standalone clocks.');
}
