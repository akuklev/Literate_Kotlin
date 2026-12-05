export function plotNavigation(element, port) {
  const events = new AbortController();
  const pointers = new Map();
  let primary, pinching = false, safariScale = 0;
  let hover = { u: 0.5, v: 0.5 };
  let lastWheelTime = -Infinity, smoothScroll = false;
  const resize = new ResizeObserver(([entry]) => {
    port.resize?.(entry.contentRect.width, entry.contentRect.height);
  });
  resize.observe(element);
  function screenRect() {
    if (port.screenRect) return port.screenRect();
    const box = element.querySelector('clipPath rect').getBBox(), m = element.getScreenCTM();
    return { left: m.e + box.x*m.a, top: m.f + box.y*m.d, width: box.width*m.a, height: box.height*m.d };
  }
  function position(e) {
    if (!port.screenRect) {
      const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(element.getScreenCTM().inverse());
      const box = element.querySelector('clipPath rect').getBBox();
      return {u:(p.x-box.x)/box.width, v:(box.y+box.height-p.y)/box.height, x:e.clientX, y:e.clientY};
    }
    const box = screenRect();
    return { u:(e.clientX-box.left)/box.width, v:1-(e.clientY-box.top)/box.height, x:e.clientX, y:e.clientY };
  }
  const inside = p => p.u >= 0 && p.u <= 1 && p.v >= 0 && p.v <= 1;
  const world = p => [port.xmin + p.u * (port.xmax - port.xmin), port.ymin + p.v * (port.ymax - port.ymin)];
  function gesture() {
    const [a, b] = pointers.values();
    return { u: (a.u+b.u)/2, v: (a.v+b.v)/2, distance: Math.hypot(a.x-b.x, a.y-b.y) };
  }
  function down(e) {
    const middlePan = e.button === 1 && port.rotate;
    if ((e.button !== 0 && !middlePan) || pointers.size >= 2) return;
    if (middlePan) e.preventDefault();
    const p = position(e);
    const handle = e.target.closest('[data-handle]');
    if (!inside(p) && !handle && !pointers.size) return;
    pointers.set(e.pointerId, p);
    element.setPointerCapture(e.pointerId);
    if (pointers.size === 2) { pinching = true; primary = null; return; }
    primary = { start: p, moved: false, rotate: port.rotate && !e.shiftKey && !middlePan, id: handle?.dataset.handle,
      insert: e.target.dataset.role === 'potential' && port.potential.kind === 'freehand' };
    if (handle) handle.focus();
    else element.focus({preventScroll:true});
  }
  function move(e) {
    const p = position(e);
    hover = p;
    if (e.pointerType !== 'touch') port.probe?.(inside(p) ? p : null);
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const old = pointers.size === 2 ? gesture() : null;
    pointers.set(e.pointerId, p);
    if (old) {
      const now = gesture();
      if (old.distance > 1 && now.distance > 1)
        port.navigate(old.u, old.v, now.u-old.u, now.v-old.v, old.distance/now.distance);
      return;
    }
    if (pinching || !primary) return;
    if (!primary.moved && Math.hypot(p.x-primary.start.x, p.y-primary.start.y) < 4) return;
    const from = primary.moved ? prev : primary.start;
    primary.moved = true;
    if (primary.id) port.move(primary.id, ...world(p));
    else if (primary.rotate) port.rotate(p.x-from.x, p.y-from.y);
    else port.navigate(from.u, from.v, p.u-from.u, p.v-from.v, 1);
  }
  function finish(e) {
    if (!pointers.has(e.pointerId)) return;
    if (e.type === 'pointerup' && primary && !primary.moved && !primary.id && !pinching) {
      const p = position(e);
      if (inside(p) && (primary.insert || port.pick)) {
        const [x,y] = world(p);
        if (primary.insert) port.potential.insert(x,y);
        else port.pick?.(y);
      }
    }
    pointers.delete(e.pointerId);
    primary = null;
    if (!pointers.size) pinching = false;
    if (element.hasPointerCapture(e.pointerId)) element.releasePointerCapture(e.pointerId);
  }
  function wheel(e) {
    const p = position(e);
    if (!inside(p)) return;
    port.probe?.(p);
    if (safariScale) { e.preventDefault(); return; }
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? element.clientHeight : 1;
    const dx = e.deltaX * unit, dy = e.deltaY * unit;
    if (!dx && !dy) return;
    if (e.timeStamp - lastWheelTime > 180) smoothScroll = false;
    lastWheelTime = e.timeStamp;
    // Keep an ongoing two-axis or fractional-pixel trackpad gesture a pan even
    // if later events in that gesture happen to look like mouse-wheel detents.
    if (!e.ctrlKey && !e.altKey && e.deltaMode === 0 && (dx || !Number.isInteger(dy)))
      smoothScroll = true;
    const legacyTick = Math.abs(e.wheelDeltaY) === 120;
    const fixedTick = Math.abs(dy) >= 40 && (dy % 100 === 0 || dy % 120 === 0);
    const detent = !dx && (e.deltaMode !== 0 || (!smoothScroll && (legacyTick || fixedTick)));
    const mode = element.dataset.wheel;
    const zoom = e.ctrlKey || e.altKey || (!e.shiftKey && (mode === 'zoom' || (mode === 'auto' && detent)));
    if (port.zoomOnly && !zoom) return;
    e.preventDefault();
    if (zoom) {
      const rate = e.ctrlKey ? 0.012 : 0.0025;
      const scale = Math.exp(Math.max(-2, Math.min(2, dy * rate)));
      port.navigate(p.u, p.v, 0, 0, scale);
    } else {
      const box = screenRect();
      const horizontal = e.shiftKey && !dx;
      port.navigate(p.u, p.v, -(horizontal ? dy : dx)/box.width, (horizontal ? 0 : dy)/box.height, 1);
    }
  }
  function nativeGesture(e) {
    if (e.type === 'gesturestart') {
      const p = Number.isFinite(e.clientX) ? position(e) : hover;
      if (!inside(p)) return;
      safariScale = 1;
    }
    if (!safariScale) return;
    e.preventDefault();
    if (e.type === 'gestureend') { safariScale = 0; return; }
    const p = Number.isFinite(e.clientX) ? position(e) : hover;
    if (e.scale > 0) { port.navigate(p.u, p.v, 0, 0, safariScale/e.scale); safariScale = e.scale; }
  }
  function key(e) {
    if (e.target !== element) return;
    const pan = { ArrowLeft:[.1,0], ArrowRight:[-.1,0], ArrowUp:[0,-.1], ArrowDown:[0,.1] };
    if (e.key === 'Home') port.resetWindow();
    else if (e.key === '+' || e.key === '=' || e.key === '-') port.navigate(.5,.5,0,0,e.key === '-' ? 1.25 : .8);
    else if (pan[e.key] && port.rotate && !e.shiftKey) {
      const [x,y] = pan[e.key];
      port.rotate(-120*x,-120*y);
    } else if (pan[e.key] && !port.zoomOnly) port.navigate(.5,.5,...pan[e.key],1);
    else return;
    e.preventDefault();
  }
  for (const [type, handler] of Object.entries({ pointerdown: down, pointermove: move,
    pointerleave: () => port.probe?.(null), pointerup: finish, pointercancel: finish, lostpointercapture: finish, wheel, keydown:key,
    gesturestart:nativeGesture, gesturechange:nativeGesture, gestureend:nativeGesture }))
    element.addEventListener(type, handler, {passive:false, signal:events.signal});
  return { destroy() { resize.disconnect(); events.abort(); } };
}
