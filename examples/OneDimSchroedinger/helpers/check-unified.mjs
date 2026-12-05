import assert from 'node:assert/strict';
import { showQuantumView, showWavefunctionDetails } from './check-fixtures.mjs';
import { checkHeatmapKeys } from './check-heatmap.mjs';
import { SharedPotential, QuantumPort } from './build/js/solver.mjs';

const kinds = ['heatmap','surface','phaseDensity','scatter3d'];
function near(actual, expected, tolerance) {
  assert.ok(Math.abs(actual-expected) <= tolerance, actual+' differs from '+expected+' by more than '+tolerance);
}

function observed(wave,model) {
  const {x,y:re,z:im}=wave, dx=x[1]-x[0];
  let norm=0, energy=0;
  for (let j=0;j<x.length;j++) {
    const mass=dx*(re[j]**2+im[j]**2);
    norm+=mass;
    const v=model.valueAt(x[j]);
    if (Number.isFinite(v)) energy+=mass*v;
    if (j) energy+=3.80998212/model.mass*((re[j]-re[j-1])**2+(im[j]-im[j-1])**2)/dx;
  }
  return {norm,energy};
}
function boxProjection(wave,n,width) {
  let re=0, im=0;
  const dx=wave.x[1]-wave.x[0];
  for(let j=0;j<wave.x.length;j++){
    const weight=Math.sqrt(2/width)*Math.sin(n*Math.PI*wave.x[j]/width)*dx;
    re+=weight*wave.y[j]; im+=weight*wave.z[j];
  }
  return [re,im];
}
function sameState(port,t) {
  const [field,surface,density,wire]=kinds.map(view=>port.scene(view,t));
  assert.equal(surface.z,field.z);
  assert.equal(density.y,wire.y); assert.equal(density.z,wire.z);
  const dx=wire.x[1]-wire.x[0];
  for(let i=0;i<field.x.length;i+=7) {
    const u=Math.min(wire.x.length-1,Math.max(0,(field.x[i]-wire.x[0])/dx)), j=Math.floor(u), k=Math.min(j+1,wire.x.length-1);
    const re=wire.y[j]*(1-u+j)+wire.y[k]*(u-j), im=wire.z[j]*(1-u+j)+wire.z[k]*(u-j);
    near(field.marginalX[i],re*re+im*im,5e-5);
  }
  return field;
}

export function checkCoherentSpectrum() {
  const model=new SharedPotential(), port=new QuantumPort(model);
  model.select('box');
  port.configure('coherent',13,0,false);
  const initial=port.scene('scatter3d',0);
  const spectrum=Array.from({length:7},(_,i)=>boxProjection(initial,i+1,model.width)[0]);
  const e0=model.levels[0], action=port.energy-e0;
  assert.equal(port.family,'gkBound');
  for(let i=1;i<spectrum.length;i++) near((spectrum[i]/spectrum[i-1])**2,action/(e0*((i+1)**2-1)),2e-10);
  const t=port.duration*2.37, later=port.scene('phaseDensity',t);
  for(let i=0;i<spectrum.length;i++){
    const [re,im]=boxProjection(later,i+1,model.width), angle=e0*(i+1)**2*t;
    near(re,spectrum[i]*Math.cos(angle),1e-10);near(im,-spectrum[i]*Math.sin(angle),1e-10);
  }
  near(observed(later,model).energy,13,.002);
  const f0=sameState(port,0), f1=sameState(port,.21);
  assert.ok(f0.z.some((v,i)=>Math.abs(v-f1.z[i])>.01));
  for (const [kind,target,family,tolerance] of [
    ['well',5,'gkFinite',.075],['wall',8,'gkFinite',.11],['freehand',8,'gkContinuum',.03],
    ['coulomb',-5,'gkBound',.08],['coulomb',5,'gkContinuum',.03]
  ]) {
    model.select(kind);
    // The single-level wall has no interior bound-ladder mean.
    const energy=kind==='wall' ? model.levels[0] : target;
    port.configure('coherent',energy,0,false);
    assert.equal(port.status,'');assert.equal(port.family,family);
    for(const time of [0,.15]){
      const wave=port.scene('scatter3d',time), values=observed(wave,model);
      near(values.norm,1,.012);near(values.energy,energy,tolerance);
      sameState(port,time);
    }
  }
  model.select('well');
  const top=model.levels.at(-1), bridge=(top+model.height+1)/2;
  port.configure('coherent',bridge,0,false);
  assert.equal(port.family,'gkMixed');
  const mixed=observed(port.scene('scatter3d',0),model);
  near(mixed.norm,1,.035); near(mixed.energy,bridge,.32);
  model.select('coulomb');
  // Independently sum every bound level using the regular Frobenius expansion near the origin.
  const radius=2*3.80998212/(model.mass*14.39964548*model.charge);
  const rydberg=3.80998212/(model.mass*radius*radius);
  for(const level of [8,70]) {
    port.configure('coherent',0,level,false);
    assert.equal(port.status,'');
    const t=level*3.19, wave=port.scene('scatter3d',t), index=11, u=wave.x[index]/radius;
    const q=1-1/level**2, sum=2/(1-q)+2*(Math.log1p(-q)+q)/q**2;
    let real=0, imaginary=0, power=1;
    for(let n=1;power>1e-14;n++,power*=q) {
      let before=0, term=u, regular=term;
      for(let j=2;j<=20;j++){
        const next=(-2*u*term+u*u*before/(n*n))/(j*(j-1));
        regular+=next;before=term;term=next;
      }
      const a=2*regular*Math.sqrt(2*n*power/((n+1)*sum))/(n*Math.sqrt(n*radius));
      const phase=rydberg*t/(n*n);
      real+=a*Math.cos(phase);imaginary+=a*Math.sin(phase);
    }
    near(wave.y[index],real,5e-8);near(wave.z[index],imaginary,5e-8);
  }
  model.select('coulomb'); port.configure('coherent',0,0,false);
  assert.equal(port.status,'threshold');
  port.configure('coherent',-.0001,0,false);assert.equal(port.status,'spectralLimit');
  model.select('freehand');port.configure('packet',8,0,false);
  const packet=sameState(port,0), evolved=sameState(port,.3);
  assert.ok(packet.z.some((v,i)=>Math.abs(v-evolved.z[i])>.01));
  port.configure('selected',18,0,false);
  const stationary=sameState(port,0), original=port.scene('scatter3d',0);
  const quarter=Math.PI/(2*port.energy);
  const turned=port.scene('phaseDensity',quarter);
  original.y.forEach((v,i)=>{near(turned.y[i],original.z[i],1e-12);near(turned.z[i],-v,1e-12);});
  assert.equal(sameState(port,quarter).z,stationary.z);
  console.log('Verified four projections of one state, the box spectral weights and temporal phases, finite wells, Coulomb and open-channel coherent states.');
}

export async function checkLayout(page) {
  const viewer=page.locator('#packets');
  const figure=viewer.locator('figure'), editor=page.locator('#evolving [data-state-box]');
  const back=viewer.getByRole('button',{name:'Back to 2×2'}), fill=viewer.locator('[data-action=expand]');
  const full=viewer.locator('[data-action=fullscreen]');
  const maximize=kind=>viewer.locator('[data-view='+kind+'] [data-action=maximize]');
  const focused=button=>button.evaluate(el=>el.getRootNode().activeElement===el);
  await page.locator('#primary').evaluate(p=>{p.playback.pause();p.selectPotential('oscillator');p.level=2;});
  await page.locator('#evolving [data-source][value=coherent]').check();
  await showWavefunctionDetails(page);
  await showQuantumView(viewer,'all'); await viewer.scrollIntoViewIfNeeded();
  const panes=viewer.locator('.plots section');
  const header=viewer.locator('figure > figcaption:first-child'), more=header.getByRole('button',{name:'Plot navigation'});
  const caption=viewer.locator('.controls h2');
  const overviewTitle='All representations at glance';
  async function checkCaption(single) {
    const buttons=await header.locator('.size button').evaluateAll(nodes=>nodes.map(el=>({
      action:el.classList.contains('more') ? 'navigation' : el.dataset.action, box:el.getBoundingClientRect().toJSON()
    })));
    const expected=single ? ['overview'] : [];
    if (!await figure.evaluate(el=>el.matches(':fullscreen'))) expected.push('expand');
    expected.push('fullscreen','navigation');
    assert.deepEqual(buttons.map(b=>b.action),expected);
    for (const [i,{box}] of buttons.entries()) {
      near(box.height,buttons[0].box.height,.2);near(box.top,buttons[0].box.top,.2);
      if (i) assert.ok(box.left>=buttons[i-1].box.right);
    }
    const rightEdge=await header.evaluate(el=>el.getBoundingClientRect().right-parseFloat(getComputedStyle(el).paddingRight));
    near(buttons.at(-1).box.right,rightEdge,1);
  }
  async function checkSelected(kind) {
    const pane=viewer.locator('[data-view="'+kind+'"]');
    assert.equal(await caption.textContent(),await pane.getAttribute('aria-label'));
    const reset=pane.locator('button.reset');
    await reset.waitFor({state:'attached'});
    if (kind==='surface' || kind==='scatter3d') assert.equal(await reset.isVisible(),await reset.isEnabled());
    assert.equal(await pane.locator('[data-action=overview]').count(),0);
    await checkCaption(true);
  }
  async function checkGrid() {
    await panes.nth(3).locator('canvas[data-frame]').waitFor();
    const rects=await panes.evaluateAll(nodes=>nodes.map(el=>{
      const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height];
    }));
    assert.deepEqual(await panes.evaluateAll(nodes=>nodes.map(el=>el.dataset.view)),['phaseDensity','scatter3d','heatmap','surface']);
    assert.deepEqual(await panes.locator('.pane-caption h3').allTextContents(),
      ['Density and phase','Wavefunction in 3D','Wigner density heatmap','Wigner density surface']);
    assert.equal(await caption.textContent(),overviewTitle);
    assert.equal(await page.getByRole('heading',{name:overviewTitle,exact:true}).count(),1);
    const rule=await viewer.locator('.plots').evaluate(el=>{
      const style=getComputedStyle(el);
      return {style:style.borderTopStyle,width:parseFloat(style.borderTopWidth),top:el.getBoundingClientRect().top};
    });
    assert.ok(rule.style==='solid' && rule.width>=1);
    near(rects[0][1],rule.top+rule.width,1);
    await checkCaption(false);
    for (const r of rects) {near(r[2],rects[0][2],1);near(r[3],rects[0][3],1);assert.ok(r[2]>100 && r[3]>100);}
    near(rects[0][0],rects[2][0],1);near(rects[0][1],rects[1][1],1);
    assert.ok(rects[1][0]>rects[0][0]+100 && rects[2][1]>rects[0][1]+100);
    assert.equal(await back.count(),0);
    const buttons=panes.getByRole('button',{name:/^Maximize/});
    assert.equal(await buttons.count(),4);
    assert.ok(await buttons.evaluateAll(nodes=>nodes.every(btn=>{
      const box=btn.getBoundingClientRect(), header=btn.closest('header'), caption=header.getBoundingClientRect();
      const title=header.querySelector('h3').getBoundingClientRect();
      return Math.abs(caption.right-box.right-parseFloat(getComputedStyle(header).paddingRight))<1 && title.right<=box.left;
    })));
  }
  const fills=async()=> {
    const r=await figure.boundingBox(), size=page.viewportSize();
    near(r.x,0,1);near(r.y,0,1);near(r.width,size.width,1);near(r.height,size.height,1);
  };
  await checkGrid();
  const gesture=viewer.getByRole('combobox',{name:'Scroll gesture'});
  assert.equal(await more.innerText(),'...');
  assert.equal(await viewer.locator('figure > .plots:last-child').count(),1);
  assert.equal(await viewer.locator('figure > footer, figcaption .playback').count(),0);
  assert.equal(await more.getAttribute('aria-expanded'),'false');
  await more.click();
  await gesture.selectOption('pan');
  assert.ok(await viewer.locator('[data-wheel]').evaluateAll(nodes=>nodes.length>=5 && nodes.every(n=>n.dataset.wheel==='pan')));
  await gesture.selectOption('zoom');
  await gesture.press('Escape');
  assert.ok(await focused(more) && await gesture.isHidden());
  await more.click();await gesture.selectOption('auto');await more.click();
  const api=await viewer.evaluate(el=>{
    const all=el.sceneAt(.2), explicit=el.sceneAt(.2,'surface');
    all.heatmap.z[0]=42;
    return [Object.keys(all),all.surface.z[0]===explicit.z[0],all.surface.z[0]!==42];
  });
  assert.deepEqual(api,[kinds,true,true]);
  const plotSize=()=>viewer.locator('.plots').boundingBox();
  const grid=await plotSize(), chart=editor.locator('[data-preset-spectrum] svg[role=img]');
  await chart.press('+');
  const energyRange=()=>chart.evaluate(svg=>[svg.dataset.min,svg.dataset.max]);
  const zoomed=await energyRange();
  await maximize('surface').press('Enter');
  assert.ok(await focused(back));
  await checkSelected('surface');
  await panes.locator('canvas').press('ArrowRight');
  assert.ok(await panes.locator('button.reset').isEnabled());
  assert.equal(await panes.count(),1);
  const single=await plotSize();
  near(single.height,grid.height,1);near(single.width,grid.width,1);
  assert.ok(await editor.isVisible());
  await back.press('Enter');assert.ok(await focused(maximize('surface')));
  await maximize('surface').click();
  const reset=panes.locator('button.reset');
  assert.ok(await reset.isEnabled(),'Returning to the overview preserves the selected camera');
  await reset.click();assert.ok(await reset.isDisabled());
  await back.click();
  await fill.click();await fills();await checkGrid();
  assert.ok(await editor.isHidden());
  for(const kind of kinds) {
    await maximize(kind).click();
    await checkSelected(kind);
    assert.equal(await panes.count(),1);await fills();
    assert.ok((await panes.locator('canvas').boundingBox()).height>page.viewportSize().height*.55);
    await back.click();
    assert.ok(await focused(maximize(kind)));
    assert.ok(await editor.isHidden());
  }
  await fill.click();assert.deepEqual(await energyRange(),zoomed);
  await fill.click();
  const old=page.viewportSize();
  await page.setViewportSize({width:390,height:800});await fills();await checkGrid();await checkHeatmapKeys(viewer);
  for(const kind of kinds) {
    await maximize(kind).click();await checkSelected(kind);
    const reset=panes.locator('button.reset');
    if (kind==='surface' || kind==='scatter3d') {
      await panes.locator('canvas').press('Home');await reset.waitFor({state:'hidden'});
      await panes.locator('canvas').press('ArrowRight');await reset.waitFor();
    }
    const nav=await reset.boundingBox();
    const plot=kind==='heatmap' ? 'rect.border, .axes [data-axis=x][data-label=tick] math' : '.stage';
    const bottom=await panes.locator(plot).evaluateAll(nodes=>Math.max(...nodes.map(node=>node.getBoundingClientRect().bottom)));
    assert.ok(nav.y>=bottom-1,'The control row clears the '+kind+' plot and its ticks on a phone');
    if (kind==='surface' || kind==='scatter3d') { await reset.click();await reset.waitFor({state:'hidden'}); }
    if(kind==='heatmap') await checkHeatmapKeys(viewer);
    await back.click();
  }
  await page.setViewportSize({width:844,height:390});await fills();await checkGrid();await checkHeatmapKeys(viewer);
  await page.waitForFunction(()=>[...document.querySelector('#packets').shadowRoot.querySelectorAll('.stage svg')].every(svg=>
    Math.abs(svg.viewBox.baseVal.height-svg.getBoundingClientRect().height)<1));
  assert.ok((await viewer.locator('[data-view=heatmap] rect.border').boundingBox()).height>25);
  await page.setViewportSize(old);
  await page.keyboard.press('Escape');
  assert.equal(await fill.getAttribute('aria-expanded'),'false');
  assert.ok(await editor.isVisible());
  await chart.press('+');
  const beforeFull=await energyRange();
  for(const kind of ['all','scatter3d']){
    await showQuantumView(viewer,kind);
    await full.click();
    await page.waitForFunction(()=>!!document.fullscreenElement);
    assert.equal(await figure.evaluate(f=>f.matches(':fullscreen')),true);
    await editor.waitFor({state:'hidden'});
    if(kind==='all') await checkGrid(); else await checkSelected(kind);
    if(kind==='all') await maximize('phaseDensity').click();
    await back.click();await checkGrid();
    assert.ok(await figure.evaluate(f=>f.matches(':fullscreen')));
    await full.click();
    await page.waitForFunction(()=>!document.fullscreenElement);
    await editor.waitFor({state:'visible'});
    assert.deepEqual(await energyRange(),beforeFull);
  }
  await fill.click();await full.click();
  await page.waitForFunction(()=>!!document.fullscreenElement);
  await page.evaluate(()=>document.exitFullscreen());
  await fill.waitFor();
  assert.equal(await fill.getAttribute('aria-expanded'),'true');
  assert.ok(await editor.isHidden());
  await fill.click();assert.ok(await editor.isVisible());
  assert.ok(await editor.locator('[value=coherent]').isChecked());
  for (const [locale,title] of [['de','Alle Darstellungen auf einen Blick'],['ru','Все представления сразу']]) {
    await page.locator('#language').selectOption(locale);
    await viewer.getByRole('heading',{name:title,level:2}).waitFor();
    await maximize('heatmap').click();await checkSelected('heatmap');
    await viewer.locator('[data-action=overview]').click();
    await viewer.getByRole('heading',{name:title,level:2}).waitFor();
  }
  await page.locator('#language').selectOption('en');
  await page.locator('#primary').evaluate(p=>{p.selectPotential('freehand');p.energy=8;p.playback.seek(.19);});
  await showQuantumView(viewer,'all');
  for(const selection of ['selected','coherent','packet']) {
    await page.locator('#evolving [data-source][value='+selection+']').check();
    await viewer.scrollIntoViewIfNeeded();
    await page.waitForFunction(selection=>{
      const el=document.querySelector('#packets'), root=el.shadowRoot;
      const painted=[...root.querySelectorAll('.plots section')];
      return el.getAttribute('state')===selection && painted.length===4 &&
        painted.every(p=>p.querySelector('svg') && Math.abs(+p.querySelector('canvas').dataset.timeFs-.19*.6582119569)<1e-8) &&
        (selection!=='coherent' || document.querySelector('#evolving [data-preset-spectrum] .band'));
    },selection);
    const samples=await viewer.evaluate(el=>Object.values(el.sceneAt(.19*.6582119569)).map(f=>[f.kind,f.z.every(Number.isFinite)]));
    assert.deepEqual(samples,kinds.map(k=>[k,true]));
  }
  await maximize('heatmap').click();
  await page.locator('#primary').evaluate(p=>{p.selectPotential('box');p.level=2;});
  await viewer.getByRole('status').waitFor();
  assert.match(await viewer.getByRole('status').innerText(),/open|exterior/i);
  await back.click();assert.equal(await caption.textContent(),overviewTitle);
  await page.locator('#evolving [data-source][value=coherent]').check();
  await viewer.locator('[data-view=surface] [data-axis=z] math').first().waitFor();
  const alias=await page.evaluate(()=>{
    const el=document.createElement('phasespace-widget');
    el.setAttribute('potential-id','lab'); el.level=2; document.body.append(el);
    const kind=el.sceneAt()?.kind;
    el.setAttribute('view','scatter3d');
    const wire=el.sceneAt()?.kind, shared=el.potential===document.querySelector('#primary').potential;
    el.remove();return [kind,wire,shared];
  });
  assert.deepEqual(alias,['heatmap','scatter3d',true]);
  console.log('Verified 2×2 sizing, four individual views, fill window, native fullscreen, mobile layout, snapshot isolation and legacy embedding.');
}
