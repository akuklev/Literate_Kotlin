import { phaseColor } from './quantum-gl.js';

// Match the phase wheel and the four live page themes, including on Retina.
export const hue=theta=>phaseColor(theta*180/Math.PI);
export function canvasFrame(el) {
  const {width:w,height:h}=el.getBoundingClientRect();
  const scale=Math.min(3,devicePixelRatio||1);
  const W=Math.max(1,Math.round(w*scale)), H=Math.max(1,Math.round(h*scale));
  if (el.width!==W) el.width=W;
  if (el.height!==H) el.height=H;
  const c=el.getContext('2d');
  c.setTransform(W/(w||1),0,0,H/(h||1),0,0);
  c.clearRect(0,0,w,h);
  c.globalAlpha=1;
  c.lineJoin=c.lineCap='round';
  return {c,w,h,scale};
}
export function palette(el) {
  const style=getComputedStyle(el);
  const color=(key,fallback)=>style.getPropertyValue('--'+key).trim()||fallback;
  return {ink:color('text','#192d39'),quiet:color('muted','#4b626f'),grid:color('schroedinger-grid','#dce2e5'),
    rule:color('schroedinger-border','#9babb8'),paper:color('surface','#f6f7fa'),field:color('field','#fff'),
    accent:color('accent','#20658f')};
}

export function line(c,x,y,u,v,color,width=1,dash=[]) {
  c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
  c.strokeStyle=color; c.lineWidth=width; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
}
export function dot(c,x,y,r,fill,edge,width=1.5,diamond=false) {
  c.beginPath();
  if (diamond) {
    c.moveTo(x-r,y); c.lineTo(x,y-r); c.lineTo(x+r,y); c.lineTo(x,y+r); c.closePath();
  } else c.arc(x,y,r,0,2*Math.PI);
  c.fillStyle=fill; c.fill();
  if (edge) {c.strokeStyle=edge; c.lineWidth=width; c.stroke();}
}
export function label(c,text,x,y,align,color,size=12,weight=450) {
  c.font=weight+' '+size+'px system-ui, sans-serif';
  c.textAlign=align; c.textBaseline='middle'; c.fillStyle=color;
  c.fillText(text,x,y);
}
export function stepFor(length,ticks) {
  const rough=Math.max(1e-14,length/ticks);
  const base=10**Math.floor(Math.log10(rough));
  return Math.ceil(rough/base)>5 ? 10*base : Math.ceil(rough/base)>2 ? 5*base : Math.ceil(rough/base)*base;
}
export function short(x,precision=3) {
  return String(+x.toPrecision(precision)).replace('-', '−');
}
export function plotResize(el,render) {
  // Allocate the backing store after layout, outside the resize notification.
  let frame=0;
  const schedule=()=>{
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(render);
  };
  const resize=new ResizeObserver(schedule);
  resize.observe(el);
  const theme=new MutationObserver(schedule);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style','class']});
  return {destroy(){cancelAnimationFrame(frame);resize.disconnect();theme.disconnect();}};
}
