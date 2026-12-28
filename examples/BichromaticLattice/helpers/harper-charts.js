// Each entry is one infinite periodic system. Even a very narrow band
// needs one visible stroke. Round the ink width, never the energy data.
const clamp = (x,lo,hi) => Math.max(lo,Math.min(hi,x));
export function bandProbe(edges,energy) {
  let i = 0;
  while (i < edges.length && edges[i] < energy) i++;
  if (!(i%2) && edges[i] === energy) i++;
  if (i === edges.length || i === 0) return null;
  return {band:!!(i%2),lo:edges[i-1],hi:edges[i]};
}

function frame(canvas, width, height) {
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width*scale);
  canvas.height = Math.round(height*scale);
  const c = canvas.getContext('2d');
  c.scale(scale,scale);
  const theme = getComputedStyle(canvas);
  const colour = (role,fallback) => theme.getPropertyValue('--lattice-'+role).trim() || fallback;
  const ink = {text:theme.color, grid:colour('grid','#898993'), axis:colour('border','#777'),
    bands:colour('bands','#6086f0'), selected:colour('selection','#d95f2d'), site:colour('sites','#308e66')};
  c.font = '13px "STIX Two Math", "Cambria Math", serif';
  c.textBaseline = 'middle';
  return {c,ink};
}

function line(c,x,y,x2,y2,colour,weight=1) {
  c.beginPath(); c.moveTo(x,y); c.lineTo(x2,y2);
  c.strokeStyle=colour; c.lineWidth=weight; c.stroke();
}

function energyGrid(c,ink,box,lo,hi) {
  const {x,y,w,h} = box;
  const Y = E => y+h*(hi-E)/(hi-lo);
  const step = (hi-lo)*44/h, scale = 10**Math.floor(Math.log10(step));
  const unit = [1,2,2.5,5,10].find(u=>u*scale>=step)*scale;
  c.textAlign='right'; c.fillStyle=ink.text;
  for (let i=Math.ceil(lo/unit);i<=Math.floor(hi/unit);i++) {
    const row=Y(i*unit);
    line(c,x,row,x+w,row,i ? ink.grid : ink.axis);
    line(c,x-4,row,x,row,ink.text);
    c.fillText(String(+(i*unit).toFixed(8)).replace('-','−'),x-7,row,x-10);
  }
  line(c,x,y,x,y+h,ink.axis); line(c,x,y+h,x+w,y+h,ink.axis);
  return Y;
}

function intervals(c,edges,X,width,Y,ink) {
  c.fillStyle=ink;
  const min=1/(window.devicePixelRatio||1), limit=c.canvas.height*min;
  for (let i=0;i<edges.length;i+=2) {
    const a=Y(edges[i+1]),b=Y(edges[i]);
    if (b<0 || a>limit) continue;
    const h=Math.max(b-a,min);
    c.fillRect(X,(a+b-h)/2,width,h);
  }
}

export function chartBox(width,height) {
  const x = width < 360 ? 45 : 56;
  return {x,y:14,w:Math.max(1,width-x-14),h:Math.max(1,height-51)};
}

export function renderSpectrum(canvas,width,height,{mode,lo,hi,columns,names,choice,marker,probe}) {
  const {c,ink}=frame(canvas,width,height);
  const box=chartBox(width,height);
  const {x,y,w,h}=box, Y=energyGrid(c,ink,box,lo,hi);
  const ladder=mode==='steps', sweep=mode==='phase';
  const span=sweep ? w-36 : w, count=columns.length;
  const dx=span/Math.max(1,ladder ? count : count-1);
  c.save();
  c.beginPath(); c.rect(x,y,w,h); c.clip();
  columns.forEach((edges,i)=>{
    const selected=ladder && i===count-1;
    const left=ladder ? x+(i+.1)*dx : x+(i-.5)*dx;
    intervals(c,edges,left,ladder ? .8*dx : dx+.4,Y,selected ? ink.selected : ink.bands);
  });
  if (!ladder) {
    const guide=x+span*marker;
    line(c,guide,y,guide,y+h,ink.selected,1.3);
    if (sweep) {
      intervals(c,choice,x+w-23,22,Y,ink.selected);
      // Mark the exact band intervals on the guide, including subpixel gaps.
      intervals(c,choice,guide-1.6,3.2,Y,ink.selected);
    }
  }
  if (probe) {
    c.setLineDash([3,3]);
    line(c,x,Y(probe.energy),x+w,Y(probe.energy),ink.text);
  }
  c.restore();
  c.textAlign='center'; c.fillStyle=ink.text;
  if (ladder) {
    const step = Math.max(1,Math.ceil(34/dx));
    for (let i=count-1;i>=0;i-=step) {
      c.fillStyle=i===count-1 ? ink.selected : ink.text;
      const at=clamp(x+(i+.5)*dx,20,width-18);
      const [p,q]=names[i].split('/');
      c.fillText(p,at,y+h+9);
      const half=Math.max(c.measureText(p).width,c.measureText(q).width)*.5+1;
      line(c,at-half,y+h+16,at+half,y+h+16,c.fillStyle);
      c.fillText(q,at,y+h+25);
    }
  } else {
    const ticks=sweep ? ['0','π/2','π','3π/2','2π'] : ['0','¼','½','¾','1'];
    ticks.forEach((label,i)=>{
      const at=x+i*span/4;
      line(c,at,y+h,at,y+h+4,ink.text); c.fillText(label,at,y+h+17);
    });
    if (sweep) { c.fillStyle=ink.selected; c.fillText('θ',x+w-12,y+h+17); }
  }
}

export function renderSites(canvas,width,height,solver,phase,modulation) {
  const {c,ink}=frame(canvas,width,height), box=chartBox(width,height);
  const extent=Math.max(.2,modulation*1.14);
  const Y=energyGrid(c,ink,box,-extent,extent);
  const {x,w,h,y}=box;
  const side=Math.max(4,4*Math.floor(w/128));
  const step=w/(2*side+2);
  c.textAlign='center';
  for (let n=-side;n<=side;n++) {
    const X=x+w/2+n*step, v=solver.site(n,phase);
    line(c,X,Y(0),X,Y(v),ink.site,1.5);
    c.beginPath(); c.arc(X,Y(v),3,0,Math.PI*2); c.fillStyle=ink.site; c.fill();
    if (!(n%4)) {
      c.fillStyle=ink.text;
      c.fillText(String(n).replace('-','−'),X,y+h+16);
    }
  }
}

// Draw an immediate preview, then fill a finer grid in short cancellable
// batches. The two halves are reflections since ρ and 1 − ρ have the same
// union over phases. Changing θ or the highlighted ρ reuses this grid.
export function butterfly(solver, publish) {
  const preview=60, resolution=480, data=[];
  for (let p=0;p<=preview/2;p++) data[p]=data[preview-p]=solver.butterfly(p,preview);
  publish(data);
  const fine=[];
  let i=0;
  function refine() {
    const then=performance.now();
    do {
      fine[i]=fine[resolution-i]=solver.butterfly(i,resolution);
      i++;
    } while (i<=resolution/2 && performance.now()-then<7);
    if (i<=resolution/2) handle=setTimeout(refine,0);
    else publish(fine);
  }
  let handle=setTimeout(refine,70);
  return ()=>clearTimeout(handle);
}
