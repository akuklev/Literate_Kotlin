import assert from 'node:assert/strict';
import { checkArrowClearance } from './check-axes.mjs';
import { showQuantumView } from './check-fixtures.mjs';
import { PhaseViewport, SharedPotential, QuantumPort, waveAmplitudeScale } from './build/js/solver.mjs';
import { SpatialCamera, spatialAxes } from './spatial-camera.js';
import { sampleCloud } from './potential-cloud.js';

function near(actual, expected, tolerance = 1e-9) {
  assert.ok(Number.isFinite(actual) && Math.abs(actual-expected) <= tolerance,
    actual+' differs from '+expected+' by more than '+tolerance);
}
const range = a => [a[0], a.at(-1)];

// Measure the bounding rectangle of the actual physical intervals in screen pixels.
function surfaceBox(camera, home) {
  const projection = camera.projection(camera.width,camera.height);
  const domains = camera.domains(projection,home.signed);
  const ends = domains.map(d=>[d.start,d.end]);
  const points = ends[0].flatMap(x=>ends[1].flatMap(k=>ends[2].map(w=>projection.project(x,k,w))));
  return {domains, left:Math.min(...points.map(p=>p[0])), right:Math.max(...points.map(p=>p[0])),
    top:Math.min(...points.map(p=>p[1])), bottom:Math.max(...points.map(p=>p[1]))};
}

function checkSurfaceFit(home) {
  const camera = new SpatialCamera();
  camera.home = home;
  for (const [width,height,yaw,pitch,u,v,anchored] of [
    [720,450,-.52,.52,.5,.47,true],[1000,310,.65,.82,.46,.56,true],
    [355,600,.18,.06,.65,.37,false],[360,650,.2,0,.98,.99,false]
  ]) {
    camera.reset();
    camera.resize(width,height);
    camera.yaw=yaw; camera.pitch=pitch;
    const box = () => surfaceBox(camera,home);
    const covers = b => b.left<=1e-7 && b.right>=width-1e-7 && b.top<=1e-7 && b.bottom>=height-1e-7;
    const initial = box(), zoomTo = z => camera.navigate(u,v,0,0,camera.zoom/z);
    zoomTo(32);
    const full = box(), fit = (full.right-full.left)/(initial.right-initial.left);
    assert.ok(covers(full) && fit>1.05 && fit<camera.zoom);
    if (anchored) {
      // The last of the four physical edges to cross a viewport edge sets the threshold.
      const x=u*width, y=(1-v)*height;
      near(fit,Math.max(x/(x-initial.left),(width-x)/(initial.right-x),
        y/(y-initial.top),(height-y)/(initial.bottom-y)));
    }
    zoomTo(1);
    for (const z of [(1+fit)/2,fit-.0001,fit,fit+.0001,fit*2,fit,1]) {
      zoomTo(z);
      const b=box();
      near(b.right-b.left,(initial.right-initial.left)*Math.min(z,fit),1e-8);
      near(b.bottom-b.top,(initial.bottom-initial.top)*Math.min(z,fit),1e-8);
      assert.equal(covers(b),z>=fit);
      for (const [i,d] of b.domains.entries()) {
        const first=initial.domains[i];
        near(d.hi-d.lo,(first.hi-first.lo)*Math.min(1,fit/z));
        if (z<=fit) { near(d.lo,first.lo); near(d.hi,first.hi); }
      }
      if (z>=fit) for (const edge of ['left','right','top','bottom']) near(b[edge],full[edge],1e-8);
    }

    // Changing the cursor once detail zoom is underway must leave the box fixed.
    zoomTo(fit*1.1);
    camera.navigate(.72,.33,0,0,.8);
    for (const edge of ['left','right','top','bottom']) near(box()[edge],full[edge],1e-8);
    camera.reset(); camera.yaw=yaw; camera.pitch=pitch;
    camera.navigate(.5,.47,.06,-.035,1);
    const panned=box().domains;
    zoomTo(1.015);
    for (const [i,d] of box().domains.entries()) {
      near(d.lo,panned[i].lo); near(d.hi,panned[i].hi);
    }

    // A trackpad can send the same zoom in one event or in many small ones.
    const crossing = steps => {
      camera.reset(); camera.yaw=yaw; camera.pitch=pitch;
      camera.navigate(.64,.36,0,0,1/1.12);
      for (let i=0;i<steps;i++) camera.navigate(u,v,0,0,(1.12/12)**(1/steps));
      return box();
    };
    const single = crossing(1), successive = crossing(48);
    for (const edge of ['left','right','top','bottom']) near(single[edge],successive[edge],1e-7);
  }
}

function checkAmplitudeAxes(port) {
  const camera = new SpatialCamera();
  const home = camera.sample(port,'scatter3d',0);
  const scale = waveAmplitudeScale(home.positionLimit);
  // The GPU places a sample of amplitude ±1 at ±1/scale in world coordinates.
  const zeroX = -1-2*home.x[0]/(home.x.at(-1)-home.x[0]);
  for (const [zoom,yaw,pitch] of [[1,-.52,.52],[.18,-Math.PI,-1.3],[4,-.52,.52]]) {
    camera.zoom = zoom; camera.yaw = yaw; camera.pitch = pitch;
    const projection = camera.projection(camera.width,camera.height,true);
    const axisX = Math.max(projection.focus[0]-projection.half,Math.min(projection.focus[0]+projection.half,zeroX));
    const axes = spatialAxes(projection,camera.width,camera.height,camera.domains(projection,false),'en',true);
    for (const [component,key] of [[1,'y'],[2,'z']]) {
      const axis = axes[key];
      assert.ok(axis.visible && !axis.headed);
      for (const [value,end] of [[-1,1],[1,2]]) {
        const point = [axisX,0,0];
        point[component] = value/scale;
        const [x,y] = projection.project(...point);
        const visible = x>=0 && x<=camera.width && y>=0 && y<=camera.height;
        if (zoom === 1) assert.ok(visible, 'Both endpoints fit at the home camera');
        const label = axes.labels.find(l=>l.axis===key && l.text===value.toFixed(1));
        assert.equal(!!label,visible);
        if (!visible) continue;
        near(axis.shaft['x'+end],x);
        near(axis.shaft['y'+end],y);
        const cap = axis.ticks.find(t=>Math.hypot((t.x1+t.x2)/2-x,(t.y1+t.y2)/2-y)<1e-8);
        assert.ok(cap, key+' needs a two-sided tick at '+value);
        near(Math.hypot(cap.x2-cap.x1,cap.y2-cap.y1),12);
        near((cap.x2-cap.x1)*(axis.shaft.x2-axis.shaft.x1)+(cap.y2-cap.y1)*(axis.shaft.y2-axis.shaft.y1),0,1e-8);
      }
    }
  }
}

export function checkSpatialWindows() {
  const model = new SharedPotential(), port = new QuantumPort(model);
  model.select('well');
  port.configure('selected',18,0,false);
  checkAmplitudeAxes(port);
  const home = port.scene('scatter3d',0);
  const wave = port.complexWindow(9,15,0), t = Math.PI/(2*port.energy);
  const k = Math.sqrt(port.energy*model.mass/3.80998212);
  assert.ok(wave.x[0] > home.x.at(-1));
  assert.ok(wave.potentialCurve.x[0] <= 9 && wave.potentialCurve.x.at(-1) >= 15);
  assert.equal(wave.potentialCurve.diameterScale,home.potentialCurve.diameterScale);
  const next = port.complexWindow(9,15,t);
  for (let i=1;i<wave.x.length;i+=23) {
    const angle = k*(wave.x[i]-home.x.at(-1));
    const re = home.y.at(-1), im = home.z.at(-1);
    near(wave.y[i],re*Math.cos(angle)-im*Math.sin(angle));
    near(wave.z[i],re*Math.sin(angle)+im*Math.cos(angle));
    near(next.y[i],wave.z[i]); near(next.z[i],-wave.y[i]);
  }
  const lead = port.surfaceWindow(9,15,-3,3,0);
  const i = Math.floor(lead.x.length/2), n = lead.x.length;
  const max = lead.y.reduce((best,_,j)=>lead.z[j*n+i]>lead.z[best*n+i] ? j : best,0);
  assert.ok(lead.z[max*n+i] > .1);
  near(lead.y[max],k,.25);
  const heat = new PhaseViewport(), h = port.scene('heatmap',0);
  heat.domain(...range(h.x),...range(h.y)); heat.navigate(.5,.5,.5,0,1);
  port.heatmapWindow(heat,0);
  assert.equal(port.surfaceWindow(9,15,-3,3,t),lead);
  assert.equal(port.densityWindow(new PhaseViewport(),t).x.at(-1),home.x.at(-1));
  assert.equal(port.complexWindow(9,15,t),next);

  model.select('coulomb');
  port.configure('selected',0,1,false);
  checkAmplitudeAxes(port);
  model.select('oscillator');
  port.configure('coherent',8,2,false);
  const camera = new SpatialCamera();
  camera.resize(920,500);
  const base = camera.sample(port,'surface',0);
  checkSurfaceFit(base);
  port.configure('selected',0,2,false);
  checkSurfaceFit(port.scene('surface',0));
  port.configure('coherent',8,2,false);
  camera.navigate(.5,.47,0,0,2);
  const enlarged = camera.sample(port,'surface',0);
  near(enlarged.x[0],2*base.x[0],enlarged.x[1]-enlarged.x[0]+1e-9);
  near(enlarged.y.at(-1),2*base.y.at(-1),enlarged.y[1]-enlarged.y[0]+1e-9);
  assert.ok(enlarged.x.length*enlarged.y.length > 65536);
  const spring = .06241509*model.spring, a = 3.80998212/model.mass;
  const length = (2*a/spring)**.25, omega = 2*a/length**2;
  const displacement = Math.sqrt(2*(port.energy-omega/2)/spring);
  for (const time of [0,port.duration/8,0]) {
    const f = port.surfaceWindow(base.x.at(-1)-.2,base.x.at(-1)+.3,-1,1,time);
    const j = Math.floor(f.y.length*.6), i = f.x.findIndex(x=>x>base.x.at(-1)) + 2;
    const q = displacement*Math.cos(omega*time), p = -displacement*Math.sin(omega*time)/length**2;
    const expected = Math.exp(-(((f.x[i]-q)/length)**2) - ((f.y[j]-p)*length)**2)/Math.PI;
    near(f.z[j*f.x.length+i]/expected,1);
    assert.equal(f.colorLimit,base.colorLimit);
  }
  for (const [pitch,yaw] of [[0,0],[0,Math.PI/2],[.001,Math.PI/2],[1.3,-2]]) {
    camera.pitch=pitch; camera.yaw=yaw;
    camera.navigate(.4,.6,-.2,.17,1);
    for (const wave of [false,true]) {
      const projection=camera.projection(camera.width,camera.height,wave);
      const projected=projection.project(...projection.focus);
      near(projected[0],.5*camera.width); near(projected[1],.53*camera.height); near(projected[2],0);
      assert.ok(projection.matrix.every(Number.isFinite) && projection.focus.every(x=>Math.abs(x)<100));
    }
  }
  camera.reset();
  assert.equal(camera.sample(port,'surface',0),port.scene('surface',0));
  port.configure('selected',5.1,0,false);
  const trial=port.surfaceWindow(37,42,-5,5,0);
  assert.ok(trial.z.every(Number.isFinite) && trial.z.some(value=>Math.abs(value)>1e200));

  model.select('freehand');
  port.configure('packet',8,0,false);
  const packet=port.scene('scatter3d',0), edge=packet.x.at(-1);
  const packetWave=time=>port.complexWindow(edge-2,edge+2,time);
  const packetField=time=>port.surfaceWindow(edge-2,edge+2,-2,2,time);
  const start=packetWave(0), field=packetField(0);
  const j=start.x.findIndex(x=>x>edge), col=field.x.findIndex(x=>x>edge);
  assert.ok(j>0 && col>0 && start.y[j]!==0 && field.marginalX[col]>0);
  const evolved=packetWave(.15), moving=packetField(.15);
  assert.ok(evolved.y[j]!==start.y[j] && moving.marginalX[col]!==field.marginalX[col]);
  assert.equal(evolved.positionLimit,start.positionLimit); assert.equal(moving.colorLimit,field.colorLimit);
  near(packetWave(0).y[j]/start.y[j],1);
  near(packetField(0).marginalX[col]/field.marginalX[col],1);

  model.select('box');
  port.configure('selected',0,1,false);
  const outside=port.complexWindow(-9,-5,0), reference=port.scene('scatter3d',0);
  assert.ok(outside.y.every(v=>v===0) && outside.z.every(v=>v===0));
  const wall=sampleCloud(outside.potentialCurve,...range(outside.x),64,...range(reference.x));
  assert.ok(wall.xmax < -1 && wall.xmin===wall.xmax && wall.radius===0);
  const boundaries=curve=>curve.boundaries.map(({x, sign})=>[x,sign]);
  assert.deepEqual(boundaries(outside.potentialCurve),[[0,1],[model.width,1]]);
  model.setNumber('width',3.75);
  port.configure('selected',0,1,false);
  assert.deepEqual(boundaries(port.complexWindow(3.5,4,0).potentialCurve),[[0,1],[3.75,1]]);
  for (const [kind,expected] of [
    ['wall',[[0,1]]],['mie',[[0,1]]],['coulomb',[[0,-1]]],['yukawa',[[0,-1]]],
    ['well',[]],['freehand',[]],['oscillator',[]],['morse',[]]
  ]) {
    model.select(kind);
    const curve=port.potentialWindow(-1,4);
    assert.deepEqual(boundaries(curve),expected,kind+' physical limits');
    assert.deepEqual(Array.from(curve.hardWalls),kind==='wall' ? [0] : []);
    if (expected.length) assert.equal(sampleCloud(port.potentialWindow(-3,-1),-3,-1,64).radius,0);
  }
  console.log('Verified full viewport coverage before surface detail zoom in four poses, transmitted phase, Gaussian heights and hard walls.');
}

async function painted(canvas,kind) {
  // Measure WebGL pixels independently of the focus ring, SVG axes, legend and reset button.
  const style = '.stage canvas{outline:none!important}.stage > svg,.stage > button,.stage > .potential-key{visibility:hidden!important}';
  const data = (await canvas.screenshot({style})).toString('base64');
  return canvas.evaluate(async (_, {data,kind}) => {
    const image=new Image(); image.src='data:image/png;base64,'+data; await image.decode();
    const buffer=document.createElement('canvas'); buffer.width=image.width; buffer.height=image.height;
    const ctx=buffer.getContext('2d'); ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,image.width,image.height).data;
    let columns=0, count=0, amber=0, teal=0;
    for(let x=0;x<image.width;x++) {
      let found=false;
      for(let y=0;y<image.height;y++) {
        const i=4*(y*image.width+x), r=pixels[i], g=pixels[i+1], b=pixels[i+2];
        if(r>g+2 && g>b+2 && r-b>=8) amber++;
        if(Math.min(g,b)>r+8 && Math.abs(g-b)<18) teal++;
        const ink=kind==='scatter3d' ? b>r+55 && b>g+30 : Math.max(r,g,b)-Math.min(r,g,b)>36;
        if(ink) { found=true; count++; }
      }
      if(found) columns++;
    }
    const area=image.width*image.height;
    return {columns:columns/image.width, area:count/area, amber:amber/area, teal:teal/area};
  },{data,kind});
}

export async function checkSpatialNavigation(browser, url = new URL('../OneDimSchroedinger.html',import.meta.url).href) {
  const page=await browser.newPage({locale:'en',viewport:{width:1160,height:940}});
  try {
    await page.context().setOffline(true); await page.goto(url);
    const viewer=page.locator('#packets'), main=page.locator('#primary');
    await page.locator('#theme').selectOption('monitor');
    await main.evaluate(p=>{p.playback.pause();p.selectPotential('well');p.energy=18;});
    await page.locator('#evolving [data-source][value=selected]').check();
    const bounds=kind=>viewer.evaluate((w,k)=>{
      const s=w.sceneAt(0,k);
      return {x:[s.x[0],s.x.at(-1)],...(k==='surface' && {k:[s.y[0],s.y.at(-1)]})};
    },kind);
    for(const mode of ['single','all']) for(const kind of ['scatter3d','surface']) {
      await showQuantumView(viewer,mode==='all' ? mode : kind);
      const pane=viewer.locator('[data-view='+kind+']'), canvas=pane.locator('canvas');
      await pane.scrollIntoViewIfNeeded();
      const shaft=pane.locator('g[data-axis=x] line.shaft');
      await shaft.waitFor(); await canvas.press('Home');
      if (kind==='scatter3d') {
        assert.deepEqual(await pane.locator('.axes .head').evaluateAll(heads=>heads.map(h=>h.parentNode.dataset.axis)),['x']);
        await checkArrowClearance(pane);
        assert.ok((await painted(canvas,kind)).teal>.002, 'the centred well is teal in '+mode);
        await main.evaluate(p=>p.potential.setNumber('bottom',13.6));
        assert.ok((await painted(canvas,kind)).amber>.002, 'the inverted well is amber in '+mode);
        await main.evaluate(p=>p.potential.setNumber('bottom',-13.6));
      }
      const home=await bounds(kind), other=kind==='surface' ? 'heatmap' : 'phaseDensity';
      const untouched=await bounds(other);
      if (kind==='surface') {
        const length=()=>shaft.evaluate(l=>l.getTotalLength());
        const shaftAtHome=await length(), meshAtHome=await painted(canvas,kind);
        const box=await canvas.boundingBox();
        const x=Math.round(box.x+.47*box.width), y=Math.round(box.y+.51*box.height);
        const pinch=factor=>canvas.dispatchEvent('wheel',{buttons:1,ctrlKey:true,clientX:x,clientY:y,deltaY:-Math.log(factor)/.012});
        await pinch(1.07);
        assert.deepEqual(await bounds(kind),home,'The full surface is retained during the first zoom');
        assert.ok(await length()>1.035*shaftAtHome,'The axes grow with the sampled surface');
        const enlarged=await painted(canvas,kind);
        assert.ok(enlarged.columns>meshAtHome.columns*1.025,'The WebGL footprint grows in '+mode);
        const volume=await viewer.evaluate(w=>{const s=w.sceneAt(0,'surface'); return {
          kind:'surface',x:[s.x[0],s.x.at(-1)],y:[s.y[0],s.y.at(-1)],signed:s.signed,colorLimit:s.colorLimit};});
        const camera=new SpatialCamera(); camera.resize(box.width,box.height); camera.home=volume;
        const atHome=surfaceBox(camera,volume), px=x-box.x, py=y-box.y;
        const contact=[px/(px-atHome.left),(box.width-px)/(atHome.right-px),
          py/(py-atHome.top),(box.height-py)/(atHome.bottom-py)];
        const cover=Math.max(...contact), between=(Math.max(1.07,Math.min(...contact))+cover)/2;
        await pinch(between/1.07);
        assert.deepEqual(await bounds(kind),home,'Touching one viewport edge must retain the full x and k ranges');
        await pinch(cover*1.35/between);
        const detail=await bounds(kind);
        assert.ok(detail.x[1]-detail.x[0]<home.x[1]-home.x[0] && detail.k[1]-detail.k[0]<home.k[1]-home.k[0]);
        await canvas.press('Home');
        assert.deepEqual(await bounds(kind),home);
      }
      for(let n=0;n<4;n++) await canvas.press('-');
      const wide=await bounds(kind);
      assert.ok(wide.x[0]<home.x[0] && wide.x[1]>home.x[1],
        kind+' in '+mode+' should zoom out from '+home.x+' to a wider interval, got '+wide.x);
      if(kind==='surface') assert.ok(wide.k[0]<home.k[0] && wide.k[1]>home.k[1]);
      const labels=await pane.locator('[data-axis=x][data-label=tick] annotation').allTextContents();
      assert.ok(labels.some(label=>Number(label)>home.x[1] || Number(label)<home.x[0]));
      if (kind==='scatter3d') {
        for (const axis of ['y','z']) {
          const marks=await pane.locator('[data-axis='+axis+'][data-label=tick] annotation').allTextContents();
          assert.ok(marks.includes('-1.0') && marks.includes('1.0'));
          assert.ok(marks.every(label=>Math.abs(Number(label))<=1));
        }
      }
      await canvas.press('Home');
      if (mode==='all') { await canvas.press('ArrowRight'); await canvas.press('ArrowDown'); }
      // Pan parallel to the projected x axis until the entire original mesh is offscreen.
      const [dx,dy]=await shaft.evaluate(line=>[line.x2.baseVal.value-line.x1.baseVal.value,line.y2.baseVal.value-line.y1.baseVal.value]);
      const box=await canvas.boundingBox();
      await canvas.dispatchEvent('wheel',{buttons:1,clientX:box.x+.5*box.width,clientY:box.y+.5*box.height,deltaX:1.55*dx,deltaY:1.55*dy});
      const exterior=await bounds(kind);
      assert.ok(exterior.x[0]>home.x[1]);
      if (kind==='scatter3d') await checkArrowClearance(pane);
      const coverage=await painted(canvas,kind);
      if(kind==='scatter3d') {
        assert.ok(coverage.amber<.001 && coverage.teal<.001, 'the zero exterior has no potential cloud in '+mode+' '+JSON.stringify(coverage));
        const lead=await viewer.evaluate(w=>{
          const {x,potentialCurve:c}=w.sceneAt(0,'scatter3d');
          return [c.x.at(-2)<=x[0],c.x.at(-1)>=x.at(-1),...c.energy.slice(-2)];
        });
        assert.deepEqual(lead,[true,true,0,0]);
      }
      assert.ok(coverage.columns>.23 && (kind==='scatter3d' || coverage.area>.035),
        kind+' in '+mode+' must paint the exterior mesh: '+JSON.stringify(coverage));
      const marks=await pane.locator('[data-axis=x][data-label=tick] annotation').allTextContents();
      assert.ok(marks.some(v=>Number(v)>home.x[1]) && marks.every(v=>Number(v)>0));
      assert.deepEqual(await bounds(other),untouched);
      await pane.locator('button.reset').click();
      assert.deepEqual(await bounds(kind),home);
    }
    for (const [kind,view,theme] of [['coulomb','scatter3d','monitor'],['morse','all','projector']]) {
      await main.evaluate((p,kind)=>{p.selectPotential(kind);p.level=1;},kind);
      await page.locator('#theme').selectOption(theme);
      await showQuantumView(viewer,view);
      const canvas=viewer.locator('[data-view=scatter3d] canvas');
      await canvas.scrollIntoViewIfNeeded();
      await canvas.press('Home');
      const coverage=await painted(canvas,'scatter3d');
      assert.ok(coverage.teal>.002,kind+' well is teal: '+JSON.stringify(coverage));
      if(kind==='morse') assert.ok(coverage.amber>.002,'the repulsive Morse wall is amber: '+JSON.stringify(coverage));
      else assert.ok(coverage.amber<.001,'the attractive Coulomb field has only a teal cloud');
    }
    await main.evaluate(p=>{p.selectPotential('box');p.level=1;p.potential.setNumber('width',3.75);});
    for (const view of ['all','scatter3d']) {
      await showQuantumView(viewer,view);
      const canvas=viewer.locator('[data-view=scatter3d] canvas');
      await canvas.press('Home');
      const walls=await viewer.evaluate(w=>{
        const first=w.sceneAt(0,'scatter3d').potentialCurve.boundaries;
        first[1].x=0;
        return w.sceneAt(0,'scatter3d').potentialCurve.boundaries;
      });
      assert.deepEqual(walls,[{x:0,sign:1},{x:3.75,sign:1}]);
      assert.ok((await painted(canvas,'scatter3d')).amber>.02,'two visible box walls in '+view);
    }
    console.log('Verified extended 3D plots, signed potentials and editable infinite box walls in both layouts.');
  } finally { await page.close(); }
}
