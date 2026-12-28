import { showWavefunctionDetails } from './check-fixtures.mjs';
import { checkPageGestures } from './check-fixtures.mjs';
import assert from 'node:assert/strict';
import { checkArrowClearance } from './check-axes.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<.002,a+' differs from '+b);

function geometry(svg) {
  const yAxes=svg.querySelectorAll('g[data-axis=y] .shaft'), energy=yAxes[0];
  const origin=energy.x1.baseVal.value, box=svg.querySelector('clipPath rect').getBBox();
  const sides={};
  for (const side of svg.querySelectorAll('[data-sector]')) {
    const axis=side.querySelector('g[data-axis=x]'), shaft=axis.querySelector('.shaft');
    const x=shaft.x2.baseVal.value, y=shaft.y1.baseVal.value;
    const cap=[...axis.querySelectorAll('line:not(.shaft)')].find(t=>
      t.y1.baseVal.value<y && t.y2.baseVal.value>y);
    const labels=[...side.querySelectorAll('[data-label=tick] annotation')].map(a=>a.textContent);
    sides[side.dataset.sector]={start:shaft.x1.baseVal.value,x,headed:!!axis.querySelector('.head'),
      cap:cap && [cap.x1.baseVal.value,cap.x2.baseVal.value,y-cap.y1.baseVal.value,cap.y2.baseVal.value-y],labels};
  }
  const levels=[...svg.querySelectorAll('path.level')].map(p=>({p:+p.dataset.weight,x0:p.getPointAtLength(0).x,
    x1:p.getPointAtLength(p.getTotalLength()).x}));
  const bands=[...svg.querySelectorAll('path.band')].map(p=>{const b=p.getBBox();return [b.x,b.x+b.width];});
  const energyLabels=[...svg.querySelectorAll('[data-axis=energy][data-label=tick] annotation')];
  const yTicks=[...energy.parentNode.querySelectorAll('line:not(.shaft)')];
  return {origin,count:yAxes.length,sides,levels,bands,left:box.x,right:box.x+box.width,
    zeroLabels:svg.querySelectorAll('[data-axis=origin] annotation').length,
    energyZero:energyLabels.some(label=>Number(label.textContent)===0),
    tickAtBase:yTicks.some(tick=>Math.abs(tick.y1.baseVal.value-energy.y1.baseVal.value)<1e-6)};
}

async function checkFooter(chart) {
  const layout=await chart.evaluate(async svg=>{
    await document.fonts.ready;
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const frame=svg.getBoundingClientRect(), footer=svg.closest('figure').querySelector('figcaption');
    const x=svg.querySelector('g[data-axis=y] .shaft').x1.baseVal.value;
    const origin=new DOMPoint(x,0).matrixTransform(svg.getScreenCTM()).x;
    const box=el=>el && el.getBoundingClientRect().toJSON();
    return {origin,frame:frame.toJSON(),caption:box(footer.querySelector('.caption')),
      bound:box(footer.querySelector('[data-axis=bound]')),continuum:box(footer.querySelector('[data-axis=continuum]'))};
  });
  const {origin,frame,caption,bound,continuum}=layout;
  assert.ok(Math.abs((caption.left+caption.right)/2-origin)<1);
  assert.ok(caption.top>=frame.bottom && caption.left>=frame.left && caption.right<=frame.right);
  for (const title of [bound,continuum].filter(Boolean))
    assert.ok(title.top<caption.bottom && caption.top<title.bottom);
  if (bound) assert.ok(Math.abs(bound.left-frame.left)<1 && bound.right<caption.left);
  if (continuum) assert.ok(Math.abs(continuum.right-frame.right)<1 && continuum.left>caption.right);
}

function checkCap(g) {
  const b=g.sides.bound;
  assert.equal(b.headed,false);
  assert.ok(b.cap);
  near(b.cap[0],b.x);near(b.cap[1],b.x);near(b.cap[2],b.cap[3]);
  assert.equal(b.labels.filter(s=>s==='1').length,1);
  assert.ok(b.labels.every(s=>Number(s)>=0 && Number(s)<=1));
  for (const level of g.levels) near((g.origin-level.x1)/(g.origin-b.x),level.p);
}

export async function checkSpectrum(browser,url=new URL('../OneDimSchroedinger.html',import.meta.url).href) {
  const page=await browser.newPage({locale:'en',viewport:{width:1150,height:850}});
  try {
    await page.context().setOffline(true);
    await page.goto(url);
    const main=page.locator('#primary'), viewer=page.locator('#packets');
    await main.evaluate(p=>{p.playback.pause();p.selectPotential('morse');});
    const top=await main.evaluate(p=>p.potential.levels.at(-1));
    const weight=async p=>{
      // The mixed Morse preset interpolates between the last level and a continuum of mean 1 eV.
      await main.evaluate((w,e)=>w.energy=e,top+(1-p)*(1-top));
      await page.waitForFunction(p=>{
        const line=document.querySelector('#evolving [data-preset-spectrum] path.level');
        return line && Math.abs(+line.dataset.weight-p)<1e-8;
      },p);
    };
    await page.locator('#evolving [data-source][value=coherent]').check();
    await showWavefunctionDetails(page);
    const chart=page.locator('#evolving [data-preset-spectrum] svg[role=img]');
    await viewer.scrollIntoViewIfNeeded();
    await weight(.5999);
    const mixed=await chart.evaluate(geometry);
    assert.equal(mixed.count,1);assert.equal(mixed.zeroLabels,1);
    near(mixed.sides.bound.start,mixed.origin);near(mixed.sides.continuum.start,mixed.origin);
    assert.ok(mixed.sides.bound.headed && mixed.sides.bound.x<mixed.origin && mixed.sides.continuum.x>mixed.origin);
    assert.ok(mixed.sides.continuum.headed);
    assert.ok(mixed.energyZero);
    await checkFooter(chart);
    await page.setViewportSize({width:320,height:810});
    for (const language of ['ru','de','en']) {
      await page.locator('#language').selectOption(language);
      await checkFooter(chart);
    }
    for (const [probability,side] of [[.00001,'bound'],[.99999,'continuum']]) {
      await weight(probability);
      await checkFooter(chart);
      const power=chart.locator('[data-sector='+side+'] [data-label=title] math');
      assert.match(await power.locator('annotation').textContent(),/10/);
      const factor=await power.evaluate(math=>{
        const times=[...math.querySelectorAll('mi,mo')].find(n=>n.textContent==='×');
        return {size:parseFloat(getComputedStyle(times).fontSize)/parseFloat(getComputedStyle(math).fontSize),
          spaces:[times.previousElementSibling,times.nextElementSibling].map(s=>s.getAttribute('width'))};
      });
      assert.deepEqual(factor.spaces,['0.167em','0.167em']);assert.ok(Math.abs(factor.size-.8)<.01);
    }
    await weight(.5999);
    await page.setViewportSize({width:1150,height:850});
    await checkArrowClearance(chart);
    for (const level of mixed.levels) {near(level.x0,mixed.origin);assert.ok(level.x1<mixed.origin);}
    assert.ok(mixed.bands.length && mixed.bands.every(([a,b])=>a>=mixed.origin-.002 && b>mixed.origin));

    await chart.press('-');await chart.press('-');await chart.press('-');
    const zoomed=await chart.evaluate(geometry);
    checkCap(zoomed);
    assert.ok(zoomed.sides.bound.x>zoomed.left+5 && zoomed.sides.continuum.headed);
    await chart.press('Home');
    assert.ok((await chart.evaluate(geometry)).sides.bound.headed);
    // Exercise the wheel at the same shared origin as the keyboard zoom.
    await checkPageGestures(chart);
    await chart.evaluate(svg=>{
      const r=svg.getBoundingClientRect();
      svg.dispatchEvent(new WheelEvent('wheel',{buttons:1,clientX:r.x+r.width*.5,clientY:r.y+r.height*.5,
        deltaY:100,ctrlKey:true,bubbles:true,cancelable:true}));
    });
    checkCap(await chart.evaluate(geometry));
    await chart.press('Home');
    await weight(.6);
    const strong=await chart.evaluate(geometry);checkCap(strong);near(strong.sides.bound.x,strong.left);
    await chart.press('=');checkCap(await chart.evaluate(geometry));
    await viewer.evaluate((w,lo)=>w.energyScale={min:lo,max:3,pixels:250},top+.1);
    await chart.locator('.level').waitFor({state:'detached'});
    checkCap(await chart.evaluate(geometry));
    await viewer.evaluate(w=>w.energyScale=document.querySelector('#primary').energyScale);

    await main.evaluate(p=>{p.selectPotential('oscillator');p.level=1;});
    await chart.locator('[data-sector=continuum]').waitFor({state:'detached'});
    const bound=await chart.evaluate(geometry);checkCap(bound);
    await checkFooter(chart);
    near(bound.origin,bound.right);near(bound.levels[0].p,1);near(bound.levels[0].x1,bound.left);
    await main.evaluate(p=>{p.selectPotential('morse');p.energy=2;});
    await chart.locator('[data-sector=continuum]').waitFor();
    await chart.locator('[data-sector=bound]').waitFor({state:'detached'});
    for (let i=0;i<8;i++) await chart.press('-');
    const continuum=await chart.evaluate(geometry);
    await checkFooter(chart);
    near(continuum.origin,continuum.left);assert.equal(continuum.count,1);
    assert.ok(continuum.sides.continuum.headed && continuum.sides.continuum.labels.some(n=>Number(n)>1));
    const range=async()=>chart.evaluate(svg=>[+svg.dataset.min,+svg.dataset.max]);
    await viewer.evaluate(w=>w.energyScale={min:-2,max:8,pixels:250});
    await chart.press('Home');assert.deepEqual(await range(),[-2,8]);
    for (let i=0;i<4;i++) await chart.press('ArrowUp');
    for (let i=0;i<5;i++) await chart.press('ArrowDown');
    near((await range())[0],-3);
    assert.ok((await chart.evaluate(geometry)).energyZero);
    await chart.press('Home');near((await range())[0],-2);
    // The true Coulomb ground level can lie below the main plot's list of visible levels.
    const ground=await main.evaluate(p=>{
      p.selectPotential('coulomb');
      const ground=p.potential.levels[0];
      p.potential.setNumber('charge',2);
      return 4*ground;
    });
    await viewer.evaluate(w=>w.energyScale={min:0,max:100,pixels:250});
    for (let i=0;i<7;i++) await chart.press('ArrowDown');
    near((await range())[0],ground);
    // At strong screening the Yukawa well loses its last bound state.
    await main.evaluate(p=>p.selectPotential('yukawa'));
    await viewer.evaluate(w=>w.energyScale={min:-2,max:8,pixels:250});
    assert.deepEqual(await range(),[-2,8]);
    await main.evaluate(p=>p.potential.setNumber('screening',4));
    assert.equal(await main.evaluate(p=>p.potential.levels.length),0);
    assert.deepEqual(await range(),[0,10]);
    await main.evaluate(p=>p.selectPotential('oscillator'));
    await viewer.evaluate(w=>w.energyScale={min:-8,max:-2,pixels:250});
    assert.deepEqual(await range(),[0,6]);
    // Put the 10 eV tick just inside the plot boundary, directly behind the head.
    await viewer.evaluate(w=>w.energyScale={min:0,max:10.001,pixels:250});
    await chart.press('Home');
    assert.ok((await chart.locator('[data-axis=energy][data-label=tick] annotation').allTextContents()).includes('10'));
    await checkArrowClearance(chart);
    await viewer.evaluate(w=>w.energyScale={min:0,max:10,pixels:250});
    await chart.press('Home');assert.deepEqual(await range(),[0,10]);
    const zero=await chart.evaluate(geometry);
    assert.equal(zero.tickAtBase,false);assert.equal(zero.energyZero,false);assert.equal(zero.zeroLabels,1);
    await chart.scrollIntoViewIfNeeded();
    const box=await chart.evaluate(svg=>{
      const b=svg.querySelector('clipPath rect').getBBox();
      const p=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(svg.getScreenCTM());
      return {x:p.x,y:p.y};
    });
    const originBefore=(await chart.evaluate(geometry)).origin;
    await page.mouse.move(box.x,box.y);await page.mouse.down();
    await page.mouse.move(box.x+40,box.y,{steps:5});await page.mouse.up();
    assert.deepEqual(await range(),[0,10]);
    await chart.press('ArrowDown');assert.deepEqual(await range(),[0,10]);
    await chart.press('ArrowUp');near((await range())[0],1);
    await page.mouse.move(box.x,box.y);await page.mouse.down();
    await page.mouse.move(box.x,box.y+55,{steps:5});await page.mouse.up();
    const [panLow,panHigh]=await range();assert.ok(panLow>1);near(panHigh-panLow,10);
    near((await chart.evaluate(geometry)).origin,originBefore);
    await chart.press('=');const [zoomLow,zoomHigh]=await range();near(zoomHigh-zoomLow,8);
    await viewer.evaluate(w=>w.energyScale={...w.energyScale,pixels:282});
    assert.deepEqual(await range(),[zoomLow,zoomHigh]);
    await checkArrowClearance(chart);
    await chart.press('Home');assert.deepEqual(await range(),[0,10]);
    await chart.press('=');
    await viewer.evaluate(w=>w.energyScale={...w.energyScale,max:12});
    assert.deepEqual(await range(),[0,12]);
    console.log('Verified translated spectrum captions beneath the shared origin, potential-dependent energy limits and zero ticks, navigation, the 60% threshold and single-sector axes.');
  } finally { await page.close(); }
}
