import assert from 'node:assert/strict';

export async function checkTrackpad(browser) {
  const page=await browser.newPage({locale:'en',viewport:{width:1360,height:940}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try {
    await page.goto(process.env.SCHROEDINGER_TEST_URL || new URL('../OneDimSchroedinger.html',import.meta.url).href);
    const primary=page.locator('#primary'), graph=primary.locator('svg[role=application]');
    await graph.waitFor();
    await primary.evaluate(p=>p.playback.pause());
    const state=()=>primary.evaluate(p=>[p.viewport.xmax-p.viewport.xmin,p.energy]);
    async function point(plot) {
      await plot.scrollIntoViewIfNeeded();
      const p=await plot.boundingBox();
      return {x:p.x+p.width*.653,y:p.y+p.height*.315};
    }
    const tx=async(plot,fn)=>{
      const p=await point(plot);
      await page.mouse.move(p.x,p.y);
      await page.mouse.down();
      try {await fn(p)} finally {await page.mouse.up()}
    };
    const hover=async plot=>{
      const p=await point(plot);
      await page.mouse.move(p.x,p.y);
      return p;
    };
    const swipe=async plot=>{
      await hover(plot);
      await page.mouse.wheel(48,6);
    };
    const altDrag=(plot,dy)=>tx(plot,async p=>{
      await page.keyboard.down('Alt');
      try { await page.mouse.move(p.x,p.y+dy,{steps:4}) } finally {await page.keyboard.up('Alt')}
    });
    function native(scale=2,turn=0) {
      return page.evaluate(({scale,turn})=>{
        const dispatched=[];
        for (const [type,value,degrees] of [['gesturestart',1,0],['gesturechange',Math.sqrt(scale),turn/2],
          ['gesturechange',scale,turn],['gestureend',scale,turn]]) {
          const e=Object.assign(new Event(type,{cancelable:true,bubbles:true}),{
            scale:value,rotation:degrees,clientX:0,clientY:0,buttons:0});
          dispatched.push(!document.dispatchEvent(e));
        }
        return dispatched;
      },{scale,turn});
    }
    const [span,energy]=await state();
    const held=[true,true,true,true],released=[false,false,false,false];
    await page.mouse.move(1,1);
    assert.deepEqual(await native(),released);
    await tx(graph,async()=>{
      await graph.evaluate(el=>el.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,pointerType:'mouse',buttons:0})));
      assert.deepEqual(await native(2),held);
      assert.ok(Math.abs((await state())[0]*2-span)<1e-6);
      assert.deepEqual(await native(.5),held);
      assert.ok(Math.abs((await state())[0]-span)<1e-6);
      // A Mac pinch can also arrive as a control-wheel over the shadow host.
      assert.equal(await primary.evaluate(el=>el.dispatchEvent(new WheelEvent('wheel',{
        cancelable:true,bubbles:true,composed:true,ctrlKey:true,buttons:0,deltaY:-15}))),false);
    });
    assert.ok((await state())[0]<span);
    assert.equal((await state())[1],energy);
    await page.mouse.move(1,1);
    assert.deepEqual(await native(),released);
    await graph.press('Home');
    // Chromium's native pinch injector reproduces the Mac control-wheel
    // sequence with buttons=0. The button owner must retain the gesture.
    const input=await page.context().newCDPSession(page);
    const pinch=({x,y},scaleFactor)=>input.send('Input.synthesizePinchGesture',{
      x:Math.round(x),y:Math.round(y),scaleFactor,relativeSpeed:1200,gestureSourceType:'mouse'
    });
    const focus=await hover(graph);
    await pinch(focus,1.45);
    assert.ok((await state())[0]<span*.93,'a pinch without a click zooms the plot');
    assert.equal(await page.evaluate(()=>visualViewport.scale),1);
    await graph.press('Home');
    assert.deepEqual(await native(2),held);
    assert.ok(Math.abs((await state())[0]*2-span)<1e-6);
    await graph.press('Home');
    await tx(graph,async p=>{
      await pinch(p,1.45);
      assert.ok((await state())[0]<span*.93);
      assert.equal(await page.evaluate(()=>visualViewport.scale),1);
      await pinch(p,1/1.45);
      assert.ok(Math.abs((await state())[0]-span)<span*.01);
    });

    await graph.press('Home');
    await altDrag(graph,-28);
    assert.ok((await state())[0]<span);
    await graph.press('Home');
    const viewer=page.locator('#packets');
    for (const view of ['phaseDensity','heatmap','surface','scatter3d']) {
      const pane=viewer.locator('[data-view='+view+']');
      const el=pane.locator(view==='heatmap'?'svg[role=application]':'canvas').first();
      await pane.scrollIntoViewIfNeeded();
      await pane.locator('g.axes').first().waitFor({state:'attached'});
      const reset=pane.locator('button.reset');
      await pinch(await hover(el),1.38);
      await reset.waitFor();await reset.click();
      await hover(el);
      assert.deepEqual(await native(1.5),held);
      await reset.waitFor();await reset.click();
      await tx(el,async()=>assert.deepEqual(await native(.75),held));
      await reset.waitFor();await reset.click();
      if(view==='surface'||view==='scatter3d'){
        const axes=pane.locator('g.axes').first();
        const geometry=()=>axes.evaluate(a=>a.innerHTML);
        const home=await geometry();
        await hover(el);
        assert.deepEqual(await native(1,28),held);
        await reset.waitFor();assert.notEqual(await geometry(),home);
        await reset.click();
        await swipe(el);
        await reset.waitFor();assert.notEqual(await geometry(),home);
        await reset.click();
        await tx(el,p=>page.mouse.move(p.x+32,p.y+11,{steps:3}));
        await reset.waitFor();assert.notEqual(await geometry(),home);
        await reset.click();
      }
    }
    const controls=page.locator('#evolving');
    await controls.locator('[data-source][value=packet]').check();
    const details=controls.locator('[data-action=details]');
    if (await details.getAttribute('aria-expanded')==='false') await details.click();
    const chart=controls.locator('[data-preset-spectrum] svg[role=img]');
    const range=()=>chart.evaluate(el=>Number(el.dataset.max)-Number(el.dataset.min));
    const initial=await range();
    await hover(chart);
    assert.deepEqual(await native(2),held);
    assert.ok(Math.abs((await range())*2-initial)<1e-5);
    await chart.press('Home');
    await page.locator('potential-selector [role=tab][value=coulomb]').click();
    const orb=page.locator('#orbitals');
    await orb.locator('[data-action=visibility]').click();
    await orb.locator('.lab[data-ready=true]').waitFor();
    const cloud=orb.locator('.stage canvas'), reset=orb.locator('.stage button');
    await pinch(await hover(cloud),1.5);
    await reset.click();
    await hover(cloud);
    assert.deepEqual(await native(1.6),held);
    await reset.click();
    await hover(cloud);
    assert.deepEqual(await native(1,35),held);
    await reset.click();
    await swipe(cloud);
    await input.detach();
    await reset.click();
    await tx(cloud,p=>page.mouse.move(p.x+24,p.y-17,{steps:4}));
    await reset.click();
    assert.deepEqual(errors,[]);
    console.log('Verified hands-free trackpad pinches on the stationary, spectrum, orbital and four evolving plots, twists, horizontal swipes, Option-drag, normal 3D drag and page ownership after release.');
  }finally{await page.close()}
}
