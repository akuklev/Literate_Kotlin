import {canvasFrame,palette,hue,line,label,stepFor,short} from './spectral-graphics.js';
import {clamp,wrap,interpolate} from './spectrum-strokes.js';

const pi=Math.PI;
const frac=x=>x-Math.floor(x);

export function plotSpectrum(el,model,wave,held,view) {
  const {c,w,h,scale}=canvasFrame(el), t=palette(el);
  if (w<100 || h<90) return null;
  const {draft,band,energy}=model;
  const levels=wave?.boundEnergies ?? [], mass=wave?.probabilities ?? [];
  const bottom=Math.min(...levels,...model.thresholds);
  const min=bottom<Math.min(...model.thresholds) ? bottom-.055*(model.top-bottom) : bottom;
  const low=view?.low??min, top=view?.top??model.top;
  const floor=clamp(model.floor,low,top);
  const small=w<440;
  const y0=39, y1=h-28, dy=(top-low)/(y1-y0);
  const Y=e=>y0+(top-e)/dy, E=y=>clamp(top-(y-y0)*dy,floor,top);
  const axis=levels.length ? Math.max(74,w*.228) : small?37:48;
  const end=w*.68-(small?7:15), start=w*.68+(small?10:17), right=w-12;
  const maximum=Math.max(1e-14,...draft.bands.map(b=>Math.max(...b.density)),
    ...model.pathsHere.density.flat().map(p=>p.v));
  const units=held?.units ?? (maximum>1e-12 ? 1.14*maximum : 4/(model.top-model.floor));
  const density=p=>axis+clamp(p/units,0,1)*(end-axis);
  const phase=a=>start+(.5+a/(2*pi))*(right-start);
  const X=(kind,v)=>kind==='density' ? density(v) : phase(wrap(v));
  const value=(kind,x)=>kind==='density' ? units*clamp((x-axis)/(end-axis),0,1)
    : (2*clamp((x-start)/(right-start),0,1)-1)*pi;
  const kindAt=x=>x>=axis-5 && x<=end+5 ? 'density' : x>=start-5 && x<=right+5 ? 'phase' : null;
  const tick=(v,x,y,align='center')=>label(c,v,x,y,align,t.quiet,small?10.5:12);
  for (let i=0;i<right-start;i++) {
    c.fillStyle=hue((i/(right-start)*2-1)*pi);
    c.fillRect(start+i,24,1.05,5);
    c.globalAlpha=.115;
    c.fillRect(start+i,y0,1.05,Y(floor)-y0);
    c.globalAlpha=1;
  }
  c.fillStyle=t.grid; c.globalAlpha=.33;
  c.fillRect(axis+1,Y(floor),end-axis,y1-Y(floor));
  c.fillRect(start,Y(floor),right-start,y1-Y(floor));
  c.globalAlpha=1;
  line(c,phase(0),y0,phase(0),Y(floor),t.rule,1,[3,3]);
  const inc=stepFor(top-low,(y1-y0)/34);
  for (let i=Math.ceil(low/inc);i<=Math.floor(top/inc);i++) {
    const e=i*inc, y=Y(e);
    line(c,axis-4,y,end,y,e===0 ? t.rule:t.grid);
    if (e>=floor) line(c,start,y,right,y,t.grid);
    // Bound bars live on the left. Label their energies inside the empty lane.
    const empty=e<floor && levels.some(level=>Math.abs(Y(level)-y)<10);
    tick(short(e),axis+(empty?7:-7),y,empty?'left':'right');
  }
  line(c,axis,y1,axis,y0-7,t.ink,1.25);
  line(c,axis-3,y0,axis,y0-8,t.ink);
  line(c,axis+3,y0,axis,y0-8,t.ink);
  line(c,levels.length ? 9:axis,y1,end,y1,t.quiet);
  if (levels.length) {
    const maxMass=Math.max(.1,Math.ceil(Math.max(...mass)*10)/10);
    for (let i=0;i<levels.length;i++) {
      const y=Y(levels[i]);
      if (mass[i]<1e-10 || y<y0 || y>y1) continue;
      line(c,axis-(axis-9)*mass[i]/maxMass,y,axis-1,y,t.paper,6);
      line(c,axis-(axis-9)*mass[i]/maxMass,y,axis-1,y,hue(wave.phases[i]),3.7);
    }
    tick(short(maxMass),5,y1+16,'left');
  }
  tick('0',axis,y1+16);
  const step=stepFor(units,(end-axis)/54);
  for (let i=1;i*step<=units;i++) {
    const x=density(i*step);
    line(c,x,y1,x,y1+4,t.quiet);
    tick(short(i*step),x,y1+16,x>end-14 ? 'right':'center');
  }
  tick('−π',start,y1+16); tick('0',phase(0),y1+16); tick('π',right,y1+16);
  // Interleave pixel edges (outline) and pixel centres (colour). Project
  // both channels onto the visible rows, even between solver samples.
  const height=Math.max(0,Math.round((Y(floor)-y0)*scale));
  const dyPixel=(Y(floor)-y0)/Math.max(1,height);
  const energies=Float64Array.from({length:2*height+1},(_,i)=>E(y0+i*dyPixel/2));
  const rows={density:model.profile(energies,'density'),phase:model.profile(energies,'phase')};
  for (let i=0;i<height;i++) {
    c.fillStyle=hue(rows.phase[2*i+1]);
    c.fillRect(axis+1,y0+i*dyPixel,Math.max(0,density(rows.density[2*i+1])-axis-1),dyPixel+.14);
  }
  for (const [j,other] of draft.bands.entries()) {
    if (other===band || model.thresholds[j]>=top) continue;
    const bottom=Math.max(model.thresholds[j],low);
    const high=Math.min(top,draft.upper+draft.shifts[j]);
    if (high<=bottom) continue;
    const count=Math.max(1,Math.round((Y(bottom)-Y(high))*scale));
    const visible=Float64Array.from({length:count+1},(_,i)=>high-(high-bottom)*i/count);
    const otherDensity=model.profile(visible,'density',j);
    c.beginPath();
    for (let i=0;i<=count;i++) c.lineTo(density(otherDensity[i]),Y(visible[i]));
    c.setLineDash([4,4]);
    c.lineWidth=2.8; c.strokeStyle=t.paper; c.stroke();
    c.lineWidth=1.35; c.strokeStyle=t.quiet; c.stroke();
    c.setLineDash([]);
  }
  // Draw only the short arc across the phase cut.
  for (const kind of ['density','phase']) {
    c.beginPath();
    let previous, last;
    for (let j=0;j<=height;j++) {
      const y=y0+j*dyPixel, value=rows[kind][2*j];
      if (kind==='phase' && j && Math.abs(value-previous)>pi) {
        const edge=previous>0?pi:-pi;
        const split=last+(y-last)*(edge-previous)/wrap(value-previous);
        c.lineTo(phase(edge),split); c.moveTo(phase(-edge),split);
      }
      c.lineTo(X(kind,value),y);
      previous=value; last=y;
    }
    c.lineWidth=kind==='phase'?1.8:1; c.strokeStyle=kind==='phase'?t.ink:t.quiet; c.stroke();
  }
  const cy=Y(energy), showCursor=cy>=y0 && cy<=y1;
  if (showCursor) line(c,axis,cy,right,cy,t.quiet,1,[2.5,3]);
  const handles=[];
  for (const kind of ['density','phase']) {
    model.pathsHere[kind].forEach((run,n)=>run.forEach((p,i)=>{
      const s=model.selected, selected=s?.kind===kind && s.run===n && s.i===i;
      if (p.e<low || p.e>top) return;
      handles.push({kind,run:n,i,x:X(kind,p.v),y:Y(p.e),selected,e:p.e,v:p.v});
    }));
    if (showCursor && model.selected?.kind!==kind) {
      const x=X(kind,model.at(energy,kind));
      line(c,x,cy-5,x,cy+5,t.ink,1.45);
      line(c,x-4,cy,x+4,cy,t.ink,1.45);
    }
  }
  const selected=handles.find(h=>h.selected);
  if (selected) {
    for (const side of model.sides()) {
      // Extend the tangent guide on short intervals to keep it grabbable.
      const distance=Math.max(Math.abs(side.span),Math.min(18*dy,Math.abs((side.span>0 ? top:floor)-selected.e)));
      const extent=Math.abs((side.span>0 ? top:floor)-selected.e);
      if (extent<dy*5) continue;
      const span=Math.sign(side.span)*Math.min(distance,extent);
      const e=selected.e+span, v=selected.v+(side.v-selected.v)*span/side.span;
      const {kind}=selected, x=X(kind,v), y=Y(e);
      if (kind==='phase' && Math.abs(x-selected.x)>(right-start)/2) {
        const split=selected.x>x?right:start, other=split===right?start:right;
        const cut=selected.y+(y-selected.y)*frac((split-selected.x)/(split-selected.x+x-other));
        line(c,selected.x,selected.y,split,cut,t.ink,1.3);
        line(c,other,cut,x,y,t.ink,1.3);
      } else {
        line(c,selected.x,selected.y,x,y,t.paper,3.8);
        line(c,selected.x,selected.y,x,y,t.ink,1.35);
      }
      handles.push({kind,side:{...side,span},e,v,x,y});
    }
  }
  return {axis,start,right,end,units,E,value,kindAt,dy,y0,y1,min,low,top,base:Y(floor),handles,
    tolerance:k=>k==='phase'?2*pi*1.35/(right-start):units*1.5/(end-axis)};
}

export function previewWave(el,wave) {
  const {c,w,h,scale}=canvasFrame(el),t=palette(el);
  if (!wave || w<60 || h<45) return;
  const {x,re,im}=wave, p=re.map((a,i)=>a*a+im[i]*im[i]), peak=Math.max(1e-20,...p);
  const left=12, right=w-47, base=h-23, X=v=>left+(right-left)*(v-x[0])/(x.at(-1)-x[0]);
  const Y=v=>base-v/peak*(base-9);
  const step=stepFor(x.at(-1)-x[0],(right-left)/60);
  for (let j=Math.ceil(x[0]/step);j<=Math.floor(x.at(-1)/step);j++) {
    const z=X(j*step);
    line(c,z,base+3,z,6,t.grid);
    label(c,short(j*step),z,base+14,'center',t.quiet,11.5);
  }
  for (let i=0;i<(right-left)*scale;i++) {
    const v=x[0]+(x.at(-1)-x[0])*i/scale/(right-left);
    const y=Y(interpolate(x,p,v));
    c.fillStyle=hue(Math.atan2(interpolate(x,im,v),interpolate(x,re,v)));
    c.fillRect(left+i/scale,y,1/scale+.1,base-y);
  }
  c.strokeStyle=t.ink; c.lineWidth=1.3; c.beginPath();
  p.forEach((v,i)=>c.lineTo(X(x[i]),Y(v)));
  c.stroke();
  line(c,left-3,base,right+5,base,t.quiet);
}
