import assert from 'node:assert/strict';
import { showQuantumView } from './check-fixtures.mjs';
import { pixels } from './check-wigner-display.mjs';
import { PhaseViewport, PlotArea, QuantumPort, SharedPotential } from './build/js/solver.mjs';
import { SpatialCamera } from './spatial-camera.js';

export function checkMarginSamples() {
  const model=new SharedPotential(), port=new QuantumPort(model), plane=new PhaseViewport(), space=new SpatialCamera();
  model.select('well');
  port.configure('selected',18,0,false);
  plane.resizePlot(new PlotArea(744,356,52,44,672,309));
  const home=port.densityWindow(plane,0), k=Math.sqrt(port.energy*model.mass/3.80998212);
  for (const extended of [port.densityWindow(plane,0,true),space.sample(port,'scatter3d',0,true)]) {
    assert.ok(extended.x[0]<home.x[0] && extended.x.at(-1)>home.x.at(-1));
    assert.equal(extended.positionLimit,home.positionLimit);
    const dx=extended.x.at(-1)-home.x.at(-1), c=Math.cos(k*dx), s=Math.sin(k*dx);
    const re=home.y.at(-1), im=home.z.at(-1);
    assert.ok(Math.abs(extended.y.at(-1)-re*c+im*s)<1e-8);
    assert.ok(Math.abs(extended.z.at(-1)-re*s-im*c)<1e-8);
  }
  assert.equal(plane.xmax,home.x.at(-1));
}

// Measure coverage across a stroke or fill against the paper at the end of its margin.
async function checkRamp(locator, at, band, halfStroke=0) {
  const fractions=[-.25,.2,.5,.8,1.3];
  const offsets=Array.from({length:2*halfStroke+1},(_,i)=>i-halfStroke);
  const samples=await pixels(locator,fractions.flatMap(t=>offsets.map(d=>at(t*band,d))));
  const paper=samples.at(-1);
  const strength=rgb=>Math.hypot(...rgb.map((v,i)=>v-paper[i]));
  const levels=fractions.map((_,i)=>Math.max(...samples.slice(i*offsets.length,(i+1)*offsets.length).map(strength)));
  assert.ok(levels[0]>12,'visible inside the plot: '+levels);
  for (let i=1;i<levels.length;i++) {
    assert.ok(Math.abs(levels[i]/levels[0]-Math.max(0,1-fractions[i]))<.16,'fade across the margin: '+levels);
  }
}

export async function checkPlotFades(browser, url=new URL('../OneDimSchroedinger.html',import.meta.url).href) {
  const page=await browser.newPage({locale:'en',viewport:{width:1150,height:940},deviceScaleFactor:1});
  try {
    await page.context().setOffline(true);
    await page.goto(url);
    const main=page.locator('#primary'), svg=main.locator('svg');
    await main.evaluate(p=>{p.playback.pause(); p.selectPotential('well'); p.energy=18;});
    const viewer=page.locator('#packets');
    await page.locator('#evolving [data-source][value=selected]').check();
    await showQuantumView(viewer,'phaseDensity');
    const pane=viewer.locator('[data-view=phaseDensity]'), canvas=pane.locator('canvas');
    // Hide unrelated marks so the sample measures the requested stroke alone.
    await main.evaluate(el=>{
      const style=document.createElement('style');
      style.textContent='.axes,[data-handle],.hit{visibility:hidden} '+
        'svg.test-grid polyline,svg.test-potential .grid,svg.test-potential polyline:not(.potential){visibility:hidden}';
      el.shadowRoot.append(style);
    });
    for (const theme of ['projector','monitor']) {
      await page.locator('#theme').selectOption(theme);
      await svg.press('Home');
      for (const kind of ['grid','potential']) {
        const {right,y,band}=await svg.evaluate((el,kind)=>{
          el.classList.remove('test-grid','test-potential');
          el.classList.add('test-'+kind);
          const box=el.querySelector('clipPath rect').getBBox(), right=box.x+box.width;
          const grid=[...el.querySelectorAll('.grid line')].find(l=>l.y1.baseVal.value===l.y2.baseVal.value);
          const line=el.querySelector('polyline.potential').points;
          const mask=el.querySelector('mask');
          return {right,y:kind==='grid' ? grid.y1.baseVal.value : line.getItem(line.length-1).y,
            band:mask.x.baseVal.value+mask.width.baseVal.value-right};
        },kind);
        await checkRamp(svg,(d,j)=>[right+d,y+j],band,2);
      }
      // Carry the left edge past +ℓ/2 so both samples lie on the zero exterior.
      for (let i=0;i<8;i++) await svg.press('ArrowRight');
      const pinned=await svg.evaluate(el=>{
        const left=el.querySelector('clipPath rect').x.baseVal.value;
        const line=el.querySelector('polyline.potential').points;
        return {left,axis:el.querySelector('[data-axis=y] .shaft').x1.baseVal.value,y:line.getItem(line.length-1).y};
      });
      assert.equal(pinned.left,pinned.axis);
      const [outside,inside,ink]=await pixels(svg,[-4,2,12].map(dx=>[pinned.left+dx,pinned.y]));
      assert.deepEqual(inside,ink);
      assert.notDeepEqual(outside,ink);
      await svg.press('Home');
      await pane.scrollIntoViewIfNeeded();
      await canvas.press('Home');
      await pane.locator('[data-potential]').waitFor();
      const g=await pane.evaluate(el=>{
        const svg=el.querySelector('svg'), box=svg.querySelector('clipPath rect').getBBox();
        const frame=el.getRootNode().host.sceneAt(0,'phaseDensity');
        const rho=(frame.y.at(-1)**2+frame.z.at(-1)**2)/frame.positionLimit;
        const rail=el.querySelector('.density-scale .shaft');
        const zero=rail.y2.baseVal.value, one=rail.y1.baseVal.value;
        const right=box.x+box.width, y=zero+.5*Math.min(1,rho)*(one-zero);
        const mask=svg.querySelector('mask');
        return {right,y,band:mask.x.baseVal.value+mask.width.baseVal.value-right};
      });
      await checkRamp(canvas,(d)=>[g.right+d,g.y],g.band);
      // Zero starts halfway up the window. Leave a tenth of its height above zero.
      for (let i=0;i<4;i++) await canvas.press('ArrowDown');
      const {x,top,band}=await pane.evaluate(el=>{
        const svg=el.querySelector('svg'), box=svg.querySelector('clipPath rect').getBBox();
        return {x:box.x+.88*box.width,top:box.y,band:box.y-svg.querySelector('mask').y.baseVal.value};
      });
      await checkRamp(canvas,d=>[x,top-d],band);
    }
    console.log('Verified continued wave samples and the rendered grid, potential and phase-fill margins in both themes.');
  } finally { await page.close(); }
}
