import assert from 'node:assert/strict';
import {SharedPotential, PlotPort, QuantumPort, OrbitalPort} from './build/js/solver.mjs';

function close(x,y,tolerance=1e-9) {
  assert.ok(Math.abs(x-y)<=tolerance,`${x} differs from ${y} by more than ${tolerance}`);
}

function waveMass(signal) {
  const {x,y,z}=signal;
  return y.reduce((sum,re,i)=>sum+re*re+z[i]*z[i],0)*(x[1]-x[0]);
}

function checkParity(p,plot,q) {
  const states=q.mixLevelEnergies;
  assert.ok(states.length>=2);
  assert.ok(states.every((e,i)=>Number.isFinite(e) && (!i || e>states[i-1])));
  for (const n of [1,2]) {
    plot.setLevel(n);
    const {re,x}=plot.samples();
    for (let i=0;i<x.length;i+=9) {
      close(x[i],-x.at(-1-i));
      close(re[i],(n===1 ? 1 : -1)*re.at(-1-i));
    }
    q.configure('selected',0,n,false);
    close(waveMass(q.scene('phaseDensity',.2)),1,1e-6);
  }
  plot.setLevel(0);
  // For ℓ = 0 the 3D radial problem is exactly the odd 1D sector.
  const sphere=new OrbitalPort(p,3);
  const energies=sphere.levels(0);
  close(energies[0],states[1],3e-7);
  const s=sphere.orbital(0,0,1,1,false,0);
  assert.ok(s.samples(.5).every(Number.isFinite));
  const planar=new OrbitalPort(p,2);
  assert.ok(planar.orbital(0,0,1,1,true,.2).samples(.4).every(Number.isFinite));
  assert.ok(q.planckContours(-30,30,-12,12).length);
}

function checkBarriers() {
  const p=new SharedPotential(), plot=new PlotPort(p), q=new QuantumPort(p);
  const a=3.80998212;
  for (const shape of ['well','woods-saxon']) {
    plot.selectPotential(shape);
    p.setNumber('width',2.4);
    p.setNumber('diffuseness',.18);
    for (const v of [-10,0,6,12]) {
      p.setNumber('bottom',v);
      close(p.valueAt(0),v);
      close(p.valueAt(-100),0);
      close(p.valueAt(100),0);
      for (const x of [.1,.7,1.2,2,7]) close(p.valueAt(-x),p.valueAt(x));
      close(p.maximumValue,Math.max(0,v));
      assert.equal(p.levels.length>0,v<0);
      if (v>=0) {
        assert.equal(q.planckContours(-10,10,-10,10).length,0);
        for (const d of [2,3]) {
          const port=new OrbitalPort(p,d);
          assert.equal(port.angularCounts().length,0);
          close(port.threshold,0);
          const beam=port.scatter('plane',4,2.7);
          for (let i=0;i<beam.bands;i++) beam.prepareBand();
          assert.ok(beam.samples(0).every(Number.isFinite));
        }
      }
      for (const e of [1.5,4,6,12,16]) {
        plot.setEnergy(e);
        plot.setFromRight(false);
        const left=plot.samples();
        plot.setFromRight(true);
        const right=plot.samples();
        assert.equal(plot.solutionNotes.includes('tunnelling'),e<v);
        close(left.reflection+left.transmission,1,1e-8);
        close(right.reflection+right.transmission,1,1e-8);
        close(left.transmission,right.transmission,1e-8);
        assert.ok(left.transmission>0);
        if (v===0) close(left.transmission,1,1e-8);
        if (shape==='well') {
          const z=p.width*Math.sqrt(Math.abs(e-v)/a);
          const factor=e===v ? p.width**2/a : (e<v ? Math.sinh(z) : Math.sin(z))**2/Math.abs(e-v);
          close(left.transmission,1/(1+v*v*factor/(4*e)),2e-10);
        }
        for (let i=0;i<left.x.length;i+=13) {
          close(left.x[i],-right.x.at(-1-i));
          close(left.re[i],right.re.at(-1-i),1e-7);
          close(left.im[i],right.im.at(-1-i),1e-7);
        }
      }
    }
    plot.move('bottom',.4,-5.75);
    close(p.valueAt(0),-5.75);
    if (shape==='well') {
      plot.move('leftCorner',-1.6,4.75);
      close(p.width,3.2);
      close(p.valueAt(0),4.75);
      plot.move('corner',1.25,-8);
      close(p.width,2.5);
      close(p.valueAt(0),-8);
    }
  }
}

export function checkAdditionalSpectra() {
  const p=new SharedPotential(),plot=new PlotPort(p),q=new QuantumPort(p);
  plot.selectPotential('anharmonic');
  const first=p.levels[0];
  p.setNumber('quartic',0);
  const gap=Math.sqrt(2*3.80998212*.06241509*p.spring/p.mass);
  p.levels.forEach((e,i)=>close(e,(i+.5)*gap,2e-8));
  assert.ok(first>p.levels[0]);
  p.setNumber('quartic',.8);
  assert.ok(p.levels[1]-p.levels[0]>gap);
  for (const kind of ['anharmonic','parabolic','higgs']) {
    plot.selectPotential(kind);
    assert.equal(q.acceptsPackets,false);
    if (kind!=='anharmonic') {
      p.setNumber('height',8); p.setNumber('offset',1.65);
      close(p.valueAt(p.offset),0); close(p.valueAt(-p.offset),0);
      close(p.valueAt(0),p.height);
    }
    checkParity(p,plot,q);
    q.configure('coherent',8,0,false);
    assert.equal(q.family,'gkBound');
    close(waveMass(q.scene('scatter3d',.5)),1,2e-6);
    plot.setEnergy(7);
    plot.setFromRight(false);
    const left=plot.samples().re;
    plot.setFromRight(true);
    const right=plot.samples().re;
    left.forEach((x,i)=>close(x,right.at(-1-i),1e-7*Math.max(1,Math.abs(x))));
    if (kind==='anharmonic') continue;
    const splitting=p.levels[1]-p.levels[0];
    p.setNumber('offset',2.4);
    assert.ok(p.levels[1]-p.levels[0]<splitting);
  }
  plot.selectPotential('well');
  const square=Array.from(p.levels), radius=p.width/2;
  plot.selectPotential('woods-saxon');
  close(p.radius,radius); close(p.valueAt(0),p.bottom);
  assert.equal(q.acceptsPackets,true);
  checkParity(p,plot,q);
  const smooth=p.levels[0];
  assert.ok(smooth>square[0]);
  p.setNumber('diffuseness',.01);
  assert.equal(p.levels.length,square.length);
  p.levels.forEach((e,i)=>close(e,square[i],.003));
  p.setNumber('diffuseness',.15);
  for (const [r,d,s,m] of [[1,13.6,.15,1],[2,13,.4,2],[2.5,20,.6,5],[2.5,20,.01,5],
      [.05,.2,.6,1],[.05,.2,.01,1],[1,5,.25,1],[1,13.6,.01,1]]) {
    for (const [name,value] of Object.entries({radius:r,depth:d,diffuseness:s,mass:m})) p.setNumber(name,value);
    close(p.valueAt(0),-d);
    close(p.valueAt(-r),-d*(1+Math.exp(-r/s))/2);
    assert.ok(p.levels.length && p.levels.every(e=>e<0 && e>p.valueAt(0)));
    plot.setEnergy(2); plot.setFromRight(false);
    const a=plot.samples(); plot.setFromRight(true); const b=plot.samples();
    close(a.reflection+a.transmission,1,1e-8);
    close(b.reflection+b.transmission,1,1e-8);
    close(a.transmission,b.transmission);
    const odd=new OrbitalPort(p,3).levels(0);
    assert.equal(odd.length,Math.floor(p.levels.length/2));
    odd.forEach((energy,i)=>close(energy,p.levels[2*i+1],2e-6));
  }
  checkBarriers();
  console.log('Verified centred wells and barriers, parity, tunnel splitting, flux, both energy signs and radial correspondence.');
}

export async function checkAdditionalControls(browser) {
  const context=await browser.newContext({locale:'en',viewport:{width:1280,height:910},deviceScaleFactor:1});
  try {
    await context.setOffline(true);
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(new URL('../OneDimSchroedinger.html',import.meta.url).href);
    const selector=page.locator('potential-selector'), plot=page.locator('#primary');
    const tab=kind=>selector.locator('[role=tab][value="'+kind+'"]');
    const shape=selector.locator('#shape'), smooth=selector.locator('#useDiffuseness');
    const set=async(name,value)=>{
      const input=selector.locator('input[name="'+name+'"]');
      await input.fill(String(value));
      await input.press('Enter');
    };
    const plotted=async (...handles)=>{
      for (const id of handles) await plot.locator('[data-handle="'+id+'"]').waitFor();
      assert.equal(await plot.locator('svg').evaluate(svg=>/NaN|Infinity/.test(svg.innerHTML)),false);
    };

    await tab('oscillator').click();
    assert.equal(await tab('oscillator').innerText(),'Oscillator');
    assert.equal(await shape.inputValue(),'oscillator');
    await plotted('spring');
    await shape.selectOption('anharmonic');
    assert.equal(await shape.locator('option:checked').innerText(),'ϕ⁴-anharmonic oscillator');
    await plotted('quartic','quadratic');
    await set('quartic',1.25);
    await shape.selectOption('parabolic');
    await set('height',12);
    await set('offset',1.8);
    await shape.selectOption('higgs');
    await plotted('barrier','leftWell','rightWell');
    assert.deepEqual(await plot.evaluate(p=>[p.potential.offset,p.potential.height]),[1.8,12]);
    await tab('well').click();
    await plotted('bottom','leftCorner','corner');
    assert.equal(await smooth.isChecked(),false);
    assert.ok(await selector.locator('#diffuseness').isDisabled());
    await set('width',2.5);
    await set('bottom',6);
    await plot.evaluate(el=>{el.energy=2.625; el.playback.pause();});
    await smooth.check();
    await plotted('woodsRadius','woodsRight','bottom','woodsSurface');
    await set('diffuseness',.29);
    for(const checked of [false,true]) {
      await smooth.setChecked(checked);
      assert.equal(await selector.locator('#diffuseness').isDisabled(),!checked);
      assert.deepEqual(await plot.evaluate(p=>[p.potential.width,p.potential.bottom,p.potential.diffuseness,p.energy]),
        [2.5,6,.29,2.625]);
      assert.equal(await plot.evaluate(el=>el.potential.levels.length),0);
      assert.equal(await plot.evaluate(el=>el.potential.kind),checked?'woods-saxon':'well');
    }
    await set('bottom',-13);
    assert.ok(await plot.evaluate(el=>el.potential.levels.length)>0);
    await tab('oscillator').click();
    assert.equal(await shape.inputValue(),'higgs');
    await shape.selectOption('anharmonic');
    assert.equal(await selector.locator('#quartic').inputValue(),'1.25');

    for (const [width,language] of [[320,'ru'],[730,'de'],[1260,'en']]) {
      await page.setViewportSize({width,height:900});
      await page.locator('#language').selectOption(language);
      for (const [kind,id] of [['oscillator','anharmonic'],['well','woods-saxon']]) {
        await tab(kind).click();
        await selector.locator('#description math[data-equation="'+id+'"]').waitFor();
        const fits=await selector.evaluate(el=>{
          const root=el.shadowRoot, box=el.getBoundingClientRect();
          return document.body.scrollWidth<=innerWidth &&
            [...root.querySelectorAll('#description math,.fields input,.fields select')].every(node=>{
              const rect=node.getBoundingClientRect();
              return rect.right<=box.right+1 && rect.left>=box.left-1;
            });
        });
        assert.ok(fits,kind+' controls at '+width);
      }
    }
    assert.deepEqual(errors,[]);
    console.log('Verified signed levels, the diffuseness switch, energy retention, oscillator variants and responsive layouts.');
  } finally { await context.close(); }
}
