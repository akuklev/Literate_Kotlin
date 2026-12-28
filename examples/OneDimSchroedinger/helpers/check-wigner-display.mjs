import assert from 'node:assert/strict';
import { showQuantumView } from './check-fixtures.mjs';
import { PhaseViewport, QuantumPort, SharedPotential } from './build/js/solver.mjs';
import { wignerPalette } from './wigner-palette.js';

function close(a,b,tol=1e-9) {
  assert.ok(Number.isFinite(a) && Math.abs(a-b)<=tol,`${a} differs from ${b}`);
}
const peak = array => array.reduce((p,x)=>Math.max(p,Math.abs(x)),0);

// Direct quadrature in physical coordinates, independent of FFT bins and their phases.
function fourier(wave,k,linear=true) {
  const dx=wave.x[1]-wave.x[0], a=k*dx/2, sinc=a && linear ? Math.sin(a)/a : 1;
  let re=0, im=0;
  for(let i=0;i<wave.x.length;i++) {
    const angle=-k*wave.x[i], c=Math.cos(angle), s=Math.sin(angle);
    re+=wave.y[i]*c-wave.z[i]*s; im+=wave.z[i]*c+wave.y[i]*s;
  }
  const scale=dx*sinc*sinc/Math.sqrt(2*Math.PI);
  return [scale*re,scale*im];
}

function detailedProfile(scene,wave,linear=true) {
  const {re,im,density}=scene.momentumProfile;
  assert.ok(density.length>=1025 && density.length>scene.y.length);
  for (const j of [0,1,39,231,417,512,701,871,1023,1024]) {
    const k=scene.y[0]+(scene.y.at(-1)-scene.y[0])*j/(density.length-1);
    const [a,b]=fourier(wave,k,linear);
    close(re[j],a); close(im[j],b); close(density[j],a*a+b*b);
  }
}

export function checkWignerScales() {
  const model=new SharedPotential(), port=new QuantumPort(model);
  model.select('oscillator');
  port.configure('selected',0,2,false);
  const home=port.scene('heatmap',0), camera=new PhaseViewport();
  camera.domain(home.x[0],home.x.at(-1),home.y[0],home.y.at(-1));
  // A displaced, magnified window asks for half-bin Fourier samples.
  camera.navigate(.5,.5,-1,0,.5);
  const start=port.heatmapWindow(camera,0), quarter=Math.PI/(2*port.energy);
  const rotated=port.heatmapWindow(camera,quarter), wave=port.scene('phaseDensity',quarter);
  assert.equal(rotated.z,start.z);
  detailedProfile(rotated,wave);
  detailedProfile(port.scene('heatmap',quarter),wave);
  camera.navigate(.5,.5,0,0,.2);
  const closeUp=port.heatmapWindow(camera,quarter);
  detailedProfile(closeUp,wave);
  assert.ok(closeUp.y.at(-1)-closeUp.y[0]<.3*(rotated.y.at(-1)-rotated.y[0]));
  for(let j=0;j<rotated.y.length;j+=5) {
    const [re,im]=fourier(wave,rotated.y[j]);
    close(rotated.momentumRe[j],re); close(rotated.momentumIm[j],im);
    close(rotated.marginalY[j],re*re+im*im);
    close(rotated.momentumRe[j],start.momentumIm[j]);
    close(rotated.momentumIm[j],-start.momentumRe[j]);
  }
  for(let i=0;i<rotated.x.length;i+=7) {
    close(rotated.positionRe[i],start.positionIm[i]);
    close(rotated.positionIm[i],-start.positionRe[i]);
  }

  port.configure('coherent',0,3,false);
  const t=port.duration*.071, f=port.scene('heatmap',t);
  const K=.06241509*model.spring, b=(2*3.80998212/model.mass/K)**.25, omega=2*model.levels[0];
  const d=Math.sqrt(2*(port.energy-model.levels[0])/K);
  const q=d*Math.cos(omega*t), k0=-d*Math.sin(omega*t)/b**2;
  const x=Float64Array.from({length:4001},(_,i)=>q+b*(i/200-10));
  const waveAt=(x,part)=>Math.exp(-.5*((x-q)/b)**2)*part(k0*(x-q/2)-omega*t/2)/Math.sqrt(Math.sqrt(Math.PI)*b);
  const gaussian={x,y:x.map(pos=>waveAt(pos,Math.cos)),z:x.map(pos=>waveAt(pos,Math.sin))};
  detailedProfile(f,gaussian,false);
  for(let j=0;j<f.y.length;j+=6) {
    const [re,im]=fourier(gaussian,f.y[j],false);
    close(f.momentumRe[j],re); close(f.momentumIm[j],im);
  }

  function fixedScale() {
    assert.equal(port.status,'');
    let first;
    // Open at the end, seek backwards, play forwards and revisit the end.
    for(const fraction of [1,0,.13,.27,.54,.79,1]) {
      const t=port.duration*fraction, heat=port.scene('heatmap',t), surface=port.scene('surface',t);
      const density=port.scene('phaseDensity',t), wire=port.scene('scatter3d',t);
      const axes=[heat.x[0],heat.x.at(-1),heat.y[0],heat.y.at(-1),heat.colorLimit,
        heat.positionLimit,heat.momentumLimit,surface.signed,wire.positionLimit,density.positionLimit];
      if(first) assert.deepEqual(axes,first); else first=axes;
      assert.equal(surface.colorLimit,heat.colorLimit);
      assert.equal(density.potentialCurve,wire.potentialCurve);
      assert.ok(peak(heat.z)<=heat.colorLimit+1e-8);
      assert.ok(peak(heat.marginalY)<=heat.momentumLimit+1e-8);
      assert.ok(peak(heat.marginalX)<=heat.positionLimit+1e-8);
      for(let i=0;i<density.y.length;i++) assert.ok(density.y[i]**2+density.z[i]**2<=density.positionLimit+1e-8);
    }
  }
  fixedScale();
  model.select('box');
  port.configure('coherent',13,0,false); fixedScale();
  assert.ok(port.addChannel(1,0) && port.addChannel(2,0));
  port.configure('custom',0,0,false);
  const row=port.mixerSpectrum().strips[1];
  port.setCoefficient(row.id,1,90); port.configure('custom',0,0,false);
  const mix0=peak(port.scene('heatmap',0).marginalX);
  const mixPeak=peak(port.scene('heatmap',port.duration*.25).marginalX);
  assert.ok(mixPeak>1.3*mix0,'constructive interference grows beyond the first frame');
  fixedScale();
  model.select('freehand');
  port.configure('packet',8,0,false); fixedScale();
  model.select('well');
  port.configure('coherent',2,0,false); fixedScale();
  console.log('Verified complex Fourier phases, stationary phase rotation, and whole-animation bounds across seeks and interference peaks.');
}

export async function pixels(locator, points) {
  const png=(await locator.screenshot()).toString('base64');
  return locator.evaluate(async (_, {png,points})=>{
    const image=new Image(); image.src='data:image/png;base64,'+png; await image.decode();
    const canvas=document.createElement('canvas');
    canvas.width=image.width; canvas.height=image.height;
    const ctx=canvas.getContext('2d'); ctx.drawImage(image,0,0);
    return points.map(([x,y])=>Array.from(ctx.getImageData(Math.floor(x),Math.floor(y),1,1).data).slice(0,3));
  },{png,points});
}

async function checkMarginalOutline(label, light) {
  // A solid phase color beneath the formula distinguishes an opaque outline
  // from a translucent shadow or a box covering the plot.
  const png=(await label.screenshot({scale:'css',style:'.marginal-label{background:#a85070!important}'})).toString('base64');
  const counts=await label.evaluate(async (node,{png,light})=>{
    const image=new Image(); image.src='data:image/png;base64,'+png; await image.decode();
    const canvas=document.createElement('canvas'); canvas.width=image.width; canvas.height=image.height;
    const ctx=canvas.getContext('2d'); ctx.drawImage(image,0,0);
    const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data;
    const box=node.getBoundingClientRect();
    const accentNode=node.querySelector('mo[accent]') ?? node.querySelector('msup mn');
    const accent=accentNode.getBoundingClientRect();
    // The combining hat has zero advance and stretches across its base.
    const span=(accentNode.closest('mover') ?? accentNode).getBoundingClientRect();
    const ink=light ? 0x192531 : 0xe3e8ed, edge=light ? 0xffffff : 0x11151b;
    const counts={ink:0,edge:0,accentEdge:0,backdrop:0};
    for (let i=0;i<rgba.length;i+=4) {
      const rgb=rgba[i]*65536+rgba[i+1]*256+rgba[i+2];
      if (rgb===ink) counts.ink++;
      if (rgb===0xa85070) counts.backdrop++;
      if (rgb===edge) {
        counts.edge++;
        const pixel=i/4, x=box.left+pixel%canvas.width, y=box.top+Math.floor(pixel/canvas.width);
        if (x>=span.left-1 && x<=span.right+1 && y>=accent.top-1 && y<=accent.bottom+1) counts.accentEdge++;
      }
    }
    return counts;
  },{png,light});
  for (const [part,count] of Object.entries(counts)) assert.ok(count>2,part+' missing from marginal label: '+JSON.stringify(counts));
}

export async function checkWignerColors(browser) {
  const page=await browser.newPage({locale:'en-US',viewport:{width:1250,height:950},deviceScaleFactor:1});
  try {
    await page.context().setOffline(true);
    await page.goto(new URL('../OneDimSchroedinger.html',import.meta.url).href);
    const viewer=page.locator('#packets'), main=page.locator('#primary');
    await main.evaluate(p=>{p.playback.pause();p.selectPotential('oscillator');p.level=1;p.playback.seek(0);});
    await page.locator('#evolving [data-source][value=selected]').check();
    assert.equal(await viewer.locator('[data-view=heatmap] h3').textContent(),'Wigner density heatmap');
    assert.equal(await viewer.locator('[data-view=surface] h3').textContent(),'Wigner density surface');
    await showQuantumView(viewer,'heatmap');
    const heat=viewer.locator('[data-view=heatmap]');
    await heat.scrollIntoViewIfNeeded();
    assert.equal(await viewer.getByRole('group',{name:'Complex phase'}).count(),1);
    const rgbNear=(actual,expected,tol)=>actual.forEach((v,i)=>close(v,expected[i],tol));
    for(const theme of ['teal-light','projector','monitor','teal-dark']) {
      const light=['projector','teal-light'].includes(theme);
      await page.locator('#theme').selectOption(theme);
      await main.evaluate(p=>{p.level=1;p.playback.seek(0);});
      await heat.scrollIntoViewIfNeeded();
      await heat.locator(light ? '.stage.light rect.border' : '.stage:not(.light) rect.border').waitFor();
      await page.mouse.move(0,0);
      for (const name of ['position','momentum']) await checkMarginalOutline(heat.locator('[data-title='+name+']'),light);
      const points=await heat.evaluate(node=>{
        const field=node.querySelector('rect.border').getBBox();
        const x=field.x+field.width/2, y=field.y+field.height/2;
        return [[field.x+8,field.y+16],[x,y],[x,field.y-8],[field.x+field.width+18,y]];
      });
      const {rgba}=wignerPalette(light);
      const at=i=>Array.from(rgba.slice(4*i,4*i+3));
      const [zero,peak,position,momentum]=await pixels(heat.locator('canvas'),points);
      rgbNear(zero,at(128),2);rgbNear(peak,at(256),5);
      // The ground-state wave and its Fourier transform are both positive real.
      rgbNear(position,[219,136,162],4);rgbNear(momentum,position,3);
      await main.evaluate(p=>{p.level=2;});
      await page.waitForFunction(()=>document.querySelector('#packets').level===2);
      const [negative]=await pixels(heat.locator('canvas'),[points[1]]);
      rgbNear(negative,at(0),5);
      const ramp=viewer.locator('.ramp i'), size=await ramp.boundingBox();
      const xx=[.06,.25,.5,.75,.93].map(f=>Math.floor(1+(size.width-2)*f));
      const stops=await pixels(ramp,xx.map(x=>[x,size.height/2]));
      stops.forEach((rgb,i)=>rgbNear(rgb,at(Math.round(256*(xx[i]-.5)/(size.width-2))),9));
    }
    await showQuantumView(viewer,'all');
    const pane=viewer.locator('[data-view=phaseDensity]');
    await pane.locator('[data-potential]').waitFor();
    assert.match(await pane.locator('[data-axis=y][data-label=title] annotation').textContent(),/V\(x\).*eV/);
    const axes=()=>viewer.locator('g.axes, .potential-overlay, .density-scale, .heatmap-keys').evaluateAll(nodes=>nodes.map(el=>el.innerHTML));
    const fixed=await axes();
    await main.evaluate(p=>p.playback.seek(.59));
    await page.waitForFunction(()=>+document.querySelector('#packets').shadowRoot.querySelector('canvas').dataset.timeFs>.3);
    assert.deepEqual(await axes(),fixed);
    const path=()=>pane.locator('[data-potential]').getAttribute('points');
    const original=await path();
    await main.evaluate(p=>p.selectPotential('well'));
    await page.waitForFunction(old=>document.querySelector('#packets').shadowRoot.querySelector('[data-potential]')?.getAttribute('points')!==old, original);
    assert.notEqual(await path(),original);
    console.log('Verified phase-colored marginal fills and opaque label outlines in four themes, fixed rendered axes and color key, and the shared potential overlay.');
  } finally {await page.close();}
}
