import {canvasFrame,palette,hue,line,dot,label,stepFor,short} from './spectral-graphics.js';

const clamp=x=>Math.min(1,Math.max(0,x));
const phase=(a,b)=>Math.atan2(b,a);
const maxAbs=a=>Math.max(-Math.min(...a),Math.max(...a));
const squared=(a,b)=>a*a+b*b;

// The solver owns the snapshot, the stationary modes and the cumulative
// complex overlaps. Each mode here is expressed on that same position grid.
export function componentSeries(study,take) {
  const {x}=study;
  const ref=study.re.map((v,i)=>squared(v,study.im[i]));
  const rows=study.rows.map((u,index)=>{
    const a=take ? u.integralRe.at(-1) : u.amplitude*Math.cos(u.phase);
    const b=take ? u.integralIm.at(-1) : u.amplitude*Math.sin(u.phase);
    const re=u.re.map((v,i)=>v*a-u.im[i]*b);
    const im=u.im.map((v,i)=>v*a+u.re[i]*b);
    return {u,index,re,im,magnitude:Math.hypot(a,b),angle:phase(a,b),
      ghost:u.re,ghostScale:Math.max(1e-14,maxAbs(u.re))};
  });
  const amplitude=Math.max(1e-12,study.limit);
  const height=amplitude*amplitude;
  const termLimit=Math.max(1e-14,...rows.map(row=>row.u.amplitude*row.u.peak));
  return {x,rows,ref,take,height,amplitude,termLimit,study,lo:x[0],hi:x.at(-1)};
}

// Parameterize the scan mostly by distance travelled in the complex
// plane. A small uniform part still takes us across nodes and empty tails.
// The integral itself always uses the original position mesh.
export function scanProgress({integralRe:a,integralIm:b}) {
  const end=a.length-1, path=new Float64Array(a.length);
  for(let i=1;i<=end;i++) path[i]=path[i-1]+Math.hypot(a[i]-a[i-1],b[i]-b[i-1]);
  const length=path[end];
  for(let i=1;i<=end;i++)
    path[i]=length>1e-12 ? .82*path[i]/length+.18*i/end : i/end;
  return path;
}

export function partialSeries(series,count,probe=null) {
  const {x,rows,take,study}=series;
  const re=take?study.re.slice():new Float64Array(x.length);
  const im=take?study.im.slice():new Float64Array(x.length);
  let probability=0;
  for (let i=0;i<(probe ? probe.index : Math.ceil(count));i++) {
    const row=rows[i], weight=clamp(count-i);
    probability+=(weight*row.magnitude)**2;
    const sign=take?-weight:weight;
    for (let j=0;j<x.length;j++) {re[j]+=sign*row.re[j];im[j]+=sign*row.im[j];}
  }
  // While sweeping, subtract the measured complex coefficient itself.
  // Both its phase and its magnitude can change direction before convergence.
  if (take && probe) {
    const {index,cursor}=probe, {u}=rows[index];
    const a=u.integralRe[cursor],b=u.integralIm[cursor];
    for(let i=0;i<x.length;i++){
      re[i]-=a*u.re[i]-b*u.im[i];
      im[i]-=a*u.im[i]+b*u.re[i];
    }
    probability+=a*a+b*b;
  }
  const density=re.map((v,i)=>squared(v,im[i]));
  let mass=0;
  for (let j=1;j<x.length;j++) mass+=(density[j-1]+density[j])*(x[j]-x[j-1])/2;
  return {count,re,im,density,probability,mass};
}

// Keep a component's ink through the cards, the wave profile and the
// tip-to-tail diagram. Phase colors are reserved for probability density.
const dark=['#55dacf','#ffc266','#ce96ff','#7cbaff','#ff8499','#b2da71'];
const light=['#007971','#b35c00','#8c39bd','#186bc5','#bf3053','#527c08'];
export const modeInk=(i,day)=>(day ? light : dark)[i%dark.length];

function trace(c,start,end,X,Y,color,weight,dash=[]) {
  if (end<=start) return;
  c.beginPath();c.moveTo(X(start),Y(start));
  for (let j=start+1;j<=end;j++) c.lineTo(X(j),Y(j));
  c.strokeStyle=color;c.lineWidth=weight;c.setLineDash(dash);c.stroke();c.setLineDash([]);
}
function circle(c,x,y,r,ink,width=1) {
  c.beginPath();c.arc(x,y,r,0,2*Math.PI);
  c.strokeStyle=ink;c.lineWidth=width;c.stroke();
}
function arrow(c,x,y,u,v,ink,size) {
  const r=Math.hypot(u-x,v-y);
  if (r<1) return;
  const dx=(u-x)/r,dy=(v-y)/r,l=Math.min(.46*r,7+size*1.65),b=l*.39;
  line(c,x,y,u-dx*l*.58,v-dy*l*.58,ink,size);
  c.fillStyle=ink;c.beginPath();c.moveTo(u,v);
  c.lineTo(u-l*dx-b*dy,v-l*dy+b*dx);c.lineTo(u-.62*l*dx,v-.62*l*dy);
  c.lineTo(u-l*dx+b*dy,v-l*dy-b*dx);c.closePath();c.fill();
}

// Each mode, the sum, the overlap and the density share this x coordinate.
function frame(el,scene,numbered) {
  const {c,w,h}=canvasFrame(el),t=palette(el);
  if (w<24 || h<18) return null;
  const {series:{x},cursor}=scene,{lo,hi}=scene.view ?? scene.series;
  const left=8,right=w-8,width=right-left,bottom=numbered?h-24:h;
  const X=j=>left+(x[j]-lo)*width/(hi-lo);
  const step=stepFor(hi-lo,width/66);
  for (let j=Math.ceil(lo/step);j<=Math.floor(hi/step);j++) {
    const u=left+width*(j*step-lo)/(hi-lo);
    line(c,u,0,u,bottom,t.grid);
    if (numbered) label(c,short(j*step),u,h-10,u<24?'left':u>w-24?'right':'center',t.quiet,11.5);
  }
  let first=0,last=x.length-1;
  while(first<last-1 && x[first+1]<lo) first++;
  while(last>first+1 && x[last-1]>hi) last--;
  c.save();
  c.beginPath();c.rect(left,0,width,bottom+1);c.clip();
  const outline=(Y,ink,weight,dash)=>trace(c,first,last,X,Y,ink,weight,dash);
  function fill(Y,baseline,ink,opacity=1,until=last) {
    c.save();c.globalAlpha*=opacity;
    c.beginPath();c.moveTo(X(first),baseline(first));
    for(let i=first;i<=until;i++) c.lineTo(X(i),Y(i));
    for(let i=until;i>=first;i--) c.lineTo(X(i),baseline(i));
    c.closePath();c.fillStyle=ink;c.fill();c.restore();
  }
  function finish(y,ink,extra) {
    c.restore();
    const px=X(cursor);
    if(px<left || px>right) return;
    line(c,px,0,px,bottom,t.quiet,1,[3,3]);
    dot(c,px,y,3.8,ink,t.paper,1.35);
    if (extra!==undefined) dot(c,px,extra,3.3,t.accent,t.paper,1.25);
  }
  return {c,t,left,right,width,bottom,X,first,last,outline,fill,finish};
}

export function componentGraph(el,row,scene) {
  const {series,partial,cursor,focus,day}=scene;
  const {take,study}=series;
  const density=el.hasAttribute('data-sum');
  const f=frame(el,scene,density);
  if (!f) return;
  const {c,t,left,right,width,bottom,X,first,last,outline,fill,finish}=f;
  const ink=modeInk(row?.index ?? focus,day);
  const axis=density?bottom:bottom/2;
  line(c,left,axis,right,axis,t.rule);
  if (row) {
    const hidden=take && partial.count<=row.index;
    const values=hidden ? row.ghost : row.re;
    const limit=hidden ? row.ghostScale : series.termLimit;
    const Y=j=>axis-values[j]*(axis-5)/limit;
    fill(Y,()=>axis,ink,hidden ? .055 : .13);
    outline(Y,hidden?t.quiet:ink,1.95,hidden?[3,3]:[]);
    finish(Y(cursor),ink);
    return;
  }
  if (density) {
    const scale=(axis-10)/series.height;
    const Y=j=>axis-partial.density[j]*scale;
    const paint=c.createLinearGradient(left,0,right,0);
    const stride=Math.max(1,Math.floor((last-first)/(width*1.3)));
    for(let i=first;i<=last;i+=stride)
      paint.addColorStop(clamp((X(i)-left)/width),hue(phase(partial.re[i],partial.im[i])));
    fill(Y,()=>axis,paint,.94);
    outline(j=>axis-series.ref[j]*scale,t.quiet,1.45,[4,4]);
    outline(Y,t.ink,1.9);
    finish(Y(cursor),t.ink);
    return;
  }
  if (take) {
    // At x the incremental motion of the coefficient is conjugate(u)·ψ dx.
    const u=series.rows[focus].u;
    const real=j=>u.re[j]*study.re[j]+u.im[j]*study.im[j];
    const imag=j=>u.re[j]*study.im[j]-u.im[j]*study.re[j];
    // Resolve a small overlap (e.g. a distant packet with a bound mode)
    // at a paused instant. The common envelope stays fixed during playback.
    let peak=series.amplitude*u.peak;
    if (!scene.running) {
      peak=0;
      for(let j=0;j<u.re.length;j++) peak=Math.max(peak,(u.re[j]**2+u.im[j]**2)*series.ref[j]);
      peak=Math.sqrt(peak);
    }
    const scale=(axis-8)/Math.max(1e-12,peak);
    const A=j=>axis-real(j)*scale, B=j=>axis-imag(j)*scale;
    if (cursor>first) {
      fill(A,()=>axis,ink,.21,Math.min(cursor,last));
      fill(B,()=>axis,t.accent,.13,Math.min(cursor,last));
    }
    outline(B,t.accent,1.65,[3,3]);outline(A,ink,2.1);
    finish(A(cursor),ink,B(cursor));
    return;
  }
  const scale=(axis-9)/series.amplitude;
  const Y=j=>axis-partial.re[j]*scale;
  const lastTerm=series.rows[focus],portion=clamp(partial.count-focus);
  // A shaded displacement connects the previous sum to the new one.
  const before=j=>Y(j)+portion*lastTerm.re[j]*scale;
  if (portion>0) {
    fill(Y,before,ink,.23);
    outline(before,ink,1.45);
    let at=first;
    for(let px=left+17;px<right-8;px+=32) {
      while(at<last && X(at)<px) at++;
      const x=X(at);
      if(Math.abs(before(at)-Y(at))>10) arrow(c,x,before(at),x,Y(at),ink,1.06);
    }
  }
  outline(j=>axis-study.re[j]*scale,t.quiet,1.35,[4,4]);
  outline(Y,t.ink,2.15);
  finish(Y(cursor),t.ink);
}

function plane(el,radius,camera) {
  const {c,w,h}=canvasFrame(el),t=palette(el);
  const {zoom=1,dx=0,dy=0}=camera ?? {};
  const sx=w*(.5+dx),sy=h*(.5-dy),span=Math.max(1e-10,radius)/zoom;
  const unit=Math.max(1,(Math.min(w,h)-42)*.5/span);
  const X=x=>sx+x*unit,Y=y=>sy-y*unit;
  const step=stepFor(1,unit/46)*unit;
  for(let px=sx%step;px<w;px+=step) line(c,px,0,px,h,t.grid);
  for(let py=sy%step;py<h;py+=step) line(c,0,py,w,py,t.grid);
  line(c,3,sy,w-24,sy,t.rule,1.15);
  line(c,sx,h-3,sx,21,t.rule,1.15);
  label(c,'ℜ',w-12,sy,'center',t.quiet,17);
  label(c,'ℑ',sx,10,'center',t.quiet,17);
  return {c,t,X,Y,unit};
}

export function phasorPlot(el,scene,trail) {
  const {series,partial,cursor,focus,day}=scene;
  if (series.take) {
    const {integralRe:a,integralIm:b}=series.rows[focus].u;
    const R=scene.running ? 1 : Math.max(1e-5,maxAbs(a),maxAbs(b));
    const {c,t,X,Y}=plane(el,R,scene.camera);
    const ink=modeInk(focus,day);
    const u=j=>X(a[j]),v=j=>Y(b[j]);
    trace(c,cursor,a.length-1,u,v,t.quiet,1.35,[3,4]);
    c.globalAlpha=.22;trace(c,0,cursor,u,v,ink,6);c.globalAlpha=1;
    trace(c,0,cursor,u,v,ink,2.6);
    // Mark the tangent at intervals along the path, even if the overlap
    // is localized to just a handful of samples on a long position axis.
    let distance=0;
    for(let i=1;i<=cursor;i++) {
      const dx=u(i)-u(i-1),dy=v(i)-v(i-1),length=Math.hypot(dx,dy);
      distance+=length;
      if(distance<42 || length<.01) continue;
      arrow(c,u(i)-dx*15/length,v(i)-dy*15/length,u(i),v(i),ink,1.6);
      distance=0;
    }
    arrow(c,X(0),Y(0),u(cursor),v(cursor),t.ink,1.75);
    dot(c,X(0),Y(0),2.6,t.ink);
    dot(c,u(cursor),v(cursor),5.2,ink,t.ink);
    return;
  }
  const {c,t,X,Y,unit}=plane(el,series.amplitude,scene.camera);
  // The curve gives the endpoint as x varies. Advancing physical time
  // leaves a second, fading trace of this one point in the complex plane.
  const U=j=>X(partial.re[j]),V=j=>Y(partial.im[j]);
  const end=partial.re.length-1;
  c.globalAlpha=.6;
  trace(c,cursor,end,U,V,t.quiet,1.4,[3,4]);
  trace(c,0,cursor,U,V,t.quiet,2);
  c.globalAlpha=1;
  for(let i=1;i<trail.length;i++){
    c.globalAlpha=.85*i/trail.length;
    const a=trail[i-1],b=trail[i];
    line(c,X(a.re),Y(a.im),X(b.re),Y(b.im),t.accent,1.2+1.6*i/trail.length);
  }
  c.globalAlpha=1;
  const segments=[];
  let a=0,b=0;
  for (const row of series.rows) {
    const weight=clamp(partial.count-row.index);
    if(!weight) break;
    const re=row.re[cursor]*weight,im=row.im[cursor]*weight;
    const r=unit*Math.hypot(re,im);
    if(r>1) {
      const ink=modeInk(row.index,day),active=row.index===focus;
      segments.push({x:X(a),y:Y(b),u:X(a+re),v:Y(b+im),ink,active});
      c.globalAlpha=active ? .49 : .27;
      circle(c,X(a),Y(b),r,ink,active?1.55:1.2);
    }
    a+=re;b+=im;
  }
  c.globalAlpha=1;
  if(segments.length>1) line(c,X(0),Y(0),X(a),Y(b),t.ink,1.6,[5,4]);
  dot(c,X(0),Y(0),2.75,t.ink);
  for(const s of segments) {
    arrow(c,s.x,s.y,s.u,s.v,s.ink,s.active?3.5:2.9);
    dot(c,s.x,s.y,2.65,s.ink,t.paper,1);
  }
  if(segments.length){
    const ink=segments.at(-1).ink;
    c.globalAlpha=.22;dot(c,X(a),Y(b),10,ink);c.globalAlpha=1;
    dot(c,X(a),Y(b),4,ink,t.ink,1.65);
  }
}
