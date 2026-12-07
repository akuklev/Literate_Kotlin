import assert from 'node:assert/strict';

export async function checkResize(browser,url) {
  const page=await browser.newPage({locale:'en',viewport:{width:1150,height:850}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const near=(a,b,tolerance=2)=>assert.ok(Math.abs(a-b)<=tolerance,a+' vs '+b);
  async function drag(edge,dx,dy) {
    await edge.scrollIntoViewIfNeeded();
    const r=await edge.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
    await page.mouse.move(x,y);await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:5});await page.mouse.up();
    await settle();
  }
  async function checkSnap(edge, read, automatic, horizontal=false) {
    await edge.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
    const r=await edge.boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;
    const start=await read(),away=start>automatic ? -1 : 1;
    await page.mouse.move(x,y);await page.mouse.down();
    async function movePast(distance) {
      const offset=automatic-start+away*distance;
      await page.mouse.move(x+(horizontal ? offset : 0),y+(horizontal ? 0 : offset));
      await settle();
    }
    await movePast(5);near(await read(),automatic);
    await movePast(11);near(await read(),automatic);
    await movePast(24);near(await read(),automatic+away*24);
    await movePast(10);near(await read(),automatic+away*10);
    await movePast(4);await page.mouse.up();await settle();near(await read(),automatic);
  }
  try {
    if(url.startsWith('file:')) await page.context().setOffline(true);
    await page.goto(url);
    const main=page.locator('#primary'),viewer=page.locator('#packets'),panel=page.locator('#evolving');
    await main.locator('svg[role=application]').waitFor();
    await main.evaluate(p=>p.playback.pause());
    const right=main.locator('[data-resize=right]'),bottom=main.locator('[data-resize=bottom]');
    const box=main.locator('.plot'),drawing=main.locator('svg[role=application]');
    const base=await box.boundingBox(),layout=await page.locator('.experiment').boundingBox();
    const selected=await main.evaluate(p=>[p.energy,p.viewport]);
    await drag(right,-108,0);near((await box.boundingBox()).width,base.width-108);
    near((await page.locator('.view-controls').boundingBox()).x,(await box.boundingBox()).x+base.width-109);
    await checkSnap(right,async()=>(await box.boundingBox()).width,base.width,true);
    assert.equal(await page.locator('.experiment').evaluate(el=>el.style.getPropertyValue('--stationary-column')),'');
    await right.press('End');near((await box.boundingBox()).width,layout.width-272);
    await right.press('Home');near((await box.boundingBox()).width,320);
    await right.press('Enter');near((await box.boundingBox()).width,base.width);
    await page.setViewportSize({width:1320,height:850});await settle();
    const widerDefault=(await box.boundingBox()).width;
    await page.setViewportSize({width:1150,height:850});await settle();
    await drag(right,-80,0);
    await page.setViewportSize({width:1320,height:850});await settle();
    await checkSnap(right,async()=>(await box.boundingBox()).width,widerDefault,true);
    await page.setViewportSize({width:1150,height:850});await settle();
    const original=await drawing.boundingBox();
    await drag(bottom,0,85);near((await drawing.boundingBox()).height,original.height+85);
    await page.waitForFunction(()=>{const s=document.querySelector('#primary').shadowRoot.querySelector('svg');
      return Math.abs(s.viewBox.baseVal.height-s.getBoundingClientRect().height)<1;});
    assert.deepEqual(await main.evaluate(p=>[p.energy,p.viewport]),selected);
    await checkSnap(bottom,async()=>(await drawing.boundingBox()).height,original.height);
    assert.equal(await drawing.evaluate(el=>el.style.height),'');
    await bottom.press('Home');near((await drawing.boundingBox()).height,150);
    await bottom.press('Enter');near((await drawing.boundingBox()).height,original.height);

    await panel.locator('[data-source][value=packet]').check();
    assert.equal(await panel.locator('[data-resize]').count(),0);
    await panel.locator('[data-action=details]').click();
    const handle=panel.locator('[data-resize=bottom]'),chart=panel.locator('[data-preset-spectrum]');
    const body=panel.locator('[data-state-box]'),editor=panel.locator('.editor'),sliders=panel.locator('.preset-parameters input');
    const description=panel.locator('[data-note=packet]');
    const visibleIn=async(child,container)=>{
      const item=await child.boundingBox(),area=await container.boundingBox();
      assert.ok(item.y>=area.y-1 && item.y+item.height<=area.y+area.height+1,JSON.stringify({item,area}));
    };
    for (const width of [1150,390]) {
      await page.setViewportSize({width,height:850});await settle();
      await handle.press('Enter');await settle();assert.equal(await sliders.count(),4);
      await visibleIn(description,editor);
      const initial=await body.boundingBox(),initialChart=await chart.boundingBox();
      await drag(handle,0,72);near((await body.boundingBox()).height,initial.height+72);
      near((await chart.boundingBox()).height,initialChart.height+72);
      await checkSnap(handle,async()=>(await body.boundingBox()).height,initial.height);
      assert.ok(!await body.evaluate(el=>el.classList.contains('sized')));
      await handle.press('Home');await settle();
      const short=await body.boundingBox();assert.ok(short.height<initial.height);
      await visibleIn(sliders.first(),editor);await visibleIn(sliders.last(),editor);await visibleIn(chart,body);
      await handle.press('Enter');await settle();near((await body.boundingBox()).height,initial.height);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.setViewportSize({width:1150,height:850});
    await panel.locator('[data-source][value=custom]').check();assert.equal(await handle.count(),0);
    await panel.locator('[data-add=bound]').click();await handle.waitFor();
    await panel.locator('.remove').click();await handle.waitFor({state:'detached'});
    await panel.locator('[data-source][value=selected]').check();assert.equal(await handle.count(),0);
    const plots=viewer.locator('.plots'),viewerEdge=viewer.locator('[data-resize=bottom]');
    const height=async locator=>(await locator.boundingBox()).height;
    const initialPlots=await height(plots),pane=plots.locator('[data-view=phaseDensity]'),initialPane=await height(pane);
    await drag(viewerEdge,0,76);near(await height(plots),initialPlots+76);near(await height(pane),initialPane+38);
    await page.waitForFunction(()=>[...document.querySelector('#packets').shadowRoot.querySelectorAll('canvas')].every(c=>
      Math.abs(c.height-c.getBoundingClientRect().height*devicePixelRatio)<=2));
    await viewer.locator('[data-view=phaseDensity] [data-action=maximize]').click();
    near(await height(plots),initialPlots+76);
    const fill=viewer.locator('[data-action=expand]');
    await fill.click();assert.equal(await viewerEdge.count(),0);await fill.click();
    near(await height(plots),initialPlots+76);
    await checkSnap(viewerEdge,()=>height(plots),initialPlots);
    assert.equal(await plots.evaluate(el=>el.style.getPropertyValue('--view-height')),'');
    await viewerEdge.press('ArrowDown');await viewerEdge.press('Enter');near(await height(plots),initialPlots);
    assert.deepEqual(errors,[]);
    console.log('Verified mouse and keyboard border resizing, plot redraws, minimum slider space, automatic heights, mobile layout and enlarged views.');
  } finally {await page.close();}
}
