import assert from 'node:assert/strict';
import { showQuantumView } from './check-fixtures.mjs';
import { SharedPotential, QuantumPort } from './build/js/solver.mjs';
import { wignerPalette } from './wigner-palette.js';

const tau = 2*Math.PI;
const near = (a,b,tol=1e-8) => assert.ok(Math.abs(a-b) <= tol, a+' differs from '+b);
// Integrate positive branches independently of the action solver. Vertical steps have zero width.
function upperArea(contour) {
  let area = 0;
  for (const line of contour.paths) {
    for (let i=2;i<line.length;i+=2)
      area += (line[i]-line[i-2])*(Math.max(0,line[i+1])+Math.max(0,line[i-1]));
  }
  return area;
}

export function checkPlanckCells() {
  const m = new SharedPotential(), p = new QuantumPort(m);
  const physical = () => p.planckContours(-50,100,-25,25);
  m.select('box');
  for (const c of physical().slice(0,5)) {
    near(upperArea(c),tau*c.number);
    near(c.energy,3.80998212/m.mass*(c.number*Math.PI/m.width)**2);
  }
  const original=physical();
  assert.equal(physical(),original);
  m.setNumber('width',4);
  const wider=physical();
  assert.notEqual(wider,original); near(wider[0].energy/original[0].energy,9/16);
  assert.deepEqual(p.planckContours(7,8,-2,2),[]);
  m.select('oscillator');
  for (const c of physical().slice(0,5)) {
    near(upperArea(c)/tau,c.number,.0005);
    near(c.energy,c.number*2*m.levels[0]);
    near(c.eigenEnergy,(2*c.number-1)*m.levels[0]);
  }
  const fixed=physical();
  p.configure('coherent',8,2,false); p.scene('heatmap',.3);
  assert.equal(physical(),fixed);
  m.select('coulomb');
  const ladder=physical();
  assert.ok(ladder.length>10 && ladder.at(-1).opacity>=1/255 && .85/(ladder.at(-1).number+1)**1.4<1/255);
  ladder.forEach((c,i)=>{
    if (i) assert.ok(c.opacity<ladder[i-1].opacity);
    near(Math.PI*14.39964548*m.charge/Math.sqrt(-c.energy*3.80998212/m.mass),tau*c.number);
    for(const line of c.paths) for(let j=0;j<line.length;j+=2) {
      if (line[j]===0) continue;
      near(m.valueAt(line[j])+3.80998212/m.mass*line[j+1]**2,c.energy,1e-8);
    }
  });
  assert.deepEqual(p.planckContours(-8,-3,-9,9),[]);
  m.select('yukawa'); m.setNumber('screening',0);
  near(physical()[2].energy,ladder[2].energy);
  m.setNumber('screening',.6);
  const screened=physical()[0], a=3.80998212/m.mass;
  // Midpoints in sqrt(x) regularize the integrable singularity at the origin.
  let outer=1;
  while (m.valueAt(outer)<screened.energy) outer*=2;
  let count=0;
  const du=Math.sqrt(outer)/20000;
  for(let i=0;i<20000;i++) {
    const u=(i+.5)*du;
    count+=4*u*du*Math.sqrt(Math.max(0,(screened.energy-m.valueAt(u*u))/a));
  }
  near(count/tau,1,1e-5);
  m.setNumber('screening',4);
  assert.equal(m.levels.length,0);
  assert.deepEqual(physical(),[]);
  assert.equal(p.partialCellOnly,false);
  for (const kind of ['morse','mie']) {
    m.select(kind);
    for(const c of physical()) {
      near(upperArea(c)/tau,c.number,.001);
      assert.ok(c.number<=m.levels.length && c.energy<0);
    }
  }
  m.select('well');
  assert.ok(physical().length);
  for (const c of physical()) {
    near(upperArea(c),tau*c.number);
    near(c.energy,m.bottom+3.80998212/m.mass*(c.number*Math.PI/m.width)**2);
    assert.ok(c.energy<0);
    const positions=c.paths.flatMap(path=>[...path].filter((_,i)=>!(i%2)));
    near(Math.min(...positions),-m.radius);
    near(Math.max(...positions),m.radius);
  }
  m.setNumber('width',.1);
  assert.ok(m.levels.length && p.partialCellOnly);
  assert.deepEqual(physical(),[]);
  m.select('wall');
  near(upperArea(physical()[0]),tau);
  m.select('freehand');
  assert.ok(p.partialCellOnly);
  m.setNumber('mass',10); m.setNumber('right',19); m.insert(3.9,.3);
  for (const mode of ['smooth','linear','steps']) {
    m.interpolate(mode);
    const cells=physical();
    assert.ok(cells.length>0 && cells.length<=m.levels.length);
    for (const c of cells) near(upperArea(c)/tau,c.number,.001);
    if (mode!=='steps') assert.ok(cells[0].paths.length>=4,'separated pockets');
  }
  console.log('Verified integer Planck areas, mass and width dependence, finite thresholds, separated pockets and the Coulomb ladder.');
}

async function paintedContours(stage) {
  const overlay=stage.locator('rect.planck-cells');
  await overlay.evaluate(n=>{n.style.visibility='hidden';});
  const bare=(await stage.screenshot()).toString('base64');
  await overlay.evaluate(n=>{n.style.visibility='';});
  const painted=(await stage.screenshot()).toString('base64');
  return stage.evaluate(async (node,{bare,painted})=>{
    async function pixels(data) {
      const im=new Image(); im.src='data:image/png;base64,'+data; await im.decode();
      const c=document.createElement('canvas'); c.width=im.width; c.height=im.height;
      const ctx=c.getContext('2d'); ctx.drawImage(im,0,0);
      return {data:ctx.getImageData(0,0,c.width,c.height).data,width:c.width};
    }
    const {data:before,width}=await pixels(bare), {data:after}=await pixels(painted);
    const field=node.querySelector('rect.border').getBBox();
    const ink=Number(getComputedStyle(node.querySelector('.planck-cells')).fill.match(/\d+/)[0]);
    let strong=0, outside=0, maxAlpha=0;
    for(let i=0;i<before.length;i+=4) {
      const delta=[0,1,2].map(j=>ink-before[i+j]);
      const norm=delta.reduce((a,x)=>a+x*x,0);
      if (norm<2000) continue;
      const alpha=delta.reduce((s,v,j)=>s+v*(after[i+j]-before[i+j]),0)/norm;
      if (alpha<=.07) continue;
      const x=(i/4)%width, y=Math.floor(i/(4*width));
      if (x<field.x-1 || x>field.x+field.width+1 || y<field.y-1 || y>field.y+field.height+1) outside++;
      if (alpha>.35) strong++;
      maxAlpha=Math.max(maxAlpha,alpha);
    }
    return {strong,outside,maxAlpha,ink};
  },{bare,painted});
}

export async function checkPlanckDisplay(browser,url=new URL('../OneDimSchroedinger.html',import.meta.url).href) {
  const page=await browser.newPage({locale:'en',viewport:{width:1150,height:920}});
  try {
    await page.context().setOffline(true); await page.goto(url);
    const main=page.locator('#primary'), viewer=page.locator('#packets');
    await main.evaluate(p=>{p.playback.pause();p.selectPotential('coulomb');p.level=1;});
    await page.locator('#evolving [data-source][value=selected]').check();
    const pane=viewer.locator('[data-view=heatmap]'), stage=pane.locator('.stage');
    for (const [theme,view,ink] of [['monitor','heatmap',224],['projector','all',56]]) {
      await showQuantumView(viewer,view);
      await page.locator('#theme').selectOption(theme);
      await stage.scrollIntoViewIfNeeded();
      const path=stage.locator('path[data-cell="1"]');
      await path.waitFor({state:'attached'});
      assert.deepEqual(await stage.locator('path[data-cell]').evaluateAll(nodes=>nodes.map(n=>+n.dataset.cell)),
        (await viewer.evaluate(w=>w.sceneAt(0,'heatmap').contours.map(c=>c.number))).reverse());
      const before=await path.getAttribute('d');
      const svg=stage.locator('svg[role=application]');
      await svg.press('+'); await svg.press('ArrowRight');
      assert.notEqual(await path.getAttribute('d'),before);
      await svg.press('Home');
      assert.equal(await path.getAttribute('d'),before);
      await main.evaluate(p=>p.playback.seek(.4));
      assert.equal(await path.getAttribute('d'),before);
      // Pick the first radial orbit at its outer turning point, away from the shared wall.
      const tip=await stage.evaluate(node=>{
        const w=node.getRootNode().host, f=w.sceneAt(0,'heatmap');
        const outer=-14.39964548*w.potential.charge/f.contours[0].energy;
        const box=node.querySelector('rect.border').getBoundingClientRect();
        return [box.left+box.width*(outer-f.x[0])/(f.x.at(-1)-f.x[0]),
          box.bottom-box.height*(0-f.y[0])/(f.y.at(-1)-f.y[0])];
      });
      await page.mouse.move(...tip);
      const label=stage.locator('.probe [data-bound-state="1"]');
      await label.waitFor();
      assert.match(await label.innerText(),/13[.,]60/);
      await page.mouse.move(0,0);
      const measured=await paintedContours(stage);
      assert.equal(measured.ink,ink);
      assert.equal(measured.outside,0,'contours stay out of both marginals');
      assert.ok(measured.strong>20 && measured.maxAlpha>.6 && measured.maxAlpha<.89,JSON.stringify(measured));
      if (view==='heatmap') {
        const inner=stage.locator('path[data-cell="1"],path[data-cell="2"],path[data-cell="3"]');
        await inner.evaluateAll(nodes=>nodes.forEach(n=>{n.style.display='none';}));
        const faint=await paintedContours(stage);
        assert.ok(faint.maxAlpha>.075 && faint.maxAlpha<.14,'overlapping outer Coulomb lines: '+faint.maxAlpha);
        await inner.evaluateAll(nodes=>nodes.forEach(n=>{n.style.display='';}));
      }
      const {rgba}=wignerPalette(theme==='projector');
      for (let i=0;i<rgba.length;i+=4)
        assert.ok(rgba[i]!==ink || rgba[i+1]!==ink || rgba[i+2]!==ink);
    }
    const snapshot=await viewer.evaluate(w=>{
      const c=w.sceneAt(0,'heatmap').contours[0];
      c.paths[0][0]=123456;
      return w.sceneAt(0,'heatmap').contours[0].paths[0][0];
    });
    assert.notEqual(snapshot,123456);
    await main.evaluate(p=>{p.selectPotential('freehand');p.level=1;});
    await viewer.locator('.planck-key').waitFor();
    assert.equal(await stage.locator('path[data-cell]').count(),0);
    await main.evaluate(p=>{p.selectPotential('yukawa');p.potential.setNumber('screening',4);p.energy=2;});
    await stage.locator('rect.border').waitFor();
    await viewer.locator('.planck-key').waitFor({state:'detached'});
    assert.equal(await viewer.locator('.orbit-note').count(),0);
    console.log('Verified painted Planck contours, clipping, navigation, playback, and the legend for potentials with and without bound states.');
  } finally { await page.close(); }
}
