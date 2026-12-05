import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { sampleCloud } from './potential-cloud.js';

export async function checkPotentialCloud(browser) {
  // A positive plateau, a negative plateau, an empty interval and a half-diameter plateau.
  const steps = { x: [-1,-.5,-.5,0,0,.5,.5,1], energy: [10,10,-10,-10,0,0,5,5],
    minimum: -10, maximum: 10, hardWalls: [] };
  const decode = (field, i) => {
    const compact = (256 * field.bytes[i*4] + field.bytes[i*4+1]) / 65535;
    const sign = field.bytes[i*4+2] ? -1 : 1;
    return sign * compact / (1 - compact);
  };
  const field = sampleCloud(steps, -1, 1, 8);
  [1,1,-1,-1,0,0,.5,.5].forEach((value,i) => assert.ok(Math.abs(decode(field,i)-value) < .0001));
  const ramp = sampleCloud({ ...steps, x: [-1,1], energy: [-40,40] }, -1, 1, 5);
  [-3.2,-1.6,0,1.6,3.2].forEach((value,i) => assert.ok(Math.abs(decode(ramp,i)-value) < .0003));
  const box = sampleCloud({ ...steps, x: [-1,-1,1,1], energy: [10,0,0,10], hardWalls: [-1,1] }, -1, 1, 128);
  assert.deepEqual([box.xmin, box.xmax], [-1,1]);
  assert.equal(box.radius,0);
  const radial = { ...steps, x:[.1,1], energy:[-20,-2], boundaries:[{x:0,sign:-1}] };
  assert.equal(sampleCloud(radial,-1,1,16).xmin,0);
  const exterior = sampleCloud({...radial,x:[],energy:[]},-3,-1,16);
  assert.equal(exterior.xmin,exterior.xmax);
  assert.equal(exterior.radius,0);

  const fixture = await build({ stdin: {
    contents: "export {createRenderer} from './quantum-gl.js'; export {SpatialCamera} from './spatial-camera.js';",
    resolveDir: fileURLToPath(new URL('.', import.meta.url))
  }, bundle: true, write: false, format: 'iife', globalName: 'cloudFixture' });
  const page = await browser.newPage({viewport: {width:400, height:400}, deviceScaleFactor:1});
  try {
    await page.context().setOffline(true);
    await page.setContent('<canvas style="display:block;width:360px;height:360px"></canvas>');
    await page.addScriptTag({content:fixture.outputFiles[0].text});
    const result = await page.evaluate(steps => {
      const canvas = document.querySelector('canvas'), size = 360;
      const { createRenderer, SpatialCamera } = window.cloudFixture;
      const renderer = createRenderer(canvas), camera = new SpatialCamera();
      camera.yaw = camera.pitch = 0; camera.cx = camera.cy = .5;
      const gl = canvas.getContext('webgl'), pixels = new Uint8Array(4*size*size);
      const scene = { kind:'scatter3d', positionLimit:1, x:[-1,0,1], y:[0,0,0], z:[0,0,0], potentialCurve:steps };
      function render(high = true, home = scene) {
        renderer.prepare(scene, high, home);
        const projection = camera.projection(size,size,true);
        renderer.draw({area:{canvasWidth:size,canvasHeight:size}}, {projection,waveMargins:[0,1,2].map(i=>camera.waveMargin(projection,i))});
        gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
        return (x,y,z) => {
          const [sx,sy] = projection.project(x,y,z);
          const i = 4*(Math.floor(sx) + (size-1-Math.floor(sy))*size);
          return Array.from(pixels.subarray(i,i+3));
        };
      }
      const side = render();
      const radii = [.10,.32,.55,.78,.96,1.04];
      const fade = radii.map(r=>side(-.75,0,r)), negativeFade = radii.map(r=>side(-.25,0,r));
      const lightPair=[side(-.75,0,.3),side(-.25,0,.3)], empty=side(.25,0,.12);
      const full=side(-.75,0,.50), half=side(.75,0,.25), beyondHalf=side(.75,0,.55);
      const wave=side(-.75,0,0), wellWave=side(-.25,0,0), bareWave=side(.25,0,0);
      const darkSide=render(false), darkPair=[darkSide(-.75,0,.3),darkSide(-.25,0,.3)];
      scene.potentialCurve = {...steps,x:[-1,1],energy:[10,10]};
      camera.yaw = Math.PI/2;
      const end = render();
      const circle = Array.from({length:8},(_,i) => end(0,.65*Math.cos(i*Math.PI/4),.65*Math.sin(i*Math.PI/4)));
      const outside = end(0,0,1.05);
      const amberEnd = end(0,0,.35);
      scene.potentialCurve = {...steps,x:[-1,1],energy:[-10,-10]};
      const tealEnd = render()(0,0,.35);
      scene.potentialCurve = {...steps,x:[-1,0,0,1],energy:[10,10,-10,-10]};
      const mixedEnd = render()(0,0,.35);
      scene.potentialCurve = {...steps,x:[-1,1],energy:[20,20]};
      const aboveScale = render()(0,0,1.3);
      camera.yaw = 0;
      scene.potentialCurve = {...steps, x:[-1,-1,1,1], energy:[10,0,0,10], hardWalls:[-1,1]};
      const box = render(), edges = [-1,1].map(x => [-.006,0,.006].map(dx => box(x+dx,0,.3)));
      const offWall = [-1.025,-.975,.975,1.025].map(x => box(x,0,.3));
      camera.yaw = Math.PI/2; camera.cy = .53;
      const twoWalls = render()(0,.45,.3);
      const zeroField = {...steps,x:[-1,1],energy:[0,0]};
      const faces = [];
      for (const sign of [-1,1]) for (const light of [true,false]) {
        scene.potentialCurve = {...zeroField,boundaries:[{x:0,sign}]};
        for (const yaw of [Math.PI/2,-Math.PI/2,.7]) {
          camera.yaw=yaw;
          const sample=render(light);
          faces.push({sign,light,inside:[sample(0,.15,.35),sample(0,-.8,.85),sample(0,.75,-.7)],
            outside:sample(0,0,1.2)});
        }
      }
      camera.zoom=2; camera.cx=.20;
      const panned=render()(0,.15,.35);
      camera.zoom=1; camera.cx=.5; camera.yaw=Math.PI/2;
      scene.z=[-1.08,0,1.08];
      scene.potentialCurve=zeroField;
      const front=render()(.5,.5,0);
      scene.potentialCurve={...zeroField,boundaries:[{x:0,sign:-1}]};
      const face=render(), frontWithPlane=face(.5,.5,0), forbidden=face(-.5,-.5,0);
      camera.yaw=-Math.PI/2;
      const backWithPlane=render()(.5,.5,0);
      scene.potentialCurve=zeroField;
      const back=render()(.5,.5,0);
      // Extend the straight wave beyond the active position interval on both sides.
      camera.yaw=camera.pitch=0;
      const home={...scene,x:[-1,1]};
      scene.x=[-1.3,-1.055,-1,0,1,1.055,1.3];
      scene.y=scene.z=scene.x.map(()=>0);
      const pad=camera.waveMargin(camera.projection(size,size,true)), freeEnds=[];
      for (const light of [true,false]) {
        const sample=render(light,home);
        for (const side of [-1,1]) {
          freeEnds.push([-.2,.25,.5,.75,1.15].map(t=>sample(side*(1+t*pad),0,0)));
        }
      }
      scene.potentialCurve={...zeroField,hardWalls:[-1.055,1.055]};
      const wall=render(true,home);
      const hardEnds=[-1,1].map(side=>[.98,1.028,1.09].map(x=>wall(side*x,0,0)));
      scene.potentialCurve=zeroField;
      camera.yaw=.6;
      const amplitudeEnds=[];
      for (const axis of [1,2]) {
        const margin=camera.waveMargin(camera.projection(size,size,true),axis);
        const row=[];
        for (const t of [-.2,.25,.5,.75,1.15]) {
          const a=1+t*margin, im=axis===1 ? a : 0, re=axis===2 ? a : 0;
          scene.y=scene.x.map(()=>re*1.08); scene.z=scene.x.map(()=>im*1.08);
          row.push(render(true,home)(0,im,re));
        }
        amplitudeEnds.push(row);
      }
      camera.yaw=1.3;
      scene.y=scene.z=scene.x.map(()=>0);
      const shoulder=1+.5*camera.waveMargin(camera.projection(size,size,true));
      const bareShoulder=render(true,home)(shoulder,0,0);
      scene.potentialCurve={...zeroField,hardWalls:[-1]};
      const wallBehindShoulder=render(true,home)(shoulder,0,0);
      camera.yaw=camera.pitch=0;
      scene.potentialCurve=zeroField;
      scene.x=[-1,0,1];
      scene.y=[.54,.54,.54];scene.z=[0,0,0];
      const wavePens=[];
      for (const theme of ['light','dark','custom']) {
        if (theme==='custom') {
          canvas.style.setProperty('--schroedinger-wave','#305478');
          canvas.style.setProperty('--schroedinger-incident','#106030');
          canvas.style.setProperty('--schroedinger-reflected','#b82844');
        }
        scene.components=null;
        const total=render(theme!=='dark')(0,0,.5);
        scene.components={incidentRe:scene.y,incidentIm:scene.z,reflectedRe:scene.y.map(v=>-v),reflectedIm:scene.z};
        const split=render(theme!=='dark');
        wavePens.push([total,split(0,0,.5),split(0,0,-.5)]);
      }
      const error = gl.getError();
      renderer.destroy();
      return { fade,negativeFade,lightPair,darkPair,empty,full,half,beyondHalf,wave,wellWave,bareWave,circle,outside,
        amberEnd,tealEnd,mixedEnd,aboveScale,edges,offWall,twoWalls,faces,panned,front,back,frontWithPlane,backWithPlane,forbidden,
        freeEnds,hardEnds,amplitudeEnds,bareShoulder,wallBehindShoulder,wavePens,error };
    }, steps);
    const white = [255,255,255], strength = rgb => 255 - Math.min(...rgb);
    const falloff = result.fade.map(strength);
    assert.ok(falloff[0] > 28 && falloff[0] < 78, 'a visible, predominantly transparent core: '+falloff);
    assert.ok(falloff[0] > falloff[1] && falloff[1] > falloff[2] && falloff[2] > falloff[3] && falloff[3] >= falloff[4]);
    assert.ok(falloff[4] <= 2 && falloff[5] === 0, 'smooth extinction at the specified radius');
    for (const [barrier,well] of [result.lightPair,result.darkPair]) {
      assert.ok(barrier[0] > barrier[1] && barrier[1] > barrier[2] && barrier[0] > barrier[2]+8);
      assert.ok(Math.min(well[1],well[2]) > well[0]+8, 'negative potential is teal on both backgrounds');
    }
    // Measure the opacity against white using the strongest absorption channel of each pigment.
    result.fade.forEach((warm,i) => {
      const amberOpacity = (1-warm[2]/255)/(1-.05);
      const tealOpacity = (1-result.negativeFade[i][0]/255)/(1-.02);
      assert.ok(Math.abs(amberOpacity-tealOpacity)<.015, 'equal magnitudes have the same radial falloff');
    });
    result.mixedEnd.forEach((channel,i) => {
      assert.ok(Math.abs(channel-(result.amberEnd[i]+result.tealEnd[i])/2)<4, 'both signs contribute along an end-on ray');
    });
    assert.deepEqual(result.empty,white);
    assert.deepEqual(result.beyondHalf,white);
    assert.ok(Math.abs(strength(result.full)-strength(result.half)) <= 3, 'half the energy gives half the diameter');
    assert.deepEqual(result.wave,result.bareWave, 'the wave stays legible inside the cloud');
    assert.deepEqual(result.wellWave,result.bareWave);
    assert.ok(result.wave[2] > result.wave[0]+50);
    const ring = result.circle.map(strength);
    assert.ok(Math.min(...ring)>15 && Math.max(...ring)-Math.min(...ring) <= 3, 'circular end-on section: '+ring);
    assert.deepEqual(result.outside,white);
    assert.ok(strength(result.aboveScale)>14, 'the reference diameter does not clip finite potentials');
    assert.ok(result.darkPair[0][0]<96);
    const lightInks = {1:[.60,.30,.05], '-1':[.02,.43,.45]};
    const darkInks = {1:[1,.74,.44], '-1':[.25,.85,.77]};
    const dark = [.065,.080,.105].map(v=>Math.round(255*v));
    const blend = (background,ink,alpha) => background.map((v,i)=>v*(1-alpha)+255*ink[i]*alpha);
    const nearColor = (actual,expected,message) => assert.ok(
      actual.every((v,i)=>Math.abs(v-expected[i])<=2), message+' ('+actual+' vs '+expected+')');
    for (const {sign,light,inside,outside} of result.faces) {
      const paper=light ? white : dark, ink=(light ? lightInks : darkInks)[sign];
      for (const rgb of inside) nearColor(rgb,blend(paper,ink,.5),'uniform half-opacity across each face');
      nearColor(outside,paper,'plane ends at the transverse axes');
    }
    nearColor(result.twoWalls,blend(white,lightInks[1],.75),'two box walls seen end-on');
    for (const edge of result.edges) assert.ok(edge.some(([r,g,b])=>r>g && g>b && 255-b>20),'edge-on wall');
    for (const rgb of result.offWall) assert.deepEqual(rgb,white,'edge-on planes have no slab thickness');
    assert.deepEqual(result.panned,white,'the boundary leaves the position interval when panned');
    assert.ok(result.front[2]>result.front[0]+70 && result.back[2]>result.back[0]+70);
    nearColor(result.frontWithPlane,result.front,'wave in front of the plane');
    nearColor(result.backWithPlane,blend(result.back,lightInks[-1],.5),'wave visible through the plane');
    nearColor(result.forbidden,blend(white,lightInks[-1],.5),'wave stops at the singular origin');
    for (const row of [...result.freeEnds,...result.amplitudeEnds]) {
      const paper=row.at(-1), contrast=rgb=>Math.hypot(...rgb.map((v,i)=>v-paper[i]));
      assert.ok(contrast(row[0])>100);
      row.slice(1,4).forEach((rgb,i)=>assert.ok(Math.abs(contrast(rgb)/contrast(row[0])-(.75-.25*i))<.12,
        '3D wave opacity in the open margin: '+JSON.stringify(row)));
    }
    for (const [inside,nearWall,beyond] of result.hardEnds) {
      nearColor(nearWall,inside,'a wall inside the margin receives the full stroke');
      nearColor(beyond,white,'there is no wave behind the wall');
    }
    const transmission=(result.bareShoulder[0]-26)/(255-26);
    assert.ok(transmission>.20 && transmission<.80);
    nearColor(result.wallBehindShoulder,result.bareShoulder.map((v,i)=>v+transmission*(lightInks[1][i]-1)*255*.5),
      'the far wall remains visible through the translucent wave');
    const expectedPens=[
      [[25,36,199],[25,36,199],[169,29,111]],
      [[107,161,255],[107,161,255],[255,143,194]],
      [[48,84,120],[16,96,48],[184,40,68]]
    ];
    result.wavePens.forEach((row,i)=>row.forEach((rgb,j)=>
      nearColor(rgb,expectedPens[i][j],'Wave pen at its projected real amplitude')));
    assert.equal(result.error,0);
    console.log('Verified signed potential clouds and half-transparent boundary planes, including color, depth order, edge-on walls and navigation.');
  } finally { await page.close(); }
}
