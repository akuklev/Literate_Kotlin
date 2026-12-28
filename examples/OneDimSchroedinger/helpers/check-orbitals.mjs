import { checkPageGestures, scrollPlot } from './check-fixtures.mjs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { SharedPotential, OrbitalPort } from './build/js/solver.mjs';

function close(value, expected, tolerance=1e-8) {
  assert.ok(Math.abs(value-expected)<=tolerance, `${value} differs from ${expected} by more than ${tolerance}`);
}

function radialNorm(field, time) {
  const values=field.samples(time);
  let probability=0, previous=0, last=0;
  for (let i=0;i<field.width;i++) {
    const u=i/(field.width-1), r=field.radius*(field.quadratic ? u*u : u);
    const density=r**(field.dimensions-1)*(values[4*i]**2+values[4*i+1]**2);
    probability+=(previous+density)*(r-last)/2;
    previous=density;
    last=r;
  }
  return probability;
}

function spinNorm(field, offset) {
  const count=field.polar.length/4-1;
  let sum=0;
  for (let i=0;i<count;i++) sum+=field.polar[i*4+offset]**2*Math.sin(i*Math.PI/count);
  return sum*2*Math.PI**2/count;
}

// Integrate on a finer angular grid using raw densities to check the
// logarithmic threshold, including a real planar d wave and each spin.
function enclosedProbability(field, time, spin, basis, probability) {
  const values=field.samples(time), space=field.dimensions===3;
  const level=field.surfaceDensity(values,spin,basis,probability)/field.focus**field.dimensions;
  const at=i=>field.radius*(i/(field.width-1))**(field.quadratic ? 2 : 1);
  let total=0, enclosed=0;
  for (let j=0;j<1024;j++) {
    const theta=j*Math.PI/1024;
    const angular=space ? (spin===2 ? 0 : field.polar[4*j]**2)+(spin===1 ? 0 : field.polar[4*j+1]**2)
      : Math.cos(field.ell*theta)**2/Math.PI;
    const weight=space ? Math.sin(theta) : 1;
    for (let i=1;i<field.width;i++) {
      const r=at(i), dr=r-at(i-1);
      const density=angular*(values[4*i]**2+values[4*i+1]**2);
      const mass=density*r**(field.dimensions-1)*dr*weight;
      total+=mass;
      if (density>=level) enclosed+=mass;
    }
  }
  return enclosed/total;
}

function prepare(field) {
  for (let i=0;i<field.bands;i++) field.prepareBand();
  assert.equal(field.bands,field.prepared);
  return field;
}

function packetMoment(field, time) {
  const a=field.samples(time), dr=field.radius/(field.width-1), dt=Math.PI/(field.height-1);
  const stride=field.width*field.height*4;
  let norm=0, x=0, y=0, free=0, freeY=0, scattered=0;
  for (let j=0;j<field.height;j++) {
    const theta=j*dt;
    const angular=field.dimensions===3 ? 2*Math.PI*Math.sin(theta) : 2;
    for (let i=1;i<field.width;i++) {
      const k=(j*field.width+i)*4, r=i*dr;
      let measure=angular*dt*r**(field.dimensions-1)*dr;
      if (j===0 || j===field.height-1) measure*=.5;
      if (i===field.width-1) measure*=.5;
      // Integrate over azimuth analytically. Only adjacent cosines
      // contribute to the first transverse moment of a spatial packet.
      for (let m=0;m<field.modes;m++) {
        const q=k+m*stride, w=measure*(m && field.dimensions===3 ? .5 : 1);
        const weight=(a[q]**2+a[q+1]**2)*w;
        norm+=weight;
        x+=weight*r*Math.cos(theta);
        free+=(a[q+2]**2+a[q+3]**2)*w;
        scattered+=((a[q]-a[q+2])**2+(a[q+1]-a[q+3])**2)*w;
        if (m) {
          const dy=w*r*Math.sin(theta)*(m===1 ? 2 : 1);
          y+=dy*(a[q]*a[q-stride]+a[q+1]*a[q-stride+1]);
          freeY+=dy*(a[q+2]*a[q-stride+2]+a[q+3]*a[q-stride+3]);
        }
      }
    }
  }
  return {norm,x:x/norm,y:y/norm,free,freeY:freeY/free,scattered};
}

// Independently sum every polar sample in a centred packet. Its azimuth
// is immaterial. The split fields have distinct density thresholds.
function checkPacketSurface(field,probability) {
  const values=field.samples(1.5);
  const [whole,,mass]=field.packetLevels(false,probability);
  const [incident,other,incidentMass,otherMass]=field.packetLevels(true,probability);
  const levels=[whole,incident,other];
  const enclosed=[0,0,0],total=[0,0,0];
  const space=field.dimensions===3;
  for(let j=0;j<field.height;j++) {
    const weight=space ? Math.sin(j*Math.PI/(field.height-1)) : (j===0||j===field.height-1 ? .5 : 1);
    for(let i=1;i<field.width;i++) {
      const k=(j*field.width+i)*4;
      const a=values[k],b=values[k+1],c=values[k+2],d=values[k+3];
      const densities=[a*a+b*b,c*c+d*d,(a-c)**2+(b-d)**2];
      const measure=weight*i**(field.dimensions-1)*(i===field.width-1 ? .5 : 1);
      densities.forEach((rho,n)=>{
        total[n]+=rho*measure;
        if (rho>=levels[n]) enclosed[n]+=rho*measure;
      });
    }
  }
  for(const [i,w] of [mass,incidentMass,otherMass].entries()) {
    close(enclosed[i]/total[i],probability,.005);
    const dv=2*Math.PI*(space ? Math.PI : 1)/(field.height-1)*(field.radius/(field.width-1))**field.dimensions;
    close(w,total[i]*dv,.003);
  }
}

function checkBeam(port) {
  const energy=port.threshold+4;
  const centre=prepare(port.scatter('incoming',energy,2.7));
  const reference=centre.samples(0);
  assert.throws(() => centre.packetLevels(false));
  assert.throws(() => port.scatter('plane',energy,2.7,1));
  assert.throws(() => port.scatter('incoming',energy,2.7,5*centre.spread));
  for (const b of [1,-1,4,-4]) {
    const field=port.scatter('incoming',energy,2.7,b*centre.spread);
    assert.equal(field.prepared,1,'shifting the beam should reuse the radial solution');
    const a=field.samples(0);
    const stride=field.width*field.height*4;
    const j=(field.height-1)/2;
    let peak=-1, position;
    for (let i=1-field.width;i<field.width;i++) {
      let re=0, im=0;
      for (let m=0;m<field.modes;m++) {
        const k=m*stride+4*(j*field.width+Math.abs(i)), parity=i<0 && m%2 ? -1 : 1;
        re+=parity*a[k+2];
        im+=parity*a[k+3];
      }
      if (re*re+im*im>peak) { peak=re*re+im*im; position=i; }
    }
    close(peak,1,.001);
    const dr=field.radius/(field.width-1);
    close(position*dr,field.impact,dr);
    if (field.dimensions===3) {
      // On y=b/2 the distance to either beam axis is the same. Check
      // the full azimuthal sum away from the scattering plane.
      for (let i=Math.ceil(Math.abs(field.impact)/(2*dr));i<field.width;i+=7) {
        const phi=Math.acos(field.impact/(2*i*dr));
        const q=4*(j*field.width+i);
        for (const k of [q+2,q+3]) {
          let sum=0;
          for (let m=0;m<field.modes;m++) sum+=a[m*stride+k]*Math.cos(m*phi);
          close(sum,reference[k],.0001);
        }
      }
    }
  }
}

function checkFreehand(d) {
  const p=new SharedPotential(), levels=p.levels;
  let resets=0;
  const stop=p.subscribe(()=>resets++);
  const automatic=new OrbitalPort(p,d);
  assert.ok(automatic.enabled && automatic.angularCounts().length);
  assert.equal(resets,0);
  stop();
  assert.deepEqual(p.levels,levels);
  for (const mode of ['smooth','linear','steps']) {
    p.interpolate(mode);
    const port=new OrbitalPort(p,d);
    assert.ok(port.enabled && port.angularCounts().length);
    close(port.threshold,p.right);
    const ground=port.orbital(0,0,1,1,false,0);
    assert.ok(ground.energy>0 && ground.energy<p.right);
    close(radialNorm(ground,0),1,.0008);
    const beam=prepare(port.scatter('incoming',p.right+4,2.7,.4));
    assert.ok(beam.samples(.5).every(Number.isFinite));
  }

  // The two plateaux make a finite well of radius width/2, shifted up by
  // 0.2 eV. Its internal jump falls between logarithmic mesh points.
  p.setNumber('right',20);
  const reference=new SharedPotential();
  reference.select('wall');
  reference.setNumber('height',19.8);
  reference.setNumber('mass',p.mass);
  for (const width of [p.width/2,p.width]) {
    reference.setNumber('width',width);
    const port=new OrbitalPort(p,d), well=new OrbitalPort(reference,d);
    assert.deepEqual(port.angularCounts(),well.angularCounts());
    for (const ell of [0,1]) {
      const actual=port.levels(ell), expected=well.levels(ell);
      actual.forEach((value,i)=>close(value,.2+expected[i],2e-6));
    }
    if (width===p.width) {
      const beam=s=>prepare(s.scatter('incoming',s.threshold+4,2.7)).samples(0);
      const sample=beam(port), target=beam(well);
      assert.ok(sample.every((v,i)=>Math.abs(v-target[i])<2e-5));
    } else {
      p.interpolate('linear');
      p.remove(2);
      p.interpolate('steps');
    }
  }
  p.setNumber('right',.2);
  const flat=new OrbitalPort(p,d);
  assert.equal(flat.angularCounts().length,0);
  const wave=prepare(flat.scatter('plane',flat.threshold+4,2.7)).samples(0);
  // A step at x=0 on the one-dimensional left lead cannot scatter a radial wave.
  for (let i=0;i<wave.length;i+=4) {
    close(wave[i],wave[i+2],.0001);
    close(wave[i+1],wave[i+3],.0001);
  }
}

export function checkOrbitalMath() {
  for (const d of [2,3]) {
    checkFreehand(d);
    const potential=new SharedPotential();
    assert.equal(potential.radial,true);
    const port=kind => { potential.select(kind); return new OrbitalPort(potential,d); };
    const atom=port('coulomb'), rydberg=13.6056931;
    // For hydrogen 1s, rho(r)/rho(0) = exp(-u). Its tail is exactly
    // exp(-u) times the first d terms of the exponential series.
    const ground=atom.orbital(0,0,1,1,false,0), a=ground.samples(0);
    const centre=ground.focus**d*a[0]**2/(d===3 ? 4*Math.PI : 2*Math.PI);
    for (const p of [.5,.9]) {
      const level=ground.surfaceDensity(a,1,0,p), u=-Math.log(level/centre);
      close(Math.exp(-u)*(1+u+(d===3 ? u*u/2 : 0)),1-p,.002);
    }
    close(ground.surfaceDensity(a,1,0),ground.surfaceDensity(a,1,0,.9));
    close(atom.levels(0)[0],-(d===3 ? 1 : 4)*rydberg,1e-6);
    close(atom.levels(2)[1],-rydberg/(3+(d-1)/2)**2,1e-7);
    for (const [j,m] of [[5,1],[3,-1],[5,5],[5,-5]]) {
      const f=atom.orbital(2,0,j,m,false,0);
      close(radialNorm(f,.75),1,.0006);
      if (d===3) {
        close(f.upProbability,(5+(j===5 ? m : -m))/10);
        close(spinNorm(f,0),f.upProbability,6e-6);
        close(spinNorm(f,1),1-f.upProbability,6e-6);
        assert.equal(f.upper,(m-1)/2);
        assert.equal(f.lower,(m+1)/2);
      } else assert.equal(f.polar.length,0);
      const chart=f.radialPicture(f.samples(0));
      assert.deepEqual(chart.layers.flatMap(layer => layer.lines.map(line=>line.role)),['eigen','potential','energy']);
    }
    if (d===3) {
      assert.throws(() => atom.orbital(2,0,1,1,false,0));
      assert.throws(() => atom.orbital(2,0,3,-5,false,0));
    }
    const coherent=atom.orbital(2,0,5,1,true,1);
    assert.equal(coherent.potentialRadius,0);
    assert.equal(coherent.potentialCloud.length,0);
    assert.ok(coherent.energy>atom.levels(2)[0] && coherent.energy<atom.levels(2)[1]);
    assert.ok(coherent.focus<coherent.radius);
    close(radialNorm(coherent,0),1,.001);
    close(radialNorm(coherent,6.3),1,.001);
    assert.notDeepEqual(coherent.samples(0),coherent.samples(2));
    for (const p of [.5,.9]) {
      if (d===3) {
        for (const spin of [0,1,2]) close(enclosedProbability(coherent,2,spin,0,p),p,.003);
      } else close(enclosedProbability(coherent,2,0,2,p),p,.003);
    }

    // On the forward axis, exp(-πη/2) Γ(b+iη)/Γ(b) multiplies the free
    // plane wave. These constants were evaluated independently with SciPy.
    const [re,im]=d===3 ? [3.403131642648767,-.08275538885547383] : [1.0885575038338002,.9027868011799333];
    const incoming=prepare(atom.scatter('plane',4,2.7));
    const data=incoming.samples(0);
    const attraction=incoming.potentialCloud;
    assert.equal(attraction[0],0);
    close(attraction[1],1,1e-6);
    assert.equal(attraction,incoming.potentialCloud,'reuse the potential between frames');
    assert.equal(attraction.at(-1),0);
    for (const i of [0,64,173,480,640]) {
      const z=Math.sqrt(4/atom.kinetic)*incoming.radius*i/(incoming.width-1);
      const c=Math.cos(z), s=Math.sin(z);
      close(data[4*i+2],c,1e-6);
      close(data[4*i+3],s,1e-6);
      close(data[4*i],re*c-im*s,2e-5);
      close(data[4*i+1],re*s+im*c,2e-5);
    }
    const extended=prepare(atom.scatter('plane',4,2.7,0,2.5));
    close(extended.radius,2.5*incoming.radius);
    close(extended.focus,incoming.focus);
    const rim=extended.samples(0), last=4*(extended.width-1);
    const phase=Math.sqrt(4/atom.kinetic)*extended.radius;
    close(rim[last+2],Math.cos(phase),2e-6);
    close(rim[last+3],Math.sin(phase),2e-6);
    close(rim[last],re*Math.cos(phase)-im*Math.sin(phase),5e-5);
    close(rim[last+1],re*Math.sin(phase)+im*Math.cos(phase),5e-5);
    const box=port('box');
    const firstZero=d===3 ? Math.PI : 2.404825557695773;
    close(box.levels(0)[0],box.kinetic*(firstZero/potential.width)**2);
    assert.throws(() => box.scatter('packet',4,2.7));
    const trap=port('oscillator');
    const omega=2*trap.kinetic/trap.length**2;
    close(trap.levels(2)[1],omega*(4+d/2));
    const oscillator=trap.oscillator(2,-1);
    // Integrate the Gaussian independently in oscillator lengths.
    for (const p of [.5,.9]) {
      const radius=Math.sqrt(-Math.log(oscillator.surfaceDensity(oscillator.samples(0),0,0,p)));
      const count=16384, step=radius/count;
      let sum=0;
      for(let i=0;i<count;i++) {
        const r=(i+.5)*step;
        sum+=r**(d-1)*Math.exp(-r*r);
      }
      close(sum*step*(d===3 ? 4/Math.sqrt(Math.PI) : 2),p,1e-8);
    }
    const p=oscillator.motion(Math.PI/(2*omega));
    close(p[0],0); close(p[1],-1); close(p[2],-2/trap.length**2);
    for (const kind of ['mie','yukawa','morse','wall','well']) {
      const well=port(kind);
      const counts=well.angularCounts();
      assert.ok(counts.length,kind+' in '+d+'D');
      for (let l=0;l<counts.length;l++) {
        const levels=well.levels(l);
        assert.equal(levels.length,counts[l]);
        assert.ok(levels.every((e,i) => e<well.threshold && (!i || e>levels[i-1])));
        close(radialNorm(well.orbital(l,0,2*l+1,1,false,0),0),1,.0008);
      }
    }
    // Match the original beam experiment's radius of 2 Å with a centred well.
    potential.select('well');
    potential.setNumber('width',4);
    const well=port('well');
    checkBeam(well);
    if (d===3) {
      // Spherical s wave, continuous logarithmic derivative at the edge.
      const e=well.levels(0)[0], k=Math.sqrt((e-potential.bottom)/well.kinetic);
      close(e,potential.levels[1],1e-7);
      close(k/Math.tan(k*potential.radius),-Math.sqrt((well.threshold-e)/well.kinetic),1e-7);
    }
    for (const family of ['packet','travelling']) {
      const field=prepare(well.scatter(family,well.threshold+4,2.7));
      if (family==='travelling') close(field.energy,well.threshold+4);
      const before=packetMoment(field,0), impact=packetMoment(field,1.5), after=packetMoment(field,2.5);
      for (const point of [before,impact,after]) {
        close(point.norm,1,.005);
        close(point.free,1,.005);
      }
      assert.ok(before.x<-8 && Math.abs(impact.x)<1 && after.x>2);
      assert.ok(impact.scattered>before.scattered+.1);
      for (const p of [.5,.9]) checkPacketSurface(field,p);
      close(packetMoment(field,0).norm,before.norm);
      assert.ok(packetMoment(field,120).norm<.001);
      for (const b of [4,-4]) {
        const shifted=well.scatter(family,well.threshold+4,2.7,b);
        assert.equal(shifted.prepared,field.bands);
        close(shifted.energy,field.energy);
        const initial=packetMoment(shifted,0), outgoing=packetMoment(shifted,2.5);
        close(initial.norm,1,.002);
        close(initial.y,b,.005);
        close(outgoing.norm,1,.003);
        if (b>0) {
          close(shifted.packetLevels(false)[2],outgoing.norm,.003);
          const [,,a,both]=shifted.packetLevels(true);
          close(a,outgoing.free,.003);close(both,outgoing.scattered,.003);
        }
        close(outgoing.freeY,b,.005);
        assert.ok(Math.abs(outgoing.y)<Math.abs(b)-.2,'the well should deflect the packet');
        assert.ok(outgoing.scattered>0 && outgoing.scattered<after.scattered*.65);
      }
    }
    for (const kind of ['well','woods-saxon']) {
      const signed=new SharedPotential();
      signed.select(kind);
      for (const bottom of [-10,0,10]) {
        signed.setNumber('bottom',bottom);
        const beam=new OrbitalPort(signed,d).scatter('incoming',4,2.7);
        const depths=beam.potentialCloud;
        assert.ok(beam.potentialRadius>signed.radius && beam.potentialRadius<=beam.radius);
        assert.ok(depths.every(v=>Number.isFinite(v) && v>=0 && v<=1));
        close(depths[0],bottom>0 ? 1 : 0,1e-6);
        close(depths[1],bottom<0 ? 1 : 0,1e-6);
        if (!bottom) assert.ok(depths.every(v=>v===0));
        if (kind==='well' && bottom!==0) {
          const channel=bottom<0 ? 1 : 0;
          const i=Math.round((depths.length/2-1)*signed.radius/(2*beam.potentialRadius));
          close(depths[2*i+channel],d===2 ? 1 : Math.sqrt(.75),.002);
        }
      }
    }
    potential.setNumber('width',.1);
    potential.setNumber('height',.2);
    assert.equal(new OrbitalPort(potential,d).angularCounts().length,0);
  }
  console.log('Verified signed potential clouds, radial Freehand, planar and spatial spectra, spinors, radial norms, Coulomb phases, impact parameters, scattering and packet deflection.');
}

export async function checkOrbitalUI(browser) {
  const snapshot=process.argv.includes('--snapshot');
  const page=await browser.newPage({locale:'en',viewport:{width:1060,height:840},deviceScaleFactor:snapshot ? 2 : 1});
  const errors=[], remote=[];
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => { if (/^https?:/.test(req.url())) remote.push(req.url()); });
  try {
    await page.context().setOffline(true);
    await page.goto(new URL('../OneDimSchroedinger.html',import.meta.url).href);
    const primary=page.locator('#primary'), orb=page.locator('#orbitals'), packets=page.locator('#packets');
    const toggle=orb.locator('[data-action=visibility]'), evolving=page.locator('#evolving [data-action=visibility]');
    const titles={en:'Associated spherical system',de:'Zugehöriges sphärisches System',ru:'Соответствующая сферическая система'};
    async function checkSidebarOrder() {
      const editor=await page.locator('#evolving .evolving').boundingBox();
      const folded=await orb.locator('section').boundingBox();
      assert.equal(await orb.locator('h2').textContent(),titles.en);
      if (await packets.getAttribute('collapsed')!==null) {
        assert.ok(folded.y>editor.y+editor.height,'the spherical panel goes last when both are folded');
      } else {
        const plots=await packets.locator('figure').boundingBox();
        assert.ok(editor.y>folded.y+folded.height,'the open editor goes below the spherical panel');
        close(editor.y+editor.height,plots.y+1,.25);
      }
      close(folded.x,editor.x,1);
      close(folded.width,editor.width,1);
    }
    const control=name => orb.locator('[name='+name+']');
    const preset=kind => primary.evaluate((p,k) => p.potential.select(k),kind);
    const seek=t => primary.evaluate((p,t) => p.playback.seek(t),t);
    const ready=family => orb.locator('.lab[data-ready=true][data-family='+family+']').waitFor();
    const choose=async name => { await control('family').selectOption(name); await ready(name); };
    const screen=async (style) => {
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      return (await orb.locator('canvas').screenshot({style})).toString('base64');
    };
    // Browser compositors can dither the gradient by one code point.
    // Compare painted pixels, including the transparent WebGL canvas.
    const change=(a,b,barrierRadius=0) => page.evaluate(async ({images,barrierRadius}) => {
      const pixels=await Promise.all(images.map(async source => {
        const bytes=Uint8Array.from(atob(source),ch => ch.charCodeAt(0));
        const img=await createImageBitmap(new Blob([bytes],{type:'image/png'}));
        const ctx=new OffscreenCanvas(img.width,img.height).getContext('2d');
        ctx.drawImage(img,0,0);
        return ctx.getImageData(0,0,img.width,img.height);
      }));
      const [{data:first,width,height},{data:second}]=pixels;
      if (pixels[1].width!==width || pixels[1].height!==height) throw Error('Orbital frame dimensions changed');
      if (barrierRadius) {
        // The extra amber tint must be confined to the projected sphere.
        let amber=0, blue=0, outside=0;
        for (let i=0;i<first.length;i+=4) {
          if (second[i+2]>Math.max(second[i],second[i+1])+18) blue++;
          const warm=(first[i]-first[i+2])-(second[i]-second[i+2]);
          if (warm<12) continue;
          const x=(i/4)%width+.5-width/2, y=Math.floor(i/4/width)+.5-height/2;
          if (Math.hypot(x,y)>barrierRadius+2) outside++;
          else amber++;
        }
        return {amber,blue,outside};
      }
      let n=0;
      for (let i=0;i<first.length;i++) if (Math.abs(first[i]-second[i])>3) n++;
      return n;
    },{images:[a,b],barrierRadius});
    await primary.locator('svg[role=application]').waitFor();
    await primary.evaluate(p => { p.playback.pause(); p.playback.seek(0); });
    assert.equal(await orb.isVisible(),true);
    assert.ok(await orb.evaluate(e => e.potential===document.querySelector('#primary').potential &&
      e.playback===document.querySelector('#primary').playback));
    assert.equal(await page.locator('potential-selector [name=radial]').count(),0);
    await checkSidebarOrder();
    assert.equal(await toggle.getAttribute('aria-expanded'),'false');
    await toggle.click();
    await ready('bound');
    assert.equal(await control('potential').count(),0);
    const smooth=await control('level').innerText();
    await page.locator('potential-selector [name=interpolation]').selectOption('steps');
    assert.notEqual(await control('level').innerText(),smooth);
    await primary.evaluate(p=>p.potential.setNumber('right',.2));
    await ready('incoming');
    assert.equal(await control('level').count(),0);
    await toggle.click();
    assert.ok(await orb.isVisible());
    await packets.locator('figure').waitFor({state:'visible'});
    await primary.evaluate(p=>{p.potential.setNumber('right',6); p.potential.interpolate('smooth');});
    for (const kind of ['well','woods-saxon','wall','box','oscillator','anharmonic','parabolic','higgs','yukawa','morse','mie','coulomb']) {
      await preset(kind);
      assert.ok(await orb.isVisible());
      assert.equal(await toggle.getAttribute('aria-expanded'),'false');
      assert.equal(await orb.locator('canvas').count(),0);
    }
    await checkSidebarOrder();
    await evolving.click();
    await checkSidebarOrder();
    await evolving.click();
    await toggle.click();
    await ready('bound');
    await packets.locator('figure').waitFor({state:'hidden'});
    assert.equal(await packets.getAttribute('collapsed'),'');
    assert.equal(await orb.locator('footer a').getAttribute('href'),'https://lambdawaves.magic-commons.com/');
    const links=await orb.locator('.controls a').evaluateAll(nodes=>nodes.map(a=>[a.href,a.target,a.rel]));
    assert.equal(links.length,7);
    for (const [url,target,rel] of links) {
      assert.ok(url.startsWith('https://'));
      assert.equal(target,'_blank');
      assert.ok(rel.includes('noopener'));
    }
    for (const name of ['ell','j','mj','level','spin']) {
      assert.ok(await control(name).evaluate(e=>e.parentElement.querySelector('a')?.href));
    }
    // The radial diagram uses the first sample drawn after the canvas becomes visible.
    await orb.locator('polyline.probability').waitFor();
    assert.equal(await orb.locator('polyline.probability').count(),1);
    assert.ok((await orb.locator('.controls').textContent()).includes('first twelve'));
    assert.equal(await control('j').inputValue(),'5');
    assert.equal(await control('mj').locator('option').count(),6);
    const saveStage=async name => {
      await seek(0);
      await screen();
      const box=await orb.locator('.stage').boundingBox();
      const clip={x:Math.ceil(box.x),y:Math.ceil(box.y),width:Math.floor(box.width)-1,height:Math.floor(box.height)-1};
      await page.screenshot({clip,path:fileURLToPath(new URL(name+'.png',import.meta.url))});
    };
    if (snapshot) {
      await page.locator('#theme').selectOption('projector');
      await saveStage('orbitals');
    }
    const verifyAxes=async (dimensions,scattering=false) => {
      const stage=orb.locator('.stage');
      await stage.locator('.coordinates g.axes').first().waitFor({state:'attached'});
      for (const pane of await stage.locator('.pane').all()) {
        assert.equal(await pane.locator('.axes .head').count(),dimensions);
        assert.equal(await pane.locator('[data-label=title] math').count(),dimensions);
        assert.ok(await pane.locator('[data-label=tick]').count()>dimensions);
        if (scattering) {
          const covered=await pane.evaluate(el=>{
            const {pixels,radius}=el.closest('.stage').dataset;
            return 2*.95*pixels*radius/Math.hypot(el.clientWidth,el.clientHeight);
          });
          assert.ok(covered>=1,'the computed wave reaches all four corners');
        }
      }
    };
    await verifyAxes(3);
    const hazy=await screen();
    await control('palette').selectOption('3');
    assert.ok(await change(hazy,await screen())>3000,'new probability shell');
    if (snapshot) await saveStage('orbital-surface');
    const outer=await screen();
    await control('palette').selectOption({label:'50% probability surface'});
    assert.match(await orb.locator('footer').innerText(),/encloses 50%/);
    const core=await screen();
    assert.ok(await change(outer,core)>3000,'a smaller surface must replace the cached 90% surface');
    if (snapshot) await saveStage('orbital-half');
    await control('palette').selectOption({label:'90% probability surface'});
    assert.match(await orb.locator('footer').innerText(),/encloses 90%/);
    assert.ok(await change(core,await screen())>3000,'the outer surface returns at fixed time');
    await control('j').selectOption('3');
    assert.equal(await control('mj').locator('option').count(),4);
    await control('mj').selectOption('-3');
    await control('spin').selectOption('0');
    await control('palette').selectOption('0');
    // SwiftShader can antialias oblique SVG ticks differently on a repaint.
    // Compare the entire density image and the exact axis geometry separately.
    const densityImage=()=>screen('.stage svg.coordinates{visibility:hidden!important}');
    const axisGeometry=()=>orb.locator('.stage svg.coordinates').evaluate(el=>
      [el.outerHTML,el.getBoundingClientRect().toJSON()]);
    const stationary=await densityImage(), axes=await axisGeometry();
    assert.ok(stationary.length>6000);
    await seek(.8);
    assert.equal(await change(stationary,await densityImage()),0,'the density of a stationary orbital changed');
    assert.deepEqual(await axisGeometry(),axes,'seeking must preserve the axes');
    await control('spin').selectOption('1');
    const up=await densityImage();
    await control('spin').selectOption('2');
    assert.ok(await change(up,await densityImage())>1500,'opposite spin projections should reveal different lobes');
    await control('spin').selectOption('0');
    await control('palette').selectOption('1');
    assert.ok(await orb.locator('.ring').isVisible());
    const hue=await screen();
    await seek(1.9);
    assert.ok(await change(hue,await screen())>1500,'the phase did not follow the common clock');
    const canvas=orb.locator('canvas'), reset=orb.locator('.stage button');
    await checkPageGestures(canvas);
    await canvas.hover();
    await scrollPlot(page,0,-100);
    await reset.waitFor();
    await canvas.press('Home');
    await reset.waitFor({state:'hidden'});
    await canvas.press('ArrowRight');
    await reset.waitFor();
    await canvas.press('+');
    await canvas.press('Home');
    await reset.waitFor({state:'hidden'});
    await control('cut').check();
    await control('level').selectOption('1');
    const before=await orb.locator('.transport .energy').textContent();
    await primary.evaluate(p => p.potential.setNumber('charge',2));
    await page.waitForFunction(old => document.querySelector('#orbitals').shadowRoot.querySelector('.transport .energy').textContent!==old,before);
    await primary.evaluate(p => p.potential.setNumber('charge',1));
    await orb.getByRole('button',{name:'2D',exact:true}).click();
    assert.equal(await control('j').count(),0);
    await control('basis').selectOption('1');
    await choose('coherent');
    assert.equal(await control('potential').count(),0);
    const density=orb.locator('polyline.probability');
    const initial=await density.getAttribute('points');
    await seek(.5);
    await page.waitForFunction(points => document.querySelector('#orbitals').shadowRoot
      .querySelector('.probability[points]')?.getAttribute('points')!==points,initial);
    await choose('incoming');
    assert.equal(await control('direction').count(),0);
    await control('plane').check();
    await ready('incoming');
    await verifyAxes(2,true);
    assert.equal(await control('palette').locator('option[value="3"],option[value="4"]').count(),0);
    await orb.getByRole('button',{name:'3D',exact:true}).click();
    await ready('incoming');
    await verifyAxes(3,true);
    const stage=orb.locator('.stage'), radius=Number(await stage.getAttribute('data-radius'));
    const pixels=Number(await stage.getAttribute('data-pixels'));
    await canvas.evaluate(el=>{
      const r=el.getBoundingClientRect();
      el.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+r.width/2,clientY:r.top+r.height/2,
        deltaY:31,ctrlKey:true,cancelable:true,bubbles:true}));
    });
    await page.waitForFunction(old=>Number(document.querySelector('#orbitals').shadowRoot
      .querySelector('.lab[data-ready=true] .stage')?.dataset.radius)>old,radius);
    await verifyAxes(3,true);
    assert.ok(Number(await stage.getAttribute('data-pixels'))<.8*pixels,'the wave extends without resetting the camera');
    await reset.click();
    close(Number(await stage.getAttribute('data-pixels')),pixels);
    await orb.getByRole('button',{name:'2D',exact:true}).click();
    await ready('incoming');
    await verifyAxes(2,true);
    assert.equal(await control('impact').count(),0);
    assert.equal(await control('width').count(),0);
    await control('plane').uncheck();
    const shift=b=>control('impact').evaluate((slider,value)=>{
      slider.valueAsNumber=value;
      slider.dispatchEvent(new Event('input',{bubbles:true}));
    },b);
    await shift(4);
    await orb.locator('.approach').waitFor({state:'attached'});
    const positive=await screen();
    await shift(-4);
    assert.ok(await change(positive,await screen())>3000,'impact should change the wave');
    await control('separate').check();
    const labels=async second => {
      assert.deepEqual(await orb.locator('.pane strong').allTextContents(),['Incident wave',second+' wave']);
      assert.ok((await control('separate').evaluate(e=>e.parentElement.innerText)).includes(second.toLowerCase()));
    };
    await labels('Complementary');
    await verifyAxes(2,true);
    assert.equal(await control('potential').isChecked(),false);
    if (snapshot) {
      await shift(5);
      await saveStage('impact');
      await shift(-4);
    }
    async function checkWaveLabels() {
      await orb.locator('.ring').waitFor();
      const ring=await orb.locator('.ring').boundingBox();
      const title=await orb.locator('.pane strong').last().boundingBox();
      assert.ok(title.x+title.width<ring.x || title.y+title.height<ring.y || ring.y+ring.height<title.y,
        'the phase key must clear the wave title');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.setViewportSize({width:380,height:820});
    for (const lang of ['ru','de','en']) {
      await page.locator('#language').selectOption(lang);
      await checkWaveLabels();
    }
    await page.setViewportSize({width:1060,height:840});
    const noCloud=await screen();
    await control('potential').check();
    assert.ok(await change(noCloud,await screen())>3000,'Coulomb cloud in the planar phase view');
    await choose('travelling');
    await labels('Complementary');
    assert.ok(await control('potential').isChecked());
    close(Number(await control('impact').inputValue()),-4);
    await choose('packet');
    await labels('Complementary');
    assert.ok(await control('potential').isChecked());
    close(Number(await control('impact').inputValue()),-4);
    assert.equal(await control('time').inputValue(),'0');
    const packet=await screen();
    await seek(1.5);
    assert.ok(await change(packet,await screen())>1500,'the packet should approach the centre');
    await control('palette').selectOption('3');
    assert.match(await orb.locator('footer').innerText(),/computed region/);
    const outerContours=await screen();
    await control('palette').selectOption({label:'50% probability contour'});
    assert.match(await orb.locator('footer').innerText(),/encloses 50%/);
    const contours=await screen();
    assert.ok(await change(outerContours,contours)>1500,'both contours use the new enclosed mass');
    await seek(.15);
    assert.ok(await change(contours,await screen())>1500,'both moving contours should follow the clock');
    await preset('well');
    await ready('packet');
    await labels('Complementary');
    await choose('incoming');
    await labels('Scattered');
    assert.equal(await control('palette').inputValue(),'1','no finite probability volume for an incoming beam');
    await control('separate').uncheck();
    await orb.getByRole('button',{name:'3D',exact:true}).click();
    await ready('incoming');
    await control('cut').uncheck();
    await control('palette').selectOption('0');
    await primary.evaluate(p=>p.potential.setNumber('bottom',10));
    await ready('incoming');
    assert.ok(await orb.locator('.key .density').isVisible());
    // Measure both the default and the largest sphere in actual device pixels.
    for (const radius of [1,2.5]) {
      await primary.evaluate((p,r)=>p.potential.setNumber('radius',r),radius);
      await ready('incoming');
      await control('potential').check();
      const barrier=await screen();
      const px=await orb.locator('.stage').evaluate((stage,r)=>
        r*devicePixelRatio*Number(stage.dataset.pixels),radius);
      await control('potential').uncheck();
      const {amber,blue,outside}=await change(barrier,await screen(),px);
      assert.ok(amber>.7*Math.PI*px**2,'amber potential covers the expected disk');
      assert.ok(blue>Math.PI*px**2,'the indigo density stays visible');
      assert.equal(outside,0,'the potential stops at the barrier radius');
    }
    await preset('oscillator');
    await choose('oscillator');
    assert.equal(await control('potential').count(),0);
    assert.equal(await control('family').locator('option[value=incoming]').count(),0);
    await control('time').fill('-1');
    await control('time').blur();
    close(await page.locator('#controls [name=time]').evaluate(e => e.valueAsNumber),-1);
    await page.setViewportSize({width:375,height:820});
    await control('palette').selectOption({label:'50% probability surface'});
    for (const lang of ['ru','de','en']) {
      await page.locator('#language').selectOption(lang);
      assert.equal(await orb.locator('h2').textContent(),titles[lang]);
      assert.match(await control('palette').locator('option:checked').innerText(),/50/);
      assert.match(await orb.locator('footer').innerText(),/50/);
      assert.ok(await orb.evaluate(e => e.shadowRoot.querySelector('.controls').scrollWidth<=e.clientWidth));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth<=innerWidth));
    }
    await page.setViewportSize({width:1060,height:840});
    await toggle.click();
    await packets.locator('figure').waitFor({state:'visible'});
    await checkSidebarOrder();
    await toggle.click();
    await evolving.click();
    assert.equal(await orb.getAttribute('collapsed'),'');
    await toggle.click();
    await preset('freehand');
    assert.ok(await orb.isVisible());
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    await preset('well');
    assert.equal(await toggle.getAttribute('aria-expanded'),'true');
    await toggle.click();
    await packets.locator('figure').waitFor({state:'visible'});
    assert.equal(await orb.getAttribute('collapsed'),'');
    assert.ok(await page.evaluate(() => {
      const o=document.createElement('orbitals-widget');
      o.setAttribute('potential-id','lab');
      document.body.append(o);
      const shared=o.potential===document.querySelector('#primary').potential && o.hasAttribute('collapsed');
      o.remove();
      o.setAttribute('potential-id','independent');
      document.body.append(o);
      const independent=!o.hidden && o.potential.radial && o.potential!==document.querySelector('#primary').potential;
      o.remove();
      return shared && independent;
    }));
    assert.deepEqual(remote,[]);
    assert.deepEqual(errors,[]);
    console.log('Verified offline orbitals, shared potential and clock, 2D and 3D controls, phase, potential overlays, split wave labels, localization and panel restoration.');
  } finally { await page.close(); }
}
