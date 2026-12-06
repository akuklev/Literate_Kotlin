import assert from 'node:assert/strict';
import { SharedPotential, PlotPort, QuantumPort } from './build/js/solver.mjs';

function close(value, expected, tolerance) {
  assert.ok(Number.isFinite(value) && Math.abs(value-expected)<=tolerance,
    value+' differs from '+expected+' by more than '+tolerance);
}

// Independent second-order Cartesian Hamiltonian with Dirichlet walls.
// Its LDL pivots count eigenvalues below a trial energy on a 120 Å interval.
function mieFiniteDifference(h, model, number) {
  const hopping=3.80998212/(model.mass*h*h);
  const diagonal=Float64Array.from({length:Math.round(120/h)-1},(_,i)=>{
    const ratio=model.equilibrium/((i+1)*h);
    return 2*hopping+model.depth*(model.attraction*ratio**model.repulsion-model.repulsion*ratio**model.attraction)/
      (model.repulsion-model.attraction);
  });
  let lo=-model.depth, hi=0;
  for(let it=0;it<44;it++){
    const e=(lo+hi)/2;
    let pivot=Infinity, nodes=0;
    for(const d of diagonal){
      pivot=d-e-hopping*hopping/pivot;
      if(pivot<0) nodes++;
    }
    if(nodes<number) lo=e; else hi=e;
  }
  return (lo+hi)/2;
}
function integrate(x, f) {
  let total=0;
  for(let i=1;i<x.length;i++) total+=(x[i]-x[i-1])*(f(i-1)+f(i))/2;
  return total;
}
function inViews(port, time) {
  const density=port.scene('phaseDensity',time), complex=port.scene('scatter3d',time);
  const map=port.scene('heatmap',time), surface=port.scene('surface',time);
  assert.equal(port.status,'');
  assert.equal(density.y,complex.y); assert.equal(density.z,complex.z);
  assert.equal(surface.z,map.z);
  for(const a of [density.y,density.z,map.z,map.marginalX,map.marginalY]) assert.ok(a.every(Number.isFinite));
  return density;
}
function checkScattering(main, model) {
  const energy=3;
  main.setEnergy(energy);
  assert.ok(main.canSeparate && !main.canReverse);
  // A disjoint viewport exercises the continuation in the actual potential.
  main.navigate(.5,.5,-3,0,1);
  const wave=main.samples(), n=wave.x.length;
  assert.ok(wave.x[0]>model.xmax && n>100);
  close(wave.reflection,1,1e-12);close(wave.transmission,0,1e-12);
  for(let i=10;i<n-10;i+=31) {
    close(wave.incidentRe[i]+wave.reflectedRe[i],wave.re[i],1e-12);
    close(wave.incidentIm[i]+wave.reflectedIm[i],wave.im[i],1e-12);
    const h=wave.x[i+1]-wave.x[i], a=3.80998212/model.mass;
    const derivative=(wave.re[i+1]-wave.re[i-1])/(2*h);
    close(2*Math.sqrt(energy/a)*wave.incidentIm[i],derivative,.002);
    const second=(wave.re[i-1]-2*wave.re[i]+wave.re[i+1])/(h*h);
    close(-a*second+(model.valueAt(wave.x[i])-energy)*wave.re[i],0,.003);
    close(Math.hypot(wave.incidentRe[i],wave.incidentIm[i]),1,.0015);
  }
  main.resetWindow();
}

export function checkInteractions() {
  const model=new SharedPotential(), main=new PlotPort(model), state=new QuantumPort(model);
  main.selectPotential('lennard-jones'); assert.equal(model.kind,'mie');
  for(const [n,m] of [[12,6],[9.5,4.5]]){
    model.setNumber('attraction',m);model.setNumber('repulsion',n);
    close(model.valueAt(model.equilibrium),-model.depth,1e-12);
    close(model.valueAt(model.equilibrium*(m/n)**(1/(n-m))),0,1e-11);
    assert.ok(model.valueAt(0)===Infinity && model.valueAt(100)<0);
    for(const level of [1,2]){
      const rough=mieFiniteDifference(.02,model,level), fine=mieFiniteDifference(.01,model,level);
      close(model.levels[level-1],(4*fine-rough)/3,7e-6);
    }
  }
  model.setNumber('repulsion',2); assert.ok(model.repulsion>=model.attraction+.099999);
  model.setNumber('attraction',20); assert.ok(model.attraction<model.repulsion);
  model.setNumber('repulsion',12);model.setNumber('attraction',6);
  main.selectPotential('morse');
  for(const b of [.6,.95,1.8]){
    model.setNumber('inverseRange',b);
    const a=3.80998212/model.mass, lambda=Math.sqrt(model.depth/a)/b;
    assert.equal(model.levels.length,Math.ceil(lambda-.5));
    model.levels.forEach((v,i)=>close(v,-a*b*b*(lambda-i-.5)**2,1.2e-6));
  }
  model.setNumber('inverseRange',1);
  const a=3.80998212/model.mass;
  model.setNumber('depth',a*2.5**2);assert.equal(model.levels.length,2);
  model.setNumber('depth',a*2.500001**2);assert.equal(model.levels.length,3);
  main.setEnergy(0);assert.equal(main.samples().energy,0);
  model.setNumber('depth',12);model.setNumber('inverseRange',.95);
  const old=model.levels;model.setNumber('equilibrium',3.3);
  model.levels.forEach((e,i)=>close(e,old[i],2e-7));
  model.setNumber('equilibrium',2.4);
  main.selectPotential('coulomb');main.setLevel(2);
  const levels=model.levels, hydrogen=main.samples();
  main.selectPotential('yukawa');model.setNumber('screening',0);main.setLevel(2);
  assert.deepEqual(model.levels,levels);assert.deepEqual(main.samples().re,hydrogen.re);
  const bohr=2*3.80998212/(14.39964548*model.charge*model.mass);
  // The published s-wave binding threshold is kappa * a0 = 1.1906122...
  const critical=1.1906122/bohr;
  model.setNumber('screening',Math.floor(critical*100)/100);assert.equal(model.levels.length,1);
  model.setNumber('screening',Math.ceil(critical*100)/100);assert.equal(model.levels.length,0);
  model.setNumber('screening',.6);
  close(model.valueAt(bohr),-14.39964548*model.charge*Math.exp(-.6*bohr)/bohr,1e-10);
  for(const kind of ['mie','morse','yukawa']){
    main.selectPotential(kind);checkScattering(main,model);
    for(const [mode,e,l] of [['selected',0,1],['selected',2,0],['coherent',0,1],['coherent',2,0],['packet',3,0]]){
      state.configure(mode,e,l,false);
      const wave=inViews(state,.12);
      const norm=integrate(wave.x,i=>wave.y[i]**2+wave.z[i]**2);
      close(norm,1,mode==='selected' && l===0 ? .004 : .003);
      if(mode==='packet') {
        const start=state.scene('phaseDensity',0);
        const momentum=integrate(start.x,i=>i===0?0:
          (start.y[i-1]*start.z[i]-start.z[i-1]*start.y[i])/(start.x[i]-start.x[i-1]));
        assert.ok(momentum<0);
      }
    }
  }
  console.log('Verified Cartesian Mie reference energies, Morse spectrum, Yukawa binding threshold and Coulomb limit, scattering flux, continuation, packets and four shared views.');
}

export async function checkInteractionControls(browser) {
  const page=await browser.newPage({locale:'en-US',viewport:{width:1150,height:840}});
  try {
    await page.context().setOffline(true);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(new URL('../OneDimSchroedinger.html',import.meta.url).href);
    const main=page.locator('#primary'), viewer=page.locator('#packets');
    assert.equal(await page.locator('potential-selector [aria-controls=description]').getAttribute('aria-expanded'), 'true');
    for(const kind of ['mie','morse','yukawa']){
      await page.locator('potential-selector [role=tab][value='+kind+']').click();
      const eq=page.locator('#description math[data-equation='+kind+']');
      await eq.waitFor();
      assert.ok(await eq.locator('annotation').textContent());
      await page.locator('#evolving [data-source][value=selected]').check();
      await main.evaluate(p=>{p.level=1;});
      await page.locator('#evolving [data-source][value=coherent]').check();
      await viewer.scrollIntoViewIfNeeded();
      await viewer.locator('[data-view=surface] [data-axis=z] math').first().waitFor();
      const sample=await viewer.evaluate(el=>Object.values(el.sceneAt(.1,'all')).every(s=>s.z.every(Number.isFinite)));
      assert.ok(sample);
    }
    await page.locator('potential-selector [role=tab][value=mie]').click();
    const handle=main.locator('[data-handle=minimum]');await handle.focus();await handle.press('ArrowRight');
    close(Number(await page.locator('#equilibrium').inputValue()),2.45,1e-6);
    await page.locator('#depth').fill('15');await page.locator('#depth').press('Tab');
    const shared=await page.evaluate(()=>{
      const p=document.querySelector('#primary').potential;
      return [p.depth,p===document.querySelector('#packets').potential];
    });
    assert.deepEqual(shared,[15,true]);
    await page.locator('#attraction').fill('5');await page.locator('#attraction').press('Tab');
    assert.equal(Number(await page.locator('#repulsion').getAttribute('min')),5.1);
    await page.locator('potential-selector [role=tab][value=morse]').click();
    await page.locator('#inverseRange').fill('1.2');await page.locator('#inverseRange').press('Tab');
    await page.locator('potential-selector [role=tab][value=yukawa]').click();
    await page.locator('#screening').fill('4');await page.locator('#screening').press('Tab');
    assert.equal(await main.locator('polyline.level').count(),0);
    await page.locator('#screening').fill('0');await page.locator('#screening').press('Tab');
    assert.ok(await main.locator('polyline.level').count()>50);
    await page.locator('potential-selector [role=tab][value=mie]').click();
    assert.equal(await page.locator('#depth').inputValue(),'15.00');
    const fields = page.locator('potential-selector input[type=number]');
    assert.ok(await fields.evaluateAll(inputs => inputs.every(input =>
      input.value === document.querySelector('#primary').potential[input.name].toFixed(2))));
    assert.deepEqual(errors,[]);
    console.log('Verified offline molecular controls, editable handles, shared views and potential-specific parameter memory.');
  }finally{await page.close();}
}
