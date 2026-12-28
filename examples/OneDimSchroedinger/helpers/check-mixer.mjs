import { showWavefunctionDetails } from './check-fixtures.mjs';
import assert from 'node:assert/strict';
import { SharedPotential, PlotPort, QuantumPort } from './build/js/solver.mjs';

function near(a,b,tol) {
  assert.ok(Number.isFinite(a) && Math.abs(a-b)<=tol, a+' differs from '+b+' by more than '+tol);
}
function integral(x,f) {
  let total=0;
  for(let i=1;i<x.length;i++) total+=(x[i]-x[i-1])*(f(i-1)+f(i))/2;
  return total;
}

export function checkMixer() {
  const model=new SharedPotential(), main=new PlotPort(model), port=new QuantumPort(model);
  main.selectPotential('box');
  const es=model.levels, width=model.width;
  const sync=(e=8,level=0)=>port.configure('custom',e,level,false);
  sync(); assert.equal(port.status,'emptyMix');
  assert.ok(port.addChannel(2,es[1]) && port.addChannel(1,es[0]));
  assert.equal(port.addChannel(0,es[1]),false);
  sync();
  const [low,high]=port.mixerSpectrum().strips;
  assert.deepEqual([low.level,high.level],[1,2]);
  port.setCoefficient(high.id,.5,90);
  sync();
  const expected=(x,t)=>{
    let re=0, im=0;
    for(const [n,g,phase] of [[1,1,0],[2,.5,Math.PI/2]]){
      const shape=g*Math.sqrt(2/width/1.25)*Math.sin(n*Math.PI*x/width), angle=phase-es[n-1]*t;
      re+=shape*Math.cos(angle);im+=shape*Math.sin(angle);
    }
    return [re,im];
  };
  for(const time of [0,.38,1.1]){
    const wave=port.scene('scatter3d',time), density=port.scene('phaseDensity',time);
    const heat=port.scene('heatmap',time), surface=port.scene('surface',time);
    assert.equal(wave.y,density.y);assert.equal(wave.z,density.z);assert.equal(surface.z,heat.z);
    for(let i=0;i<wave.x.length;i+=7){
      const [a,b]=expected(wave.x[i],time);
      near(wave.y[i],a,5e-12);near(wave.z[i],b,5e-12);
    }
    for(let i=0;i<heat.x.length;i+=9) {
      const [a,b]=expected(heat.x[i],time);near(heat.marginalX[i],a*a+b*b,1.6e-5);
    }
    near(integral(wave.x,i=>wave.y[i]**2+wave.z[i]**2),1,1e-10);
  }
  near(port.energy,(es[0]+.25*es[1])/1.25,1e-12);
  port.setCoefficient(low.id,0,0);port.setCoefficient(high.id,0,90);sync();assert.equal(port.status,'silentMix');
  port.setCoefficient(low.id,1,0);port.removeChannel(high.id);sync();
  assert.equal(port.addChannel(0,7.3),false);
  assert.equal(port.addPacket(),false);
  for(let n=13;n>=2;n--) assert.ok(port.addChannel(n,0));
  assert.equal(port.addChannel(12,0),false);
  sync();
  assert.deepEqual(port.mixerSpectrum().strips.map(x=>x.level),Array.from({length:13},(_,i)=>i+1));
  assert.equal(port.presetSpectrum().probabilities.length,13);
  near(port.presetSpectrum().probabilities.reduce((a,b)=>a+b),1,1e-12);
  model.setNumber('width',3.3);sync(100,99999);
  near(port.mixerSpectrum().strips[0].energy,model.levels[0],1e-14);
  main.selectPotential('yukawa');sync();assert.ok(port.addChannel(1,0));sync();
  port.configure('selected',3,0,false);
  model.setNumber('screening',4);port.configure('selected',3,0,false);sync();assert.equal(port.status,'emptyMix');
  assert.equal(port.mixerSpectrum().strips.length,0);
  main.selectPotential('box');sync();assert.equal(port.mixerSpectrum().strips.length,13);
  const other=new QuantumPort(model);other.configure('custom',0,0,false);assert.equal(other.status,'emptyMix');

  const leads=new SharedPotential(), channels=new QuantumPort(leads);
  const configure=()=>channels.configure('custom',8,0,false);
  configure();assert.ok(channels.acceptsPackets);
  for(let i=0;i<12;i++) assert.ok(channels.addPacket());
  configure();
  const chips=channels.mixerSpectrum().strips;
  assert.equal(chips.length,12);assert.ok(chips.every(c=>c.parameters.length===4));
  for (const row of chips.slice(2)) channels.removeChannel(row.id);
  channels.setCoefficient(chips[1].id,1,180);configure();
  assert.equal(channels.status,'zeroMix');
  const props=chips[1].parameters;
  const centre=props.find(p=>p.name==='position').value;
  assert.ok(channels.setPacketParameter(chips[1].id,'position',centre+1.5));
  const spread=props.find(p=>p.name==='positionSpread').value*.8;
  assert.ok(channels.setPacketParameter(chips[1].id,'positionSpread',spread));
  assert.ok(channels.addChannel(1,0));configure();
  assert.equal(channels.status,'');
  const changed=channels.mixerSpectrum().strips.find(c=>c.id===chips[1].id);
  near(changed.parameters.find(p=>p.name==='momentumSpread').value,.5/spread,1e-12);
  const plotted=channels.presetSpectrum();
  assert.ok(plotted.bands.length && plotted.probabilities.length);
  const total=plotted.probabilities.reduce((a,b)=>a+b,0)+
    integral(plotted.energies,i=>plotted.bands.reduce((a,b)=>a+b.density[i],0));
  near(total,1,.012);
  const initialMix=channels.scene('phaseDensity',0), re=initialMix.y.slice(), im=initialMix.z.slice();
  near(integral(initialMix.x,i=>re[i]**2+im[i]**2),1,1e-8);
  const evolved=channels.scene('scatter3d',.5);
  assert.ok(evolved.y.some((v,i)=>Math.abs(v-re[i])>.015));
  near(integral(evolved.x,i=>evolved.y[i]**2+evolved.z[i]**2),1,1e-8);
  assert.equal(channels.presetSpectrum(),plotted);
  const replayed=channels.scene('phaseDensity',0);
  assert.deepEqual(replayed.y,re);assert.deepEqual(replayed.z,im);
  channels.setCoefficient(chips[1].id,1,0);configure();
  const inPhase=channels.presetSpectrum();
  assert.ok(inPhase.bands.some((band,j)=>band.density.some((v,i)=>Math.abs(v-plotted.bands[j].density[i])>.001)));

  main.selectPotential('oscillator');
  const spacing=2*model.levels[0], mu=18.3;
  port.configure('coherent',(mu+.5)*spacing,0,false);
  let probability=Math.exp(-mu);
  const all=Array.from({length:80},(_,n)=>{
    if(n) probability*=mu/n;
    return {n:n+1,a:Math.sqrt(probability)};
  });
  const top=all.sort((a,b)=>b.a-a.a).slice(0,10).sort((a,b)=>a.n-b.n);
  const oscillator=port.mixerSpectrum().strips;
  assert.deepEqual(oscillator.map(x=>x.level),top.map(x=>x.n));
  oscillator.forEach((v,i)=>near(v.amplitude,top[i].a,2e-12));
  const resolved=port.presetSpectrum();
  assert.ok(resolved.probabilities.length>10);
  near(resolved.probabilities.reduce((a,b)=>a+b),1,1e-12);
  near(resolved.probabilities.reduce((sum,p,i)=>sum+p*resolved.levelEnergies[i],0),(mu+.5)*spacing,1e-10);
  assert.ok(resolved.levelPhases.every(v=>v===0));
  main.selectPotential('coulomb');
  const ry=13.605693110924, q=.9998;
  const e0=model.levels[0];
  near(-e0,ry,1e-5);
  port.configure('coherent',e0*(1-q),0,false);
  const radial=port.mixerSpectrum().strips;
  const norm=2/(1-q)+2*(Math.log1p(-q)+q)/(q*q);
  const levels=Array.from({length:200},(_,i)=>({n:i+1,w:2*(i+1)*q**i/((i+2)*norm)}));
  const significant=levels.sort((a,b)=>b.w-a.w).slice(0,10).sort((a,b)=>a.n-b.n);
  assert.deepEqual(radial.map(row=>row.level),significant.map(v=>v.n));
  radial.forEach((row,i)=>near(row.amplitude**2,significant[i].w,1e-10));
  assert.ok(radial[0].level>48);

  main.selectPotential('morse');
  const last=model.levels.at(-1), target=(last+1)/2;
  port.configure('coherent',target,0,false);
  const mixed=port.mixerSpectrum();
  near(mixed.strips[0].amplitude**2,.5,1e-12);
  near(integral(mixed.energies,i=>mixed.density[i]),.5,.001);
  main.selectPotential('freehand');
  for(let i=0;i<4;i++) main.move('knot-'+i,i*model.width/3,2);
  assert.equal(model.valueAt(1.3),2);
  for(const right of [false,true]){
    port.configure('packet',8,0,right);
    assert.equal(port.status,'');
    const start=port.scene('scatter3d',0);
    const x=start.x.slice(), re=start.y.slice(), im=start.z.slice(), dx=x[1]-x[0];
    port.scene('scatter3d',1.0);
    const spec=port.mixerSpectrum();
    assert.equal(spec.strips.length,0);assert.ok(spec.energies.length>100);
    const a=3.80998212/model.mass, initial=port.presetSpectrum();
    for(let i=7;i<spec.energies.length;i+=19){
      const k=Math.sqrt((spec.energies[i]-2)/a);
      let expected=0;
      for(const sign of [-1,1]){
        let ar=0,ai=0;
        for(let j=0;j<x.length;j++){
          const phase=-sign*k*x[j], c=Math.cos(phase), s=Math.sin(phase);
          ar+=c*re[j]-s*im[j];ai+=s*re[j]+c*im[j];
        }
        const weight=(ar*ar+ai*ai)*dx*dx/(4*Math.PI*a*k);
        expected+=weight;
        const band=initial.bands.find(b=>b.direction===sign);
        near(band.density[i],weight,1e-5);
        if(weight>.0001){
          const reference=sign>0 ? 0 : model.width;
          const phase=Math.atan2(ai,ar)+sign*k*reference;
          near(Math.cos(band.phase[i]),Math.cos(phase),.002);
          near(Math.sin(band.phase[i]),Math.sin(phase),.002);
        }
      }
      near(spec.density[i],expected,1e-5);
    }
    near(integral(spec.energies,i=>spec.density[i]),1,.001);
    near(integral(spec.energies,i=>spec.density[i]*spec.energies[i]),8,.02);
    assert.equal(port.mixerSpectrum(),spec);
  }
  const syncPacket=()=>port.configure('packet',8,0,true);
  const control=name=>port.presetControls.find(c=>c.name===name).value;
  const setLaunch=(name,v)=>{assert.ok(port.setPresetParameter(name,v));syncPacket();assert.equal(port.status,'');};
  const sigma=control('positionSpread')*.8;
  setLaunch('positionSpread',sigma); near(control('momentumSpread'),.5/sigma,1e-13);
  setLaunch('momentumSpread',.4/sigma); near(control('positionSpread'),sigma/.8,1e-13);
  setLaunch('position',-2);setLaunch('momentum',.8);
  const edited=port.scene('scatter3d',0), grid=edited.x;
  near(integral(grid,i=>grid[i]*(edited.y[i]**2+edited.z[i]**2)),-2,1e-8);
  near(integral(grid,i=>grid[i]**2*(edited.y[i]**2+edited.z[i]**2))-4,control('positionSpread')**2,1e-7);
  const j=grid.findIndex(x=>x>=-2);
  near(Math.atan2(edited.z[j+1],edited.y[j+1])-Math.atan2(edited.z[j],edited.y[j]),.8*(grid[j+1]-grid[j]),1e-12);
  near(port.energy,2+3.80998212/model.mass*(.8**2+control('momentumSpread')**2),.002);
  const densityView=port.scene('phaseDensity',0), heatView=port.scene('heatmap',0), surfaceView=port.scene('surface',0);
  assert.deepEqual(densityView.y,edited.y);assert.deepEqual(densityView.z,edited.z);
  assert.deepEqual(heatView.z,surfaceView.z);
  near(integral(heatView.x,i=>heatView.x[i]*heatView.marginalX[i]),-2,.01);
  const fixed=port.presetSpectrum();
  port.scene('scatter3d',1.2);assert.equal(port.presetSpectrum(),fixed);
  const replay=port.scene('scatter3d',0);
  assert.deepEqual(replay.y,edited.y);
  setLaunch('momentum',0);assert.ok(port.duration>0);

  // The Coulomb launch also overlaps bound states. Independently project on
  // hydrogenic Laguerre functions and check the complementary continuum mass.
  main.selectPotential('coulomb');port.configure('packet',-5,0,false);
  assert.equal(port.status,'');near(port.energy,2,1e-11);
  port.configure('packet',2,0,false);
  const launch=port.scene('scatter3d',0), continuum=port.mixerSpectrum();
  const continuumMass=integral(continuum.energies,i=>continuum.density[i]);
  const bohr=2*3.80998212/(14.39964548*model.mass*model.charge);
  const dx=launch.x[1]-launch.x[0];
  let boundMass=0;
  for(let n=1;n<=140;n++){
    let real=0, imag=0;
    for(let i=0;i<launch.x.length;i++){
      const radius=launch.x[i]/bohr, arg=2*radius/n;
      let previous=0, laguerre=1;
      for(let j=1;j<n;j++){
        const next=(2*j-arg)*laguerre/j-previous;
        previous=laguerre;laguerre=next;
      }
      const basis=2*radius*Math.exp(-radius/n)*laguerre/(Math.sqrt(bohr)*n**2.5);
      real+=basis*launch.y[i]*dx;imag+=basis*launch.z[i]*dx;
    }
    boundMass+=real*real+imag*imag;
  }
  assert.ok(boundMass>.1);near(boundMass+continuumMass,1,.0003);
  const bound=port.presetSpectrum();
  near(bound.probabilities.slice(0,140).reduce((a,b)=>a+b,0),boundMass,1e-12);
  near(bound.probabilities.reduce((a,b)=>a+b,0)+continuumMass,1,.0003);
  assert.ok(bound.levelPhases.some(v=>Math.abs(v)>.2));
  console.log('Verified complex mixing, interference, phase evolution, discrete rankings, mixed sectors and continuous packet spectra.');
}

export async function checkMixerUI(browser, url=new URL('../OneDimSchroedinger.html',import.meta.url).href) {
  const page=await browser.newPage({locale:'en',viewport:{width:1150,height:850}});
  const failures=[];
  page.on('pageerror',e=>failures.push(e.message));
  page.on('request',req=>{if(/^https?:/.test(req.url())) failures.push(req.url());});
  try {
    await page.context().setOffline(true);
    await page.goto(url);
    const viewer=page.locator('#packets'), consolePanel=page.locator('#evolving [data-mixer]');
    const choose=mode=>page.locator('#evolving [data-source][value='+mode+']').check();
    const rows=consolePanel.locator('[data-channel]'), chart=page.locator('#evolving [data-preset-spectrum] svg[role=img]');
    const main=page.locator('#primary'), fixedControls=page.locator('#selection'), disclosure=page.locator('#custom-energy');
    const radioNames=await page.locator('#evolving [data-source]').evaluateAll(inputs=>inputs.map(i=>i.labels[0].textContent.trim()));
    assert.deepEqual(radioNames,['Coherent state','Solution from above','Wavepacket','Custom superposition']);
    assert.equal(await viewer.getByRole('combobox',{name:'Presentation'}).count(),0);
    assert.equal(await viewer.getAttribute('view'),null);
    assert.equal(await viewer.locator('[data-action=maximize]').count(),4);
    assert.equal(await chart.count(),0);
    const field=(root,name)=>root.locator('[name='+name+']');
    const checkState=async mode=>{
      const fixed=mode==='selected';
      await page.waitForFunction(({mode,fixed})=>{
        const viewer=document.querySelector('#packets'), panel=document.querySelector('#custom-energy');
        return viewer.state===mode && document.querySelector('#evolving [data-source]:checked')?.value===mode &&
          panel.open===fixed && document.querySelector('#primary').boundOnly===!fixed;
      },{mode,fixed});
      assert.equal(await page.locator('#evolving [data-fixed-energy]').count(),0);
      assert.equal(await field(fixedControls,'energy').isEnabled(),fixed);
    };
    await showWavefunctionDetails(page);
    await checkState('selected');
    assert.equal(await field(fixedControls,'level').count(),0);
    await field(fixedControls,'energy').fill('3');await field(fixedControls,'energy').press('Tab');
    near(await viewer.evaluate(w=>w.energy),3,1e-8);
    await field(fixedControls,'direction').click();
    assert.ok(await viewer.evaluate(w=>w.hasAttribute('from-right')));
    await field(fixedControls,'sweep').fill('12');
    near(await viewer.evaluate(w=>w.energy),12,1e-8);
    const low=+await field(fixedControls,'fine').getAttribute('min');
    await field(fixedControls,'fine').fill(String(low+.2));
    near(+await field(fixedControls,'fine').getAttribute('min'),low,1e-7);
    near(await viewer.evaluate(w=>w.energy),low+.2,.0001);
    await field(fixedControls,'separate').check();await main.locator('polyline.reflected').first().waitFor();
    await field(fixedControls,'separate').uncheck();
    await page.locator('potential-selector [role=tab][value=box]').click();
    await main.locator('svg').scrollIntoViewIfNeeded();
    const levelLine=main.locator('polyline.level').nth(1);
    const point=await levelLine.evaluate(line=>{
      const p=line.getPointAtLength(line.getTotalLength()/2).matrixTransform(line.getScreenCTM());
      return {x:p.x,y:p.y};
    });
    await page.mouse.click(point.x,point.y);
    const secondEnergy=await main.evaluate(p=>p.potential.levels[1]);
    assert.equal(await main.evaluate(p=>p.selectedCurveLabel),'Level 2');
    near(await viewer.evaluate(w=>w.energy),secondEnergy,1e-8);
    await disclosure.locator('summary').click();await checkState('coherent');
    await disclosure.locator('summary').click();await checkState('selected');
    near(+await field(fixedControls,'energy').inputValue(),secondEnergy,1e-7);
    for (const mode of ['packet','custom','coherent','selected','custom']) {
      await choose(mode);await checkState(mode);
    }
    await disclosure.locator('summary').click();await checkState('selected');
    await viewer.evaluate(w=>{w.state='custom';w.state='selected';w.state='packet';});
    await checkState('packet');
    await choose('custom');await checkState('custom');
    assert.equal(await page.locator('#evolving details:is([data-mixer],[data-preset-spectrum])').count(),0);
    assert.equal(await consolePanel.locator('[data-add=energy],[data-add=current],[data-add=packet],[data-add=spectrum]').count(),0);
    assert.equal(await chart.count(),0,'An empty custom mix has no spectrum');
    const addLevel=async n=>{
      await consolePanel.locator('[data-bound]').selectOption(String(n));
      await consolePanel.locator('[data-add=bound]').click();
    };
    const toolbar=consolePanel.locator('.sources');
    const buttonPositions=()=>toolbar.evaluate(panel=>{
      const box=panel.getBoundingClientRect();
      return [...panel.querySelectorAll('button,select')].map(control=>{
        const r=control.getBoundingClientRect();
        return [r.left-box.left,r.top-box.top,r.width,r.height];
      });
    });
    const strip=consolePanel.locator('.strips');
    const boxPositions=await buttonPositions(), reservedLevel=(await strip.boundingBox()).height;
    await addLevel(3);
    await chart.waitFor();
    await chart.locator('.level').waitFor({state:'attached'});
    await rows.first().locator('.remove').click();
    await chart.waitFor({state:'detached'});
    await addLevel(3);
    assert.deepEqual(await buttonPositions(),boxPositions);
    assert.ok(reservedLevel >= (await rows.first().boundingBox()).height);
    for (const n of [1,2]) await addLevel(n);
    const singleWidth=await rows.first().evaluate(el=>el.getBoundingClientRect().width);
    const widgetWidth=(await viewer.boundingBox()).width;
    assert.ok(singleWidth/widgetWidth>.30 && singleWidth/widgetWidth<.35);
    const energies=()=>rows.evaluateAll(items=>items.map(el=>Number(el.dataset.energy)));
    const sorted=await energies();
    assert.deepEqual(sorted,[...sorted].sort((a,b)=>a-b));
    assert.equal(await consolePanel.locator('[data-bound] option[value="2"]').count(),0);
    assert.equal(await rows.nth(1).locator('.weight label').innerText(),'Amplitude');
    const dial=rows.nth(2).locator('.dial input');
    const before=await viewer.evaluate(el=>Array.from(el.sceneAt(0,'scatter3d').z));
    await dial.focus();await dial.press('Shift+ArrowUp');
    assert.equal(await dial.getAttribute('aria-valuetext'),'15°');
    const bounds=await dial.boundingBox(), readout=rows.nth(2).locator('.readout');
    assert.ok(bounds.width>=48 && bounds.height>=48);
    const pointPhase=async angle=>{
      const a=angle*Math.PI/180;
      await page.mouse.click(bounds.x+bounds.width*(.5+.45*Math.cos(a)),bounds.y+bounds.height*(.5-.45*Math.sin(a)));
    };
    for (const [angle,expected] of [[32,30],[118,120],[358,0],[44,44]]) {
      await pointPhase(angle);
      near(Number.parseInt(await readout.innerText()),expected,angle===44 ? 2 : 0);
      assert.equal(await readout.innerText(),await dial.getAttribute('aria-valuetext'));
      const offset=await readout.evaluate(label=>{
        const text=document.createRange();
        text.selectNodeContents(label.firstChild);
        const digits=text.getBoundingClientRect(), dial=label.parentElement.getBoundingClientRect();
        const baseline=document.createElement('span');
        baseline.style.cssText='display:inline-block;width:0;height:0;vertical-align:baseline';
        label.append(baseline);
        const y=baseline.getBoundingClientRect().top;
        baseline.remove();
        const font=getComputedStyle(label), ctx=document.createElement('canvas').getContext('2d');
        ctx.font=font.fontWeight+' '+font.fontSize+' '+font.fontFamily;
        const ink=ctx.measureText(text.toString());
        return {x:(digits.left+digits.right-dial.left-dial.right)/2,
          y:y+(ink.actualBoundingBoxDescent-ink.actualBoundingBoxAscent-dial.top-dial.bottom)/2};
      });
      near(offset.x,0,.5);near(offset.y,0,1);
    }
    await pointPhase(30);await dial.press('ArrowRight');
    assert.equal(await readout.innerText(),'31°');
    await page.mouse.click(bounds.x+bounds.width/2,bounds.y+2);
    assert.equal(await dial.getAttribute('aria-valuetext'),'90°');
    const dialRing=await rows.nth(2).locator('.dial').evaluate(el=>getComputedStyle(el).backgroundImage);
    assert.equal(await page.locator('#evolving [data-state-box] [role=group][aria-label="Initial phase"]').count(),0);
    assert.equal(dialRing,await viewer.locator('[data-view=heatmap]').getByRole('group',{name:'Complex phase'}).locator('i').evaluate(el=>getComputedStyle(el).backgroundImage));
    const ink=row=>row.locator('.rail').evaluate(el=>getComputedStyle(el,'::after').backgroundColor);
    assert.notEqual(await ink(rows.nth(2)),await ink(rows.first()));
    assert.equal(await ink(rows.nth(2)),await page.evaluate(()=>{
      const span=document.createElement('span');span.style.color='oklch(.72 .105 90)';document.body.append(span);
      const value=getComputedStyle(span).color;span.remove();return value;
    }));
    const after=await viewer.evaluate(el=>Array.from(el.sceneAt(0,'scatter3d').z));
    assert.ok(after.some((v,i)=>Math.abs(v-before[i])>.1));
    const fill=viewer.locator('[data-action=expand]');
    await fill.click();
    assert.ok(await consolePanel.isHidden() && await chart.isHidden());
    await fill.click();
    assert.ok(await consolePanel.isVisible() && await chart.isVisible());
    assert.deepEqual(await energies(),sorted);
    assert.equal(await dial.getAttribute('aria-valuetext'),'90°');
    const weight=row=>row.locator('.weight input');
    const channelWidth=await rows.nth(1).evaluate(el=>el.offsetWidth);
    const amplitudeSlider=weight(rows.nth(1)), track=await amplitudeSlider.boundingBox();
    await amplitudeSlider.click({position:{x:1,y:track.height/2}});
    assert.equal(await amplitudeSlider.inputValue(),'0');
    await amplitudeSlider.click({position:{x:track.width-1,y:track.height/2}});
    assert.equal(await amplitudeSlider.inputValue(),'1');
    await amplitudeSlider.press('ArrowLeft');
    assert.equal(await rows.nth(1).locator('.weight output').innerText(),'0.999');
    await amplitudeSlider.fill('0.234');
    assert.equal(await rows.nth(1).evaluate(el=>el.offsetWidth),channelWidth);
    await weight(rows.nth(1)).fill('0'); await weight(rows.nth(2)).fill('0.25');
    assert.equal(await rows.nth(2).locator('.weight output').innerText(),'0.25');
    const powerRatio=await viewer.evaluate(el=>{
      const wave=el.sceneAt(0,'scatter3d');
      const power=values=>values.reduce((sum,x)=>sum+x*x,0);
      return power(wave.z)/power(wave.y);
    });
    near(powerRatio,.25 ** 2,1e-10);
    await page.locator('#primary').evaluate(el=>{el.potential.setNumber('width',3.3);el.level=3;});
    await page.waitForFunction(old=>Number(document.querySelector('#evolving [data-channel]').dataset.energy)!==old,sorted[0]);
    await rows.nth(1).locator('.remove').click();assert.equal(await rows.count(),2);
    assert.equal(await consolePanel.locator('[data-bound] option[value="2"]').count(),1);
    const spectrumSize=()=>chart.evaluate(async svg=>{
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const box=svg.closest('[data-state-box]'), bounds=box.getBoundingClientRect(), style=getComputedStyle(box);
      const frame=svg.getBoundingClientRect(), editor=box.querySelector('.editor').getBoundingClientRect();
      const caption=svg.closest('figure').querySelector('figcaption').getBoundingClientRect();
      return {height:frame.height, viewBox:svg.viewBox.baseVal.height, pixels:svg.querySelector('clipPath rect').height.baseVal.value,
        top:frame.top-bounds.top-parseFloat(style.paddingTop), captionGap:caption.top-frame.bottom,
        bottom:bounds.bottom-parseFloat(style.paddingBottom)-caption.bottom,
        below:frame.top-editor.bottom, range:[svg.dataset.min,svg.dataset.max]};
    });
    const checkSpectrumColumn=size=>{
      near(size.top,0,1);
      near(size.captionGap,0,1);
      near(size.bottom,0,1);
      near(size.viewBox,size.height,.1);
    };
    await chart.press('=');
    const small=await spectrumSize();
    checkSpectrumColumn(small);
    for(let n=4;n<=13;n++) await addLevel(n);
    assert.equal(await rows.count(),12);
    const tall=await spectrumSize();
    assert.ok(tall.height>small.height+300);
    checkSpectrumColumn(tall);
    near(tall.pixels-small.pixels,tall.height-small.height,.1);
    assert.deepEqual(tall.range,small.range);
    await rows.last().locator('.remove').click();
    const reduced=await spectrumSize();
    assert.ok(tall.height>reduced.height+50);
    near(reduced.bottom,0,1);
    await addLevel(13);
    await chart.press('Home');
    near(await rows.first().evaluate(el=>el.getBoundingClientRect().width),singleWidth,1);
    async function checkCardLayout() {
      const cards=await rows.evaluateAll(items=>items.map(el=>{
        const head=el.querySelector('.strip-head'), dial=el.querySelector('.dial'), weight=el.querySelector('.weight');
        const box=el.getBoundingClientRect(), knob=dial.getBoundingClientRect(), value=dial.querySelector('.readout').getBoundingClientRect();
        const label=weight.querySelector('label'), output=weight.querySelector('output'), input=weight.querySelector('input');
        const rail=weight.querySelector('.rail').getBoundingClientRect(), left=label.getBoundingClientRect(), right=output.getBoundingClientRect();
        const text=document.createRange();text.selectNodeContents(label);
        return {width:box.width, left:box.left, top:box.top, bottom:box.bottom, overflow:el.scrollWidth-el.clientWidth,
          separateRows:head.getBoundingClientRect().bottom<=weight.getBoundingClientRect().top,
          dialSize:knob.width, headX:head.getBoundingClientRect().left-knob.right,
          centreX:(value.left+value.right-knob.left-knob.right)/2, centreY:(value.top+value.bottom-knob.top-knob.bottom)/2,
          linked:label.control===input && output.htmlFor.contains(input.id),
          labelInset:left.left-rail.left, valueInset:rail.right-right.right, gap:right.left-text.getBoundingClientRect().right,
          above:Math.max(left.bottom,right.bottom)<=rail.top, small:parseFloat(getComputedStyle(output).fontSize)<parseFloat(getComputedStyle(label).fontSize),
          dialGap:rail.left-knob.right, endInset:weight.getBoundingClientRect().right-rail.right,
          sliderFraction:rail.width/el.clientWidth, caption:label.textContent+' '+output.textContent};
      }));
      for (const [i,card] of cards.entries()) {
        near(card.width,cards[0].width,1);near(card.left,cards[0].left,1);
        if (i) assert.ok(card.top>cards[i-1].bottom);
        assert.ok(card.dialSize>=48 && card.headX>0);
        near(card.centreX,0,1);near(card.centreY,0,1);
        assert.ok(card.overflow<=1 && card.separateRows && card.linked);
        near(card.labelInset,0,1);near(card.valueInset,0,1);near(card.endInset,0,1);
        assert.ok(card.gap>=2 && card.above && card.small,card.caption+' has '+card.gap+' px between label and amplitude');
        assert.ok(card.dialGap>0 && card.sliderFraction>.64);
      }
    }
    await checkCardLayout();
    await page.setViewportSize({width:390,height:790});
    const stacked=await spectrumSize();
    near(stacked.pixels,await main.evaluate(p=>p.energyScale.pixels),1);
    assert.ok(stacked.below>=0);
    const narrowWidth=await rows.first().evaluate(el=>el.getBoundingClientRect().width);
    near(narrowWidth,await strip.evaluate(el=>el.clientWidth),1);
    await weight(rows.first()).fill('0.999');
    for (const language of ['de','ru','en']) {
      await page.locator('#language').selectOption(language);
      await checkCardLayout();
    }
    assert.ok(await strip.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.emulateMedia({forcedColors:'active'});
    assert.equal(await weight(rows.first()).evaluate(el=>getComputedStyle(el).opacity),'1');
    await page.emulateMedia({forcedColors:'none'});
    await page.setViewportSize({width:1150,height:850});
    await page.locator('potential-selector [role=tab][value=oscillator]').click();
    await page.locator('#primary').evaluate(el=>{el.level=15;});
    await choose('coherent');await viewer.scrollIntoViewIfNeeded();
    assert.ok(await main.evaluate(p=>p.boundOnly && p.viewport.ymax>=p.energy));
    const spectrum=page.locator('#evolving [data-preset-spectrum]');
    const slider=name=>page.locator('#evolving [data-preset-control='+name+']');
    await chart.locator('.level').first().waitFor({state:'attached'});
    checkSpectrumColumn(await spectrumSize());
    assert.equal(await consolePanel.count(),0);
    assert.ok(await chart.locator('.level').count()>10);
    near(+(await slider('energy').inputValue()),await main.evaluate(el=>el.energy),1e-10);
    const lineSnapshot=()=>chart.locator('.level').evaluateAll(nodes=>nodes.map(el=>[el.dataset.energy,el.dataset.weight,el.getAttribute('stroke')]));
    const linesBefore=await lineSnapshot();
    await main.evaluate(el=>el.playback.seek(.29));assert.deepEqual(await lineSnapshot(),linesBefore);
    await slider('energy').fill('12');
    await page.waitForFunction(previous=>{
      const levels=document.querySelectorAll('#evolving [data-preset-spectrum] .level');
      return [...levels].some((line,i)=>line.dataset.weight!==previous[i]?.[1]);
    },linesBefore);
    near(+(await slider('energy').inputValue()),12,1e-10);
    assert.notDeepEqual(await lineSnapshot(),linesBefore);assert.notEqual(await main.evaluate(el=>el.energy),12);
    const assertScale=async()=>{
      const scale=await main.evaluate(el=>el.energyScale);
      const min=Math.max(0,scale.min), max=scale.max+(min-scale.min);
      near(+(await chart.getAttribute('data-min')),min,1e-12);
      near(+(await chart.getAttribute('data-max')),max,1e-12);
      near(await chart.locator('clipPath rect').evaluate(el=>el.height.baseVal.value),scale.pixels,.01);
      const divisions=(svg,{min,max})=>{
        const area=svg.querySelector('clipPath rect').getBBox();
        return [...svg.querySelectorAll('.axes g[data-axis=y] > line:not(.shaft)')].map(line=>[
          min+(max-min)*(area.y+area.height-line.y1.baseVal.value)/area.height,
          Math.round(Math.abs(line.x2.baseVal.value-line.x1.baseVal.value))]);
      };
      const tolerance=(max-min)*.001/scale.pixels;
      const shared=ticks=>ticks.filter(([energy])=>energy>tolerance && energy>=min-tolerance && energy<Math.min(max,scale.max)-tolerance);
      const spectrumTicks=shared(await chart.evaluate(divisions,{min,max}));
      const mainTicks=shared(await main.locator('svg').first().evaluate(divisions,scale));
      assert.ok(spectrumTicks.length>1);
      assert.equal(spectrumTicks.length,mainTicks.length);
      spectrumTicks.forEach(([energy,length],i)=>{
        near(energy,mainTicks[i][0],tolerance);
        assert.equal(length,mainTicks[i][1]);
      });
    };
    await assertScale();
    const beforeZoom=await main.evaluate(el=>el.viewport.ymax);
    await main.evaluate(el=>{
      const svg=el.shadowRoot.querySelector('svg'),r=svg.getBoundingClientRect();
      svg.dispatchEvent(new WheelEvent('wheel',{buttons:1,clientX:r.x+r.width*.5,clientY:r.y+r.height*.5,deltaY:-40,ctrlKey:true,bubbles:true,cancelable:true}));
    });
    await viewer.scrollIntoViewIfNeeded();await assertScale();
    assert.notEqual(await main.evaluate(el=>el.viewport.ymax),beforeZoom);
    await main.evaluate(el=>el.resetView());await assertScale();
    await page.locator('potential-selector [role=tab][value=freehand]').click();
    await page.locator('#primary').evaluate(el=>{el.energy=8;});
    await choose('selected'); await chart.waitFor({state:'detached'});
    await choose('packet');await viewer.scrollIntoViewIfNeeded();
    await chart.locator('path.band[data-direction="-1"]').waitFor();assert.equal(await consolePanel.count(),0);
    checkSpectrumColumn(await spectrumSize());
    assert.ok(await spectrum.locator('[data-label=title] math').count()>=2);
    const bands=()=>chart.locator('path.band').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('d')));
    const colors=()=>chart.locator('stop').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('stop-color')));
    const oldColors=await colors(), oldBands=await bands();
    assert.ok(new Set(oldColors).size>10);
    await main.evaluate(el=>el.playback.seek(.38));assert.deepEqual(await colors(),oldColors);
    const plotBounds=await chart.boundingBox(), controls=await slider('position').boundingBox();
    assert.ok(controls.x+controls.width<=plotBounds.x);
    const sigma=.9*(+(await slider('positionSpread').inputValue()));
    await slider('positionSpread').fill(String(sigma));
    near(+(await slider('momentumSpread').inputValue()),.5/sigma,1e-9);
    const spread=1.1*(+(await slider('momentumSpread').inputValue()));
    await slider('momentumSpread').fill(String(spread));
    near(+(await slider('positionSpread').inputValue()),.5/spread,1e-9);
    await slider('position').fill('3');await slider('momentum').fill('0.8');
    assert.notDeepEqual(await bands(),oldBands); assert.notDeepEqual(await colors(),oldColors);
    await page.setViewportSize({width:390,height:790});await viewer.scrollIntoViewIfNeeded();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.waitForFunction(()=>{
      const svg=document.querySelector('#evolving [data-preset-spectrum] svg');
      return Math.abs(svg.viewBox.baseVal.width-svg.getBoundingClientRect().width)<1;
    });
    const outside=await spectrum.evaluate(figure=>{
      const frame=figure.getBoundingClientRect();
      return [...figure.querySelectorAll('[data-label=title] math')].map(m=>{
        const r=m.getBoundingClientRect();
        return [m.textContent,r.left-frame.left,r.right-frame.left,r.top-frame.top,r.bottom-frame.top];
      }).filter(([,l,r,t,b])=>l<0 || r>frame.width || t<0 || b>frame.height);
    });
    assert.deepEqual(outside,[]);
    const spectrumCaption=spectrum.locator('figcaption .caption');
    for(const [lang,title] of [['en','Energy spectrum of'],['de','Energiespektrum von'],['ru','Энергетический спектр']]){
      await page.locator('#language').selectOption(lang);
      assert.equal(await spectrumCaption.evaluate(el=>el.firstChild.textContent.trim()),title);
      assert.equal(await spectrumCaption.locator('math mi').textContent(),'φ');
      assert.equal(await spectrumCaption.locator('math annotation').textContent(),'\\varphi');
      assert.equal(await chart.getAttribute('aria-labelledby'),await spectrumCaption.getAttribute('id'));
    }
    await page.locator('#language').selectOption('en');
    await choose('custom');
    assert.deepEqual(await toolbar.locator('button,select').evaluateAll(nodes=>nodes.map(el=>el.dataset.add || 'select')),['packet','spectrum','bound','select']);
    assert.equal(await toolbar.locator('[data-add=bound]').innerText(),'Add level:');
    assert.equal(await toolbar.getByText('Bound level',{exact:true}).count(),0);
    assert.equal(await toolbar.getByRole('combobox',{name:'Bound level'}).count(),1);
    const openPositions=await buttonPositions(), reservedPacket=(await strip.boundingBox()).height;
    assert.ok(openPositions.every(box=>Math.abs(box[3]-openPositions.at(-1)[3])<.5),'The three actions match the level selector height');
    assert.equal(await chart.count(),0);
    await consolePanel.locator('[data-add=packet]').click();
    await chart.waitFor();
    await chart.locator('.band').first().waitFor({state:'attached'});
    await rows.first().locator('.remove').click();
    await chart.waitFor({state:'detached'});
    await consolePanel.locator('[data-add=packet]').click();
    assert.deepEqual(await buttonPositions(),openPositions);
    assert.ok(reservedPacket >= (await rows.first().boundingBox()).height);
    await consolePanel.locator('[data-add=packet]').click();
    await addLevel(1);
    assert.deepEqual(await buttonPositions(),openPositions);
    assert.ok(await consolePanel.locator('[data-add=bound]').isDisabled());
    const packetCards=rows.filter({has:page.locator('.packet-properties')});
    assert.equal(await packetCards.count(),2);
    await packetCards.first().locator('.packet-properties summary').click();
    const prop=packetCards.first().locator('[data-preset-control=positionSpread]');
    const sigma0=+await prop.inputValue();
    await prop.fill(String(sigma0*1.12));
    near(+await packetCards.filter({has:page.locator('details[open]')}).locator('[data-preset-control=momentumSpread]').inputValue(),.5/(sigma0*1.12),1e-9);
    await chart.locator('.band[data-direction="-1"]').waitFor();
    assert.ok(await chart.locator('.level').count()>0);
    await page.locator('potential-selector [role=tab][value=box]').click();
    await viewer.scrollIntoViewIfNeeded();await rows.nth(11).waitFor();
    const primaryEnergy=await main.evaluate(p=>p.energy);
    await page.evaluate(()=>{
      const w=document.createElement('superposition-widget');
      w.id='standalone';w.setAttribute('state','selected');w.energy=7;
      document.querySelector('main').append(w);
    });
    const isolated=page.locator('#standalone'), fixed=isolated.locator('[data-fixed-energy]');
    await fixed.scrollIntoViewIfNeeded();
    near(+await field(fixed,'energy').inputValue(),7,1e-8);
    await field(isolated,'pin-level').check();
    assert.equal(await isolated.evaluate(w=>w.level),1);
    await field(fixed,'energy').fill('9.5');await field(fixed,'energy').press('Tab');
    near(await isolated.evaluate(w=>w.energy),9.5,1e-12);
    await field(fixed,'fine').press('ArrowRight');
    near(await isolated.evaluate(w=>w.energy),9.5001,1e-7);
    near(+await field(fixed,'sweep').inputValue(),9.5,1e-7);
    near(await main.evaluate(p=>p.energy),primaryEnergy,1e-12);
    assert.equal(await isolated.locator('[data-preset-spectrum]').count(),0);
    assert.deepEqual(failures,[]);
    console.log('Verified the offline mixer, a single fixed-energy editor with bidirectional state selection, independent packets, rotary and keyboard edits, uncapped bound levels, preset phases, spectra and narrow layout.');
  } finally { await page.close(); }
}
