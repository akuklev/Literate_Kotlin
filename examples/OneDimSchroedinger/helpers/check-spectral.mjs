import assert from 'node:assert/strict';
import {SharedPotential,QuantumPort,strokeCurve,strokeFit} from './build/js/solver.mjs';
import {SpectrumStrokes,brush,wrap} from './spectrum-strokes.js';
import {componentSeries,partialSeries,scanProgress} from './component-plot.js';

const near=(a,b,tol=1e-10)=>assert.ok(Number.isFinite(a) && Math.abs(a-b)<tol,a+' ≠ '+b);
const area=draft=>draft.bands.reduce((a,b)=>a+b.density.reduce((sum,p,i)=>sum+draft.widths[i]*p,0),0);
const samples=(count,f)=>Float64Array.from({length:count},(_,i)=>f(i/(count-1)));

function checkStrokes() {
  const x=samples(151,u=>u);
  const target=u=>.13+.73*Math.exp(-((u-.38)**2)/.012)+.36*Math.exp(-((u-.78)**2)/.006);
  const input=samples(x.length,u=>target(u)+.014*Math.sin(2.45*u*150));
  const smoothed=strokeFit(x,input,false,.009);
  assert.ok(smoothed.value.length<=18);
  const peaks=[];
  for (let i=1;i<smoothed.value.length-1;i++) {
    if (smoothed.value[i]>Math.max(smoothed.value[i-1],smoothed.value[i+1])) {
      peaks.push(smoothed.energy[i]);near(smoothed.right[i],0);near(smoothed.left[i],0);
    }
  }
  assert.equal(peaks.length,2);
  near(peaks[0],.38,.025); near(peaks[1],.78,.025);
  const error=y=>y.reduce((r,v,i)=>r+(target(x[i])-v)**2,0);
  assert.ok(error(smoothed.samples(x)) < error(input));
  // Deliberately point both handles far past zero. The Bézier ordinates
  // must still keep even the interpolated sub-cell samples nonnegative.
  const knots=Float64Array.of(0,.3,1), values=Float64Array.of(0,.5,0);
  const extreme=strokeCurve(knots,values,Float64Array.of(0,200,50),Float64Array.of(-40,-80,0),false);
  assert.ok(extreme.samples(x).every(v=>v>=-1e-15));
  const seam=brush([{e:0,v:3.1},{e:1,v:-3.1}],.01,.003,'phase');
  near(seam.at(-1).v,2*Math.PI-3.1);
  assert.ok(seam.every(k=>k.v>3));
  const revolutions=strokeFit(x,samples(x.length,u=>wrap(4*Math.PI*u)),true,.005);
  near(revolutions.value.at(-1),4*Math.PI);
}

function checkStudy(q,clock,epsilon) {
  const data=q.resolveComponents(clock);
  assert.ok(data?.rows.length);
  const series=componentSeries(data,false);
  const all=partialSeries(series,data.rows.length);
  const mismatch=all.re.reduce((s,v,i)=>s+(v-data.re[i])**2+(all.im[i]-data.im[i])**2,0);
  assert.ok(Math.sqrt(mismatch/series.ref.reduce((a,b)=>a+b,0))<epsilon);
  const recovered=componentSeries(data,true);
  const rest=partialSeries(recovered,data.rows.length);
  assert.ok(rest.mass<epsilon*epsilon+.0005,'projected residual '+rest.mass);
  return data;
}

export function checkSpectral() {
  checkStrokes();
  // A localized integrand spends most of its sweep inside the overlap.
  // Empty tails and an identically zero overlap still get finite time.
  const real=Float64Array.of(0,0,0,3,3,3,3),zero=new Float64Array(real.length);
  const path=scanProgress({integralRe:zero,integralIm:real});
  near(path[0],0);near(path.at(-1),1);
  assert.ok(path[3]-path[2]>.8 && path.every((t,i)=>!i || t>path[i-1]));
  const empty=scanProgress({integralRe:zero,integralIm:zero});
  empty.forEach((v,i)=>near(v,i/(empty.length-1)));
  const model=new SharedPotential(), q=new QuantumPort(model);
  const choose=(source='custom',e=8)=>q.configure(source,e,0,false);
  model.select('box');choose();
  assert.equal(q.startSpectrum(0,q.energyMax),null);
  for (const n of [1,2,3]) assert.ok(q.addChannel(n));
  choose();
  q.mixerSpectrum().strips.forEach((s,i)=>q.setCoefficient(s.id,[1,.62,.49][i],[10,325,65][i]));
  choose();
  const data=checkStudy(q,.27,2e-10), flipped=data.reversed(Int32Array.of(1));
  assert.ok(flipped.re.some((v,i)=>Math.abs(v-data.re[i])>.01));
  for (const study of [data,flipped]) {
    const all=partialSeries(componentSeries(study,true),3);
    near(all.mass,0,1e-19);near(all.probability,1);
    for (const line of study.rows) {
      near(line.integralRe.at(-1),line.amplitude*Math.cos(line.phase));
      near(line.integralIm.at(-1),line.amplitude*Math.sin(line.phase));
    }
  }
  for (const t of [-1.4,0,.01,1.9]) {
    const next=data.atTime(t), expected=q.scene('phaseDensity',t);
    near(next.limit,data.limit);
    for(const [i,row] of next.rows.entries()) {
      near(wrap(row.phase-data.rows[i].phase+row.low*(t-data.tau)),0);
      assert.equal(row.re,data.rows[i].re);
    }
    const partial=partialSeries(componentSeries(next,false),2);
    const rotated=flipped.atTime(t);
    const full=partialSeries(componentSeries(rotated,false),3);
    near(partial.probability,(1+.62**2)/(1+.62**2+.49**2));
    near(partial.mass,partial.probability,1e-7);
    for(let i=0;i<next.x.length;i+=7) {
      near(expected.y[i],next.re[i]);near(expected.z[i],next.im[i]);
      near(full.re[i],rotated.re[i]);near(full.im[i],rotated.im[i]);
    }
    const measured=componentSeries(next,true);
    near(partialSeries(measured,0,{index:0,cursor:0}).mass,1,1e-7);
    near(partialSeries(measured,0,{index:0,cursor:next.x.length-1}).mass,
      partialSeries(measured,1).mass,1e-9);
  }
  assert.equal(q.mixerSpectrum().strips[1].phase,325);
  model.select('oscillator');choose('coherent',8);
  checkStudy(q,.19,.001);
  assert.equal(q.startSpectrum(0,20),null);
  model.select('well');choose();
  q.addChannel(1);choose();
  const draft=q.startSpectrum(0,20), ink=new SpectrumStrokes(draft);
  assert.equal(draft.bands.length,2);
  const original=draft.preview();
  const other=new QuantumPort(model);other.configure('custom',8,0,false);other.addChannel(1);
  assert.equal(other.applySpectrum(draft),false,'a draft belongs to one observer');
  const before=ink.snapshot();
  ink.paint([{e:1,v:.01},{e:4,v:.25},{e:9,v:.01},{e:11,v:.12},{e:15,v:.03}],.06,.002,'density');
  const top=ink.point;
  assert.ok(top.e>3 && top.e<5);
  ink.move(4.5,.31);
  near(top.e,4.5); near(top.v,.31);
  const tangent=ink.sides()[0];
  ink.move(tangent.e,tangent.v-.15,tangent);
  assert.ok(Number.isFinite(top.left) && !Number.isFinite(top.right));
  ink.normalize();
  near(area(draft),draft.continuum);
  // Draw at device-pixel resolution, including a peak between energy cells.
  // Both outlines and numeric fields must still pass through every handle.
  const knots=Float64Array.from(ink.active,p=>p.e);
  const heights=ink.active.map(p=>p.v);
  for (const [i,v] of ink.profile(knots,'density').entries()) near(v,heights[i]);
  near(ink.profile(knots.slice().reverse(),'density')[knots.length-1-ink.selected.i],top.v);
  const copy=ink.snapshot();
  ink.paint([{e:1,v:2.9},{e:4,v:-3},{e:12,v:-2}],.08,.025,'phase');
  ink.normalize();
  const painting=draft.preview();
  assert.deepEqual(copy.bands[0].density,ink.band.density);
  assert.deepEqual(copy.bands[1].phase,draft.bands[1].phase);
  near(wrap(ink.at(2,'phase')-3.03),0,.22);
  near(painting.probabilities[0],original.probabilities[0]);
  assert.ok(painting.re.some((v,i)=>Math.abs(v-original.re[i])>.01));
  ink.remember(before);
  const final=ink.snapshot();
  ink.undoLast();
  assert.deepEqual(ink.band.density,before.bands[0].density);
  assert.deepEqual(ink.paths,before.paths);
  ink.restore(final); ink.save();
  assert.ok(q.applySpectrum(draft));
  assert.equal(q.applySpectrum(draft),false,'a draft cannot be applied twice');
  choose();
  const added=q.mixerSpectrum().strips.find(row=>row.drawn);
  assert.ok(added);
  const view=q.scene('phaseDensity',0);
  for (let i=0;i<view.x.length;i+=7) {
    near(view.y[i],painting.re[i]);near(view.z[i],painting.im[i]);
  }
  const evolved=q.scene('phaseDensity',.8);
  assert.ok(evolved.y.some((v,i)=>Math.abs(v-view.y[i])>.03));
  near(evolved.positionLimit,view.positionLimit);
  const rows=checkStudy(q,0,.03).rows;
  assert.ok(rows.some(u=>u.level===1));
  for (const sign of [-1,1]) assert.ok(rows.some(u=>u.direction===sign && u.high>u.low));
  const reopen=q.startSpectrum(added.id,20);
  assert.equal(reopen.paths,draft.paths);
  assert.deepEqual(new SpectrumStrokes(reopen).paths,ink.paths);
  const stale=q.startSpectrum(added.id,20);
  assert.ok(q.setCoefficient(added.id,.44,120));
  assert.equal(q.applySpectrum(stale),false);
  choose();
  const fixed=q.startSpectrum(added.id,20);
  assert.ok(q.applySpectrum(fixed));choose();
  assert.equal(q.mixerSpectrum().strips.length,2);
  near(q.mixerSpectrum().strips.find(row=>row.id===added.id).amplitude,.44);
  // A second strip can extend the synthesis grid beyond the drawing.
  // Merely opening and accepting the first strip must be an identity.
  const second=q.startSpectrum(0,42);
  assert.ok(q.applySpectrum(second));choose();
  const wide=q.scene('phaseDensity',0).y.slice();
  const originalStrip=q.startSpectrum(added.id,22);
  assert.equal(originalStrip.paths,draft.paths);
  assert.equal(originalStrip.upper,draft.upper);
  const reopened=originalStrip.preview().re;
  assert.ok(wide.every((v,i)=>Math.abs(v-reopened[i])<1e-11));
  assert.ok(q.applySpectrum(originalStrip));choose();
  const accepted=q.scene('phaseDensity',0).y;
  assert.ok(wide.every((v,i)=>Math.abs(v-accepted[i])<1e-11));
  model.select('wall');choose('packet');
  const packet=q.startSpectrum(-1,q.energyMax);
  assert.equal(packet.bands.length,1);
  assert.ok(packet.preview());
  assert.ok(q.applySpectrum(packet));choose();
  assert.equal(q.mixerSpectrum().strips.length,1);
  const muted=q.mixerSpectrum().strips[0].id;
  q.setCoefficient(muted,0,20);choose();
  assert.ok(q.startSpectrum(muted,20).preview(),'muted packet remains editable');
  const erased=q.startSpectrum(0,20);
  erased.bands[0].density.fill(0);
  assert.equal(erased.preview(),null);assert.equal(q.applySpectrum(erased),false);
  const invalid=q.startSpectrum(0,20);
  invalid.bands[0].density[2]=-1;
  assert.equal(q.applySpectrum(invalid),false);
  model.select('freehand');choose('packet');
  const packetStudy=checkStudy(q,0,.025);
  const moving=packetStudy.atTime(.212);
  assert.ok(moving.rows.some((row,j)=>!row.level &&
    row.re.some((v,i)=>Math.abs(v-packetStudy.rows[j].re[i])>1e-5)),'a band must change shape');
  const resolved=q.resolveComponents(.212);
  for (const [j,row] of resolved.rows.entries()) {
    near(row.phase,moving.rows[j].phase);
    for(let i=0;i<row.re.length;i+=41) {
      near(row.re[i],moving.rows[j].re[i]);near(row.im[i],moving.rows[j].im[i]);
    }
  }
  const asymmetric=q.startSpectrum(-1,q.energyMax);
  for (const [k,b] of asymmetric.bands.entries()) {
    for (let i=0;i<asymmetric.energies.length;i++)
      if (asymmetric.energies[i]<=asymmetric.thresholds[k]) near(b.density[i],0);
  }
  model.select('box');choose();
  assert.equal(q.applySpectrum(asymmetric),false);
  model.select('freehand');choose();
  const newStrip=q.startSpectrum(0,24), strokes=new SpectrumStrokes(newStrip);
  strokes.select(0);
  strokes.paint([{e:15,v:.03},{e:18,v:.2},{e:20,v:0}],.05,.001,'density');
  strokes.normalize();strokes.save();
  assert.ok(q.applySpectrum(newStrip));choose();
  const savedId=q.mixerSpectrum().strips[0].id;
  model.setNumber('left',12);choose();
  near(q.mixerSpectrum().strips[0].energy,q.energy);
  const changed=q.startSpectrum(savedId,24), shifted=new SpectrumStrokes(changed);
  near(shifted.floor,12);near(shifted.energy,strokes.energy-2);
  near(shifted.point.v,strokes.point.v);
  const target=q.scene('phaseDensity',0).y;
  assert.ok(changed.preview().re.every((v,i)=>Math.abs(v-target[i])<1e-11));
  shifted.save();
  assert.ok(q.applySpectrum(changed));choose();
  near(new SpectrumStrokes(q.startSpectrum(savedId,24)).energy,shifted.energy);
  console.log('Verified stroke smoothing, phase wrapping, editable slopes, normalization, bound and continuous projections, reconstruction and draft isolation.');
}
