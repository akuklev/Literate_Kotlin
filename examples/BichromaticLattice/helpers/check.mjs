import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright-core';
import {HarperBands,periodRatios} from './build/js/solver.mjs';
import {bandProbe} from './harper-charts.js';

function close(x,y,tolerance=1e-9) {
  assert.ok(Math.abs(x-y)<=tolerance,`${x} differs from ${y} by more than ${tolerance}`);
}

function checkBands(a,q) {
  assert.equal(a.length,2*q);
  for (let i=0;i<a.length;i++) {
    assert.ok(Number.isFinite(a[i]));
    if (i) assert.ok(a[i]>=a[i-1]-1e-11);
    close(a[i],-a[a.length-1-i]);
  }
}

function checkHarper() {
  const keys=periodRatios.get();
  for (const [j,d] of [[1,2],[1,0],[.1,6],[1.75,.65]]) {
    for (const key of keys) {
      const h=new HarperBands(j,d,key);
      if (h.irrational) {
        const golden=key==='golden';
        const rho=golden ? (1+Math.sqrt(5))/2 : Math.SQRT2;
        close(h.frequency,rho,1e-15);
        close(h.site(-43,47),d*Math.cos(-86*Math.PI*rho+47*Math.PI/180),1e-11);
        assert.equal(h.ratios.at(-1),golden ? '1597/987' : '1393/985');
        for (const [i,r] of h.ratios.entries()) {
          const [p,q]=r.split('/').map(Number);
          assert.ok(Math.abs(p/q-rho)<1/(q*q));
          const edges=h.spectrum(i);
          checkBands(edges,q);
          if (!d) {
            close(edges[0],-2*j);
            for (let k=2;k<edges.length;k+=2) close(edges[k],edges[k-1]);
          }
        }
        continue;
      }
      const [p,q]=key.split('/').map(Number);
      close(h.site(2,15),h.site(2+q,15));
      // Compare both reflection blocks with independent full cyclic matrices
      // at Chambers' extrema. At intermediate phases each band is contained.
      const all=h.spectrum(0), plus=h.periodic(0), minus=h.periodic(180/q);
      const inner=h.periodic(19), repeated=h.periodic(19+360/q);
      checkBands(all,q);
      for (let i=0;i<all.length;i++) {
        const extreme=i%2 ? Math.max : Math.min;
        close(all[i],extreme(plus[i],minus[i]));
        close(all[i],extreme(all[i],inner[i]));
        close(inner[i],repeated[i]);
      }
      if (q===2) {
        const v=d*Math.abs(Math.cos(19*Math.PI/180));
        close(inner[0],-Math.hypot(2*j,v)); close(inner[1],-v);
        close(inner[2],v); close(inner[3],Math.hypot(2*j,v));
      }
      const reflected=h.butterfly(2*q-p,q);
      const exchanged=d ? new HarperBands(d/2,2*j,key).spectrum(0) : all;
      all.forEach((v,i)=>{ close(v,reflected[i]); close(v,exchanged[i]); });
    }
  }
  assert.deepEqual(bandProbe([-2,-1,1,2],0),{band:false,lo:-1,hi:1});
  assert.deepEqual(bandProbe([-2,-1,1,2],1),{band:true,lo:1,hi:2});
  assert.equal(bandProbe([-2,-1,1,2],-3),null);
}


checkHarper();
console.log('Verified Bloch edges, duality, the phase period and both sequences of convergents.');

const browser=await chromium.launch({executablePath:process.env.CHROME_BIN || undefined});
const snapshot=process.argv.includes('--snapshot');
try {
  const page=await browser.newPage({locale:'en',viewport:{width:1280,height:910},deviceScaleFactor:snapshot ? 2 : 1});
  await page.context().setOffline(true);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',req=>{ if(/^https?:/.test(req.url())) errors.push(req.url()); });
  await page.goto(new URL('../BichromaticLattice.html',import.meta.url).href);
  const selector=page.locator('bichromatic-lattice');
  const ratio=selector.locator('#ratio'), atlas=selector.locator('canvas.butterfly');
  const spectrum=selector.locator('canvas.spectrum'), sites=selector.locator('canvas.sites');
  const data=canvas=>canvas.evaluate(el=>el.toDataURL());
  const set=async(name,value)=>{
    const input=selector.locator('input[name="'+name+'"]');
    await input.fill(String(value));
    await input.press('Enter');
  };
  await selector.locator('.butterfly[data-columns="481"]').waitFor();
  assert.equal(await ratio.inputValue(),'sqrt2');
  assert.equal(await spectrum.getAttribute('data-bands'),'985');
  if (snapshot) {
    await page.setViewportSize({width:980,height:850});
    await page.locator('#theme').selectOption('projector');
    await page.mouse.move(2,2);
    await page.evaluate(()=>document.fonts.ready);
    await selector.locator('.diagrams').screenshot({path:fileURLToPath(new URL('bichromatic.png',import.meta.url))});
  }
  const initial=await data(spectrum),pattern=await data(sites);
  await set('phase',48);
  assert.ok(initial===await data(spectrum));
  assert.ok(pattern!==await data(sites));
  await ratio.selectOption('golden');
  assert.equal(await spectrum.getAttribute('data-bands'),'987');
  assert.ok(initial!==await data(spectrum));
  const guide=await data(atlas);
  for(const plot of [atlas,spectrum]) {
    await plot.hover();
    const hovered=await data(atlas);
    const released = await plot.evaluate(el=>{
      const b=el.getBoundingClientRect();
      const p={clientX:b.x+b.width*.5,clientY:b.y+b.height*.5};
      const events=[new WheelEvent('wheel',{...p,deltaY:-100,cancelable:true}),
        new WheelEvent('wheel',{...p,deltaY:-15,ctrlKey:true,cancelable:true}),
        ...['gesturestart','gesturechange','gestureend'].map(type=>
          Object.assign(new Event(type,{cancelable:true}),p,{scale:type==='gesturestart' ? 1 : 2}))];
      return [getComputedStyle(el).touchAction,events.every(e=>el.dispatchEvent(e))];
    });
    assert.deepEqual(released,['auto',true]);
    assert.ok(hovered===await data(atlas));
    const scroll=await page.evaluate(()=>scrollY);
    await page.mouse.down();
    try {
      await page.mouse.wheel(0,-100);
      await selector.getByRole('button',{name:'Reset view'}).waitFor();
    } finally { await page.mouse.up(); }
    assert.equal(await page.evaluate(()=>scrollY),scroll);
    assert.ok(guide!==await data(atlas));
    await plot.press('Home');
    assert.ok(guide===await data(atlas));
  }
  await spectrum.press('+');
  await selector.getByRole('button',{name:'Reset view'}).waitFor();
  assert.ok(guide!==await data(atlas));
  await spectrum.press('Home');
  await selector.getByRole('button',{name:'Reset view'}).waitFor({state:'hidden'});
  assert.ok(guide===await data(atlas));
  await spectrum.hover({position:{x:200,y:80}});
  assert.match(await selector.locator('.readout').innerText(),/eV/);
  await page.mouse.move(1,1);
  await ratio.selectOption('3/2');
  const before=await data(spectrum);
  await set('phase',90);
  assert.ok(before!==await data(spectrum));
  await set('hopping',1.25);
  await selector.locator('button.dual').click();
  assert.equal(await selector.locator('input[name=modulation]').inputValue(),'2.50');

  await atlas.press('+');
  const atCentre=await data(spectrum);
  await atlas.press('ArrowDown');
  assert.notEqual(await data(spectrum),atCentre);
  await atlas.press('Home');
  for (const [width,lang] of [[320,'ru'],[730,'de'],[1260,'en']]) {
    await page.setViewportSize({width,height:900});
    await page.locator('#language').selectOption(lang);
    await selector.locator('section[lang='+lang+']').waitFor();
    assert.ok(await selector.evaluate(el=>{
      const root=el.shadowRoot, box=el.getBoundingClientRect();
      return document.body.scrollWidth<=innerWidth &&
        [...root.querySelectorAll('math,input,select,canvas')].every(node=>{
          const rect=node.getBoundingClientRect();
          return rect.width>0 && rect.right<=box.right+1 && rect.left>=box.left-1;
        });
    }),'Layout at '+width+'px');
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
  }
  await page.locator('#language').selectOption('ru');
  await page.locator('#theme').selectOption('teal-light');
  await page.reload();
  await selector.locator('section[lang=ru]').waitFor();
  assert.equal(await page.locator('html').getAttribute('data-theme'),'teal-light');
  assert.deepEqual(errors,[]);
  console.log('Verified offline spectra and site energies, phase, shared pan and zoom, reset, three languages, saved preferences and compact layouts.');
} finally { await browser.close(); }
