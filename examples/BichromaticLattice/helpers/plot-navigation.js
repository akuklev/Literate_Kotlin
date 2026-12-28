// Both charts share an energy window. A pointer's v coordinate runs up from zero.
export function plotNavigation(node,port) {
  const events=new AbortController();
  let drag, safariScale=0, hover={u:.5,v:.5};
  function position(e) {
    const b=port.screenRect();
    return {u:(e.clientX-b.left)/b.width, v:1-(e.clientY-b.top)/b.height, x:e.clientX, y:e.clientY};
  }
  const inside=p=>p.u>=0 && p.u<=1 && p.v>=0 && p.v<=1;
  function down(e) {
    if (e.pointerType==='touch' || e.button!==0 || drag) return;
    const p=position(e);
    if (!inside(p)) return;
    drag={id:e.pointerId,v:p.v};
    node.setPointerCapture(e.pointerId);
    node.focus({preventScroll:true});
  }
  function move(e) {
    const p=hover=position(e);
    if (drag?.id!==e.pointerId) {
      port.probe(inside(p) ? p : null);
      return;
    }
    if (!e.buttons) { release(); return; }
    port.navigate(p.u,drag.v,0,p.v-drag.v,1);
    drag.v=p.v;
  }
  function release() {
    const id=drag?.id;
    drag=null;
    safariScale=0;
    if (id!==undefined && node.hasPointerCapture(id)) node.releasePointerCapture(id);
  }
  function end(e) { if (drag?.id===e.pointerId) release(); }
  // Some trackpads send wheel and native gesture events without a button mask.
  function wheel(e) {
    if (!drag && !(e.buttons&7)) return;
    const p=position(e);
    if (!inside(p)) return;
    e.preventDefault();
    if (safariScale) return;
    const dy=e.deltaY*(e.deltaMode===1 ? 16 : e.deltaMode===2 ? node.clientHeight : 1);
    const ticks=Math.abs(e.wheelDeltaY), scale=window.devicePixelRatio;
    const detent=!e.deltaX && (e.deltaMode || ticks===120 || (ticks*scale===120 && Math.abs(dy)*scale===100) ||
      (Math.abs(dy)>=40 && (dy%100===0 || dy%120===0)));
    if (e.ctrlKey || e.altKey || (!e.shiftKey && detent)) {
      const rate=e.ctrlKey ? .012 : .0025;
      port.navigate(p.u,p.v,0,0,Math.exp(Math.max(-2,Math.min(2,dy*rate))));
    } else port.navigate(p.u,p.v,0,dy/port.screenRect().height,1);
  }
  function pinch(e) {
    if (!drag && !(e.buttons&7)) { safariScale=0; return; }
    const p=Number.isFinite(e.clientX) ? position(e) : hover;
    if (e.type==='gesturestart' && inside(p)) safariScale=1;
    if (!safariScale) return;
    e.preventDefault();
    if (e.type==='gestureend') safariScale=0;
    else if (e.scale>0) {
      port.navigate(p.u,p.v,0,0,safariScale/e.scale);
      safariScale=e.scale;
    }
  }
  function key(e) {
    if (e.key==='Home') port.resetWindow();
    else if (['+','=','-'].includes(e.key)) port.navigate(.5,.5,0,0,e.key==='-' ? 1.25 : .8);
    else if (['ArrowDown','ArrowUp'].includes(e.key)) port.navigate(.5,.5,0,e.key==='ArrowDown' ? .1 : -.1,1);
    else return;
    e.preventDefault();
  }
  window.addEventListener('blur',release,{signal:events.signal});
  for(const [type,fn] of Object.entries({
    pointerdown:down,pointermove:move,pointerup:end,pointercancel:end,lostpointercapture:end,
    pointerleave:()=>port.probe(null),wheel,keydown:key,gesturestart:pinch,gesturechange:pinch,gestureend:pinch
  })) node.addEventListener(type,fn,{passive:false,signal:events.signal});
  return {destroy(){events.abort();}};
}
