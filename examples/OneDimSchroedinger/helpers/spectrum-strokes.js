import { strokeCurve, strokeFit } from './build/js/solver.mjs';

export const clamp = (x,lo,hi) => Math.min(hi,Math.max(lo,x));
export const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
const array = (points,k) => Float64Array.from(points,p => p[k] ?? NaN);
const curve = (points,kind) => strokeCurve(array(points,'e'),array(points,'v'),
  array(points,'left'),array(points,'right'),kind === 'phase');

export function bracket(xs,x) {
  let lo=0, hi=xs.length-1;
  while (hi-lo>1) {
    const mid=(lo+hi)>>1;
    if (xs[mid]>x) hi=mid; else lo=mid;
  }
  return lo;
}

export function interpolate(xs,ys,x,angular=false) {
  const i=bracket(xs,x), t=clamp((x-xs[i])/(xs[i+1]-xs[i]),0,1);
  const a=ys[i], d=ys[i+1]-a;
  return angular ? wrap(a+t*wrap(d)) : a+t*d;
}

// A stroke is single-valued in energy. Backtracking overwrites the part
// traversed twice. Sample uniformly in screen space, independent of event rate.
export function brush(points,pixel,tolerance,kind) {
  const angular=kind==='phase';
  const low=Math.min(...points.map(p=>p.e)), high=Math.max(...points.map(p=>p.e));
  if (high-low < 2*pixel) return [{...points.at(-1)}];
  const count=Math.ceil((high-low)/pixel);
  const e=Float64Array.from({length:count+1},(_,i)=>low+(high-low)*i/count);
  const v=new Float64Array(e.length);
  const at=x=>clamp(Math.round(count*(x-low)/(high-low)),0,count);
  let prev=at(points[0].e);
  v[prev]=points[0].v;
  for (const p of points.slice(1)) {
    const next=at(p.e), start=v[prev], change=angular ? wrap(p.v-start) : p.v-start;
    if (next===prev) v[prev]=p.v;
    else for (let j=1;j<=Math.abs(next-prev);j++)
      v[prev+Math.sign(next-prev)*j]=start+change*j/Math.abs(next-prev);
    prev=next;
  }
  const fit=strokeFit(e,v,angular,tolerance);
  return Array.from(fit.energy,(x,i)=>({e:x,v:fit.value[i]}));
}

function joinPhase(previous,points) {
  if (!previous || !points.length) return;
  const delta=points[0].v-previous.v;
  // Shift the whole segment together. The lift within it may include
  // several complete revolutions, even for a straight two-handle stroke.
  const shift=wrap(delta)-delta;
  for (const point of points) point.v+=shift;
}

// Retain exact spectral samples between disjoint strokes. Only the touched
// span and a narrow transition at its ends acquire a cubic representation.
export class SpectrumStrokes {
  constructor(draft) {
    this.draft=draft;
    const saved=draft.paths ? JSON.parse(draft.paths) : null;
    const weight=draft.bands.map(b=>b.density.reduce((a,p,i)=>a+p*draft.widths[i],0));
    this.channel=saved?.channel ?? weight.indexOf(Math.max(...weight));
    this.paths=saved?.paths ?? draft.bands.map(()=>({density:[],phase:[]}));
    // Handles follow the incident kinetic energy when a freehand lead moves.
    // The sample indices and the two independent slopes stay the same.
    this.thresholds=draft.thresholds.map((v,i)=>v+draft.shifts[i]);
    this.grids=draft.bands.map((_,i)=>draft.energies.map(v=>v+draft.shifts[i]));
    if (saved) this.paths.forEach((path,i)=>{
      const shift=draft.shifts[i]-saved.shifts[i];
      if (!shift) return;
      for (const runs of [path.density,path.phase]) for (const run of runs)
        for (const p of run) p.e+=shift;
    });
    this.undo=[];
    this.focusPeak();
    if (saved?.selected) this.selected=saved.selected;
  }
  get band() { return this.draft.bands[this.channel]; }
  get pathsHere() { return this.paths[this.channel]; }
  get floor() { return this.thresholds[this.channel]; }
  get top() { return this.draft.upper+this.draft.shifts[this.channel]; }
  get point() {
    const s=this.selected;
    return s && this.pathsHere[s.kind][s.run][s.i];
  }
  get energy() { return this.point?.e ?? this.cursor; }
  get active() {
    const s=this.selected;
    return s && this.pathsHere[s.kind][s.run];
  }
  // Screen rows and solver cells generally have different energies. Evaluate
  // the same spline at either set of positions so zooming never displaces a
  // crest from its handle. Keep original packet samples outside the strokes.
  profile(es,kind,channel=this.channel) {
    const original=this.draft.bands[channel][kind], angular=kind==='phase';
    const out=Float64Array.from(es,x=>interpolate(this.grids[channel],original,x,angular));
    for (const run of this.paths[channel][kind]) {
      const lo=run[0].e,hi=run.at(-1).e;
      if (Math.max(es[0],es.at(-1))<lo || Math.min(es[0],es.at(-1))>hi) continue;
      const values=curve(run,kind).samples(es);
      for (let i=0;i<es.length;i++) {
        if (lo<=es[i] && es[i]<=hi) out[i]=angular ? wrap(values[i]) : Math.max(0,values[i]);
      }
    }
    return out;
  }
  at(e,kind) { return this.profile(Float64Array.of(e),kind)[0]; }
  focusPeak() {
    const p=this.band.density;
    this.cursor=this.grids[this.channel][p.indexOf(Math.max(...p))];
    if (this.cursor<=this.floor) this.cursor=(this.floor+this.top)/2;
    this.selected=null;
  }
  clearChannel() {
    this.band.density.fill(0);
    this.band.phase.fill(0);
    this.paths[this.channel]={density:[],phase:[]};
    this.focusPeak();
  }
  select(channel) {
    this.channel=channel;
    this.focusPeak();
  }
  snapshot() {
    const bands=this.draft.bands.map(b=>({density:b.density.slice(),phase:b.phase.slice()}));
    return {bands,paths:structuredClone(this.paths),selected:this.selected,channel:this.channel,cursor:this.cursor};
  }
  restore(snapshot) {
    this.channel=snapshot.channel;
    this.cursor=snapshot.cursor;
    this.selected=snapshot.selected;
    this.paths=structuredClone(snapshot.paths);
    snapshot.bands.forEach((b,j)=>{
      this.draft.bands[j].density.set(b.density);
      this.draft.bands[j].phase.set(b.phase);
    });
  }
  remember(snapshot) {
    this.undo.push(snapshot);
    if (this.undo.length>40) this.undo.shift();
  }
  undoLast() {
    if (this.undo.length) this.restore(this.undo.pop());
  }
  plotActive() {
    const {kind}=this.selected, run=this.active, xs=this.grids[this.channel];
    const values=curve(run,kind).samples(xs);
    const band=this.band[kind];
    for (let i=0;i<xs.length;i++) {
      if (xs[i]>this.floor && xs[i]>=run[0].e && xs[i]<=run.at(-1).e)
        band[i]=kind==='phase' ? wrap(values[i]) : Math.max(0,values[i]);
    }
  }
  paint(points,pixel,tolerance,kind) {
    const knots=brush(points,pixel,tolerance,kind);
    const lo=knots[0].e, hi=knots.at(-1).e;
    const pad=Math.max(9*pixel, 1.15*Math.max(...this.draft.widths));
    const a=Math.max(this.floor,lo-pad), b=Math.min(this.top,hi+pad);
    const old=this.pathsHere[kind], untouched=[], before=[], after=[];
    for (const run of old) {
      if (run.at(-1).e<a || run[0].e>b) untouched.push(run);
      else {
        before.push(...run.filter(p=>p.e<lo-2*pixel));
        after.push(...run.filter(p=>p.e>hi+2*pixel));
      }
    }
    // A light tap adds a point. Anchor its two shoulders to the old profile.
    if (!before.length && a<lo) before.push({e:a,v:this.at(a,kind)});
    if (!after.length && b>hi) after.push({e:b,v:this.at(b,kind)});
    const joined=[...before,...knots,...after];
    if (kind==='phase') {
      joinPhase(before.at(-1),knots);
      joinPhase(knots.at(-1),after);
    }
    this.pathsHere[kind]=[...untouched,joined].sort((a,b)=>a[0].e-b[0].e);
    const i=knots.reduce((best,p,j)=>p.v>knots[best].v ? j : best,0);
    this.selected={kind,run:this.pathsHere[kind].indexOf(joined),i:before.length+i};
    this.plotActive();
  }
  sides() {
    const {kind,i}=this.selected;
    const run=this.active, c=curve(run,kind), p=run[i];
    return [-1,1].flatMap(sign=>{
      const q=run[i+sign];
      if (!q) return [];
      const key=sign<0 ? 'left' : 'right';
      const span=(q.e-p.e)/3;
      return [{key,span,e:p.e+span,v:p.v+span*c[key][i]}];
    });
  }
  move(e,v,side=null) {
    const {kind,i}=this.selected;
    const p=this.point, run=this.active;
    if (kind==='phase') v=p.v+wrap(v-p.v);
    else v=Math.max(0,v);
    if (side) p[side.key]=(v-p.v)/side.span;
    else {
      if (i>0 && i<run.length-1 && e!==p.e) {
        // Move an extremum together with its shoulders. A curvature handle
        // on a monotone run still edits just that one part of the curve.
        const extremum=j=>(run[j].v-run[j-1].v)*(run[j+1].v-run[j].v)<=0;
        let lo=i-1, hi=i+1;
        if (extremum(i)) {
          while (lo>0 && !extremum(lo)) lo--;
          while (hi<run.length-1 && !extremum(hi)) hi++;
        }
        const start=run[lo].e,end=run[hi].e;
        const gap=Math.min((end-start)/4,(this.top-this.floor)*.004);
        const middle=clamp(e,start+gap,end-gap);
        const lowScale=(middle-start)/(p.e-start), highScale=(end-middle)/(end-p.e);
        for (let j=lo+1;j<hi;j++) {
          const q=run[j];
          q.e=j<i ? start+(q.e-start)*lowScale : j>i ? end+(q.e-end)*highScale : middle;
          if (q.left!=null) q.left/=j<=i ? lowScale:highScale;
          if (q.right!=null) q.right/=j>=i ? highScale:lowScale;
        }
      }
      p.v=v;
    }
    this.plotActive();
  }
  smooth() {
    delete this.point.left;
    delete this.point.right;
    this.plotActive();
  }
  remove() {
    const {i}=this.selected;
    if (i===0 || i===this.active.length-1) return;
    this.active.splice(i,1);
    this.selected={...this.selected,i:i-1};
    this.plotActive();
  }
  normalize() {
    const {bands,widths,continuum}=this.draft;
    const area=bands.reduce((sum,b)=>sum+b.density.reduce((a,p,i)=>a+p*widths[i],0),0);
    if (!(area>0)) return false;
    const factor=continuum/area;
    if (Math.abs(factor-1)<1e-14) return true;
    for (const b of bands) for (let i=0;i<widths.length;i++) b.density[i]*=factor;
    for (const channel of this.paths) for (const run of channel.density) for (const p of run) {
      p.v*=factor;
      if (p.left!=null) p.left*=factor;
      if (p.right!=null) p.right*=factor;
    }
    return true;
  }
  save() {
    this.draft.paths=JSON.stringify({paths:this.paths,shifts:Array.from(this.draft.shifts),
      channel:this.channel,selected:this.selected});
  }
}
