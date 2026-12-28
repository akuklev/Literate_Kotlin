import { scrollPlot, checkPageGestures, restorePageScale } from './check-fixtures.mjs';
import assert from 'node:assert/strict';
import { heatmapLayout, wignerAt } from './heatmap.js';

const near = (a,b,tol=1e-7) => assert.ok(Math.abs(a-b) < tol, a + ' differs from ' + b);

export async function checkHeatmapKeys(widget) {
  const pane=widget.locator('[data-view=heatmap]');
  await pane.locator('.phase-corner i').waitFor();
  await pane.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const boxes=await pane.evaluate(el=>{
    const box=selector=>el.querySelector(selector)?.getBoundingClientRect().toJSON();
    const numbers=[...el.querySelectorAll('.ramp span')].map(node=>{
      const range=document.createRange();range.selectNodeContents(node);
      return range.getBoundingClientRect().toJSON();
    });
    const key=el.querySelector('.planck-key')?.cloneNode(true);
    key?.querySelector('annotation')?.remove();
    return {stage:box('.stage'),field:box('rect.border'),wheel:box('.phase-corner i'),corner:box('.phase-corner'),numbers,
      phaseFont:parseFloat(getComputedStyle(el.querySelector('.dial')).fontSize),
      rootFont:parseFloat(getComputedStyle(document.documentElement).fontSize),
      phaseLabels:[...el.querySelectorAll('.dial math')].map(node=>node.getBoundingClientRect().toJSON()),
      stripe:box('.ramp i'),ramp:box('.ramp'),orbit:box('.planck-key'),x:box('.formula.x'),reset:box('.reset'),
      position:box('[data-title=position] math'),momentum:box('[data-title=momentum] math'),
      keys:box('.heatmap-keys'),keyHeight:el.querySelector('.heatmap-keys').clientHeight,keyText:key?.textContent.trim(),
      keyBackgrounds:[...el.querySelectorAll('.heatmap-keys,.planck-key,.ramp')].map(n=>getComputedStyle(n).backgroundColor),
      ticks:[...el.querySelectorAll('[data-axis=x][data-label=tick] math')].map(n=>n.getBoundingClientRect().bottom),
      contourLabel:el.querySelector('.planck-cells')?.getAttribute('aria-label')};
  });
  const {stage,field,wheel,position,ramp,orbit,momentum,stripe,x,reset}=boxes;
  const cx=r=>(r.left+r.right)/2, cy=r=>(r.top+r.bottom)/2;
  const layout=heatmapLayout(stage.width,stage.height,boxes.keyHeight);
  assert.ok(boxes.keyBackgrounds.every(color=>color==='rgba(0, 0, 0, 0)'));
  assert.ok(boxes.ticks.length && boxes.ticks.every(bottom=>bottom<=boxes.keys.top+.5),
    'Position tick numbers must clear the transparent legend row');
  assert.deepEqual(await pane.locator('.marginal-label math annotation').allTextContents(),
    ['\\lvert\\varphi(x)\\rvert^2','\\lvert\\widehat{\\varphi}(k)\\rvert^2']);
  for (const [label,plot,u,v] of [[position,layout.position,.25,.5],[momentum,layout.momentum,.5,.75]]) {
    near(cx(label),stage.left+plot.left+u*(plot.right-plot.left),.8);
    near(cy(label),stage.top+plot.top+v*(plot.bottom-plot.top),.8);
    assert.ok(label.left>=stage.left+plot.left-1 && label.right<=stage.left+plot.right+1 &&
      label.top>=stage.top+plot.top-1 && label.bottom<=stage.top+plot.bottom+1,'Marginal formula fits its plot');
  }
  const {corner,phaseFont,rootFont}=boxes;
  const originalDiameter=Math.min(2.8*rootFont,Math.max(4,corner.width-2*phaseFont),Math.max(4,corner.height-2.4*phaseFont));
  const roomLeft=momentum.right-corner.left-1.15*phaseFont, roomBelow=corner.bottom-position.top;
  near(wheel.width,Math.min(1.25*originalDiameter,roomLeft,roomBelow),.2);
  near(wheel.height,wheel.width,.1);
  near(wheel.top,position.top,.25);
  near(wheel.right,momentum.right,.25);
  assert.ok(boxes.phaseLabels.every(r=>r.left>=field.right-1 && r.right<=stage.right+1 && r.top>=stage.top-1 && r.bottom<=field.top+1),
    'Phase labels stay inside the empty corner');
  assert.ok(wheel.left>=field.right-1 && wheel.bottom<=field.top+1);
  near(cx(x),cx(field),.8);
  near(cy(x),cy(ramp),1);near(cy(ramp),cy(reset),1);
  near(cx(ramp),(x.right+reset.left)/2,5);
  assert.ok(ramp.left>=x.right && ramp.right<=reset.left && x.top>=field.bottom);
  const [negative,zero,positive]=boxes.numbers;
  assert.ok(negative.right+.5<=zero.left && zero.right+.5<=positive.left,'Wigner scale numbers must be distinct');
  assert.ok(boxes.numbers.every(number=>number.bottom<=stripe.top+.5),'Numbers sit above the stripe');
  near(cx(zero),cx(ramp),1.5);
  if (orbit) {
    near(cy(orbit),cy(reset),1);
    assert.ok(orbit.left-stage.left<=6 && orbit.right<=x.left+1);
    assert.equal(boxes.keyText,boxes.contourLabel);
    assert.match(boxes.keyText,/ n·h$/u);
  }
  const resetButton=pane.locator('.reset');
  if (await pane.locator('.pane-caption').count() && !await resetButton.isVisible()) {
    const horizontal=()=>pane.locator('.ramp').evaluate(el=>el.getBoundingClientRect().left-el.closest('section').getBoundingClientRect().left);
    const before=await horizontal();
    await pane.locator('svg[role=application]').press('+');
    await resetButton.waitFor();
    near(await horizontal(),before,.5);
    await resetButton.click();
    await resetButton.waitFor({state:'hidden'});
    near(await horizontal(),before,.5);
  }
}

export async function checkHeatmap(page) {
  // Distinguish both GPU triangles from bilinear interpolation, including the last vertex.
  const tile = {x:[-1,1], y:[0,1], z:[0,2,4,0]};
  near(wignerAt(tile,-.5,.25), 1.5);
  near(wignerAt(tile,.5,.75), 1.5);
  near(wignerAt(tile,1,1), 0);
  assert.equal(wignerAt(tile,2,1), null);

  const phase = page.locator('#packets'), main = page.locator('#primary');
  const svg = phase.locator('svg[role=application]'), probe = phase.locator('.probe');
  const read = () => probe.locator('data').evaluateAll(nodes => nodes.map(n => Number(n.value)));
  async function screen(u,v) {
    return svg.evaluate((el,[u,v]) => {
      const r=el.querySelector('clipPath rect').getBBox();
      const p=new DOMPoint(r.x+u*r.width,r.y+(1-v)*r.height).matrixTransform(el.getScreenCTM());
      return {x:p.x,y:p.y};
    },[u,v]);
  }
  async function point(u,v) {
    await svg.scrollIntoViewIfNeeded();
    const {x,y}=await screen(u,v);
    await page.mouse.move(x,y);
    await probe.waitFor();
    return read();
  }
  async function span() { const lo=await point(.25,.5), hi=await point(.75,.5); return 2*(hi[0]-lo[0]); }

  const field = await phase.evaluate(el=>{
    const f=el.sceneAt();
    let peak=0;
    f.z.forEach((w,i)=>{ if(w>f.z[peak]) peak=i; });
    return { width:f.x.at(-1)-f.x[0], peak:f.z[peak],
      u:(peak%f.x.length)/(f.x.length-1), v:Math.floor(peak/f.x.length)/(f.y.length-1) };
  });
  assert.ok((await point(.5,.5))[2] < -.31);
  near((await point(field.u,field.v))[2],field.peak,.0005);
  const before = await main.evaluate(el=>el.viewport);
  // WheelEvent uses integer CSS pixels even when PointerEvent retains subpixels.
  const wheelAt = await screen(.36,.42);
  await page.mouse.move(Math.round(wheelAt.x),Math.round(wheelAt.y));
  const anchor = await read();
  await checkPageGestures(svg);
  await scrollPlot(page,0,-100);
  await phase.getByRole('button',{name:'Reset view'}).waitFor();
  const after = await read();
  for(let i=0;i<3;i++) near(after[i],anchor[i],.001);
  const zoomed=await span();
  assert.ok(zoomed < field.width*.85 && zoomed > field.width*.7);

  await point(.5,.5);
  const old = await read();
  await scrollPlot(page,16.5,9.5);
  await page.waitForFunction(x=> +document.querySelector('#packets').shadowRoot.querySelector('.probe data').value > x, old[0]);
  const panned=await read();
  assert.ok(panned[0]>old[0] && panned[1]<old[1]);
  near(await span(),zoomed,.001);
  await svg.press('Home');
  near(await span(),field.width,.001);

  const dest=await screen(.52,.63);
  const grabbed=await point(.32,.43);
  await page.mouse.down(); await page.mouse.move(dest.x,dest.y,{steps:5}); await page.mouse.up();
  const dropped=await read();
  near(dropped[0],grabbed[0],.02); near(dropped[1],grabbed[1],.02);
  await svg.press('Home');
  assert.deepEqual(await main.evaluate(el=>el.viewport),before);

  await point(.3,.4);
  const pinchAnchor=await read();
  await page.mouse.down();
  await svg.evaluate((el,p)=>{
    for (const [type,scale] of [['gesturestart',1],['gesturechange',2],['gestureend',2]])
      el.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{clientX:p.x,clientY:p.y,scale}));
  },await screen(.3,.4));
  await page.mouse.up();
  near((await read())[0],pinchAnchor[0],.001);
  near(await span(),field.width/2,.001);
  await svg.press('Home');

  const touch=await page.context().newCDPSession(page);
  const contact=async(id,u)=>({id,...await screen(u,.6),radiusX:2,radiusY:2});
  const left=await contact(1,.25), right=await contact(2,.45), wider=await contact(2,.65);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[left,right]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[left,wider]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await restorePageScale(page, touch);
  await touch.detach();
  near(await span(),field.width,.04);
  await svg.press('Home'); await svg.press('-');
  const exterior = await point(.01,.01);
  assert.equal(exterior.length,3);
  assert.ok(Number.isFinite(exterior[2]));
  const extended = await phase.evaluate(el => {
    const f = el.sceneAt();
    return [f.x[0], f.x.at(-1), f.y[0], f.y.at(-1)];
  });
  assert.ok(extended[0] <= exterior[0] && extended[2] <= exterior[1] && extended[1]-extended[0] > field.width);
  await phase.getByRole('button',{name:'Reset view'}).click();

  const labels=async()=>phase.locator('.formula math annotation').allTextContents();
  assert.ok((await labels()).some(text=>text.includes('hbar')));
  assert.ok((await labels()).some(text=>text.includes('widehat')));
  for(const name of ['x','y']) {
    assert.ok(await svg.locator('g[data-axis='+name+'] line').count()>10);
    assert.ok(await svg.locator('[data-axis='+name+'][data-label=tick] math mn').count()>1);
  }
  assert.equal(await svg.locator('.head').count(),0);
  assert.equal(await svg.locator('.opposite-ticks text, .opposite-ticks math').count(),0);
  const borders = await svg.evaluate(el => {
    const a=el.querySelector('rect.border').getBBox();
    const lines=[...el.querySelectorAll('.opposite-ticks line')].map(l=>['x1','y1','x2','y2'].map(k=>l[k].baseVal.value));
    const near=(a,b)=>Math.abs(a-b)<.001;
    return lines.length===el.querySelectorAll('g[data-axis] line:not(.shaft)').length && lines.every(([x,y,u,v])=>
      (near(y,a.y) && near(u,x) && v>y) || (near(x,a.x+a.width) && near(v,y) && u<x));
  });
  assert.ok(borders);
  const topLabels=phase.locator('[data-title=position] math annotation');
  const densityLabel='\\lvert\\varphi(x)\\rvert^2';
  assert.deepEqual(await topLabels.allTextContents(),[densityLabel]);
  await checkHeatmapKeys(phase);
  const overlayBefore=await svg.innerHTML();
  const timeBefore=await phase.locator('[data-view=heatmap] canvas').getAttribute('data-time-fs');
  await main.evaluate(el=>{el.view='time density';});
  await page.waitForFunction(previous=>{
    const root=document.querySelector('#packets').shadowRoot;
    return root.querySelector('.playback button[aria-pressed=true]') &&
      root.querySelector('[data-view=heatmap] canvas').dataset.timeFs!==previous;
  },timeBefore);
  assert.deepEqual(await topLabels.allTextContents(),[densityLabel]);
  assert.ok(await svg.innerHTML()===overlayBefore,'Playback added a trace to the stationary density marginal');
  near((await point(.5,.5))[2],-.31825,.001);

  await page.locator('#evolving [data-source][value=coherent]').check();
  const sample=await point(.66,.5);
  await page.waitForFunction(old=>{
    const w=document.querySelector('#packets').shadowRoot.querySelector('.probe strong data');
    return w && Math.abs(+w.value-old)>.002;
  },sample[2]);
  // Read the two clocks in a single browser task, between animation frames.
  const snapshot=await phase.evaluate(el=>{
    let time;
    const unsubscribe=el.playback.subscribe(t=>{time=t;}); unsubscribe();
    const [x,k,w]=Array.from(el.shadowRoot.querySelectorAll('.probe data'),n=>+n.value);
    const [e0,e1]=el.potential.levels;
    const f=el.sceneAt((time%(4*Math.PI/(e1-e0)))*.6582119569);
    const i=Math.floor((x-f.x[0])/(f.x[1]-f.x[0])), j=Math.floor((k-f.y[0])/(f.y[1]-f.y[0]));
    const n=f.x.length, a=j*n+i;
    return {x,k,w,cell:{x:[f.x[i],f.x[i+1]],y:[f.y[j],f.y[j+1]],z:[f.z[a],f.z[a+1],f.z[a+n],f.z[a+n+1]]}};
  });
  near(wignerAt(snapshot.cell,snapshot.x,snapshot.k),snapshot.w,1e-8);
  assert.equal(await phase.locator('.playback button[aria-pressed]').getAttribute('aria-pressed'),'true');
  await main.evaluate(el=>{el.view='real';});
  await phase.locator('.playback button[aria-pressed=false]').waitFor({state:'attached'});
  await page.locator('#evolving [data-source][value=selected]').check();

  const size=page.viewportSize();
  await page.setViewportSize({width:390,height:800});
  await phase.scrollIntoViewIfNeeded();
  const fit=await phase.evaluate(el=>{
    const s=el.shadowRoot, stage=s.querySelector('.stage').getBoundingClientRect();
    const plot=s.querySelector('rect.border').getBoundingClientRect();
    const at=tag=>s.querySelector(tag).getBoundingClientRect();
    return stage.right<=el.getBoundingClientRect().right && Math.abs(at('[data-marginal=position]').bottom-plot.top)<.05 &&
      Math.abs(at('[data-marginal=momentum]').left-plot.right)<.05 && at('[data-title=momentum]').right<=stage.right;
  });
  assert.ok(fit,'Both marginals and their labels fit on a narrow screen');
  assert.ok((await point(.5,.5))[2]<-.31);
  const marginal=await phase.locator('[data-title=momentum]').boundingBox();
  await page.mouse.move(marginal.x,marginal.y);
  assert.equal(await probe.count(),0);
  await page.setViewportSize(size);
  await page.locator('#language').selectOption('de');
  await phase.scrollIntoViewIfNeeded();
  const nums=await svg.locator('[data-axis=x][data-label=tick] math mn').allTextContents();
  assert.ok(nums.some(n=>n.includes(',')));
  await point(.5,.5); assert.match(await probe.locator('strong data').innerText(),/,/);
  await page.locator('#language').selectOption('en');
  console.log('Verified marginal label and phase-wheel positions, stable legend spacing, signed pointer values, pan, zoom and linked playback.');
}
