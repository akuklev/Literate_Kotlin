export function plotNavigation(element, port) {
  const events = new AbortController();
  let primary, safariScale = 0, safariTurn = 0, pressed, hovering;
  let lastSwipeTime = -Infinity, turning = false;
  const handled = new WeakSet();
  let hover = { u: 0.5, v: 0.5 };
  let lastWheelTime = -Infinity, smoothScroll = false;
  const resize = new ResizeObserver(([entry]) => {
    port.resize?.(entry.contentRect.width, entry.contentRect.height);
  });
  resize.observe(element);
  // A clipPath has no painted bounds in some versions of WebKit.
  function plotBox() {
    const rect = element.querySelector('clipPath rect');
    return { x:rect.x.baseVal.value, y:rect.y.baseVal.value,
      width:rect.width.baseVal.value, height:rect.height.baseVal.value };
  }
  function screenRect() {
    if (port.screenRect) return port.screenRect();
    const box = plotBox(), m = element.getScreenCTM();
    return { left: m.e + box.x*m.a, top: m.f + box.y*m.d, width: box.width*m.a, height: box.height*m.d };
  }
  function position(e) {
    if (!port.screenRect) {
      const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(element.getScreenCTM().inverse());
      const box = plotBox();
      return {u:(p.x-box.x)/box.width, v:(box.y+box.height-p.y)/box.height, x:e.clientX, y:e.clientY};
    }
    const box = screenRect();
    return { u:(e.clientX-box.left)/box.width, v:1-(e.clientY-box.top)/box.height, x:e.clientX, y:e.clientY };
  }
  const inside = p => p.u >= 0 && p.u <= 1 && p.v >= 0 && p.v <= 1;
  const world = p => [port.xmin + p.u * (port.xmax - port.xmin), port.ymin + p.v * (port.ymax - port.ymin)];
  function down(e) {
    if (e.type === 'mousedown' && (primary || e.sourceCapabilities?.firesTouchEvents)) return;
    const middlePan = e.button === 1 && port.rotate;
    if (primary) {
      if (primary.touch) primary.moved = true;
      return;
    }
    if ((e.button !== 0 && !middlePan) || e.isPrimary === false) return;
    if (middlePan) e.preventDefault();
    const p = position(e);
    const handle = port.directManipulation ? null : e.target.closest('[data-handle]');
    if (!inside(p) && !handle) return;
    if (e.pointerId != null) {
      // Capture may be refused if a native trackpad gesture already took over.
      try { element.setPointerCapture(e.pointerId); } catch { /* use the window listeners below */ }
    }
    primary = { pointerId:e.pointerId, touch:e.pointerType === 'touch', start:p, last:p, moved:false,
      direct:port.directManipulation && !e.altKey,
      zoom: e.altKey && !handle, rotate: port.rotate && !e.shiftKey && !middlePan, id: handle?.dataset.handle,
      insert: e.target.dataset.role === 'potential' && port.potential?.kind === 'freehand' };
    hover = p;
    if (!primary.touch) {
      // Pinching can target the shadow host, a sibling overlay, or the document.
      // Only the plot where the button went down owns this drag.
      pressed = new AbortController();
      const options = {capture:true, passive:false, signal:pressed.signal};
      for (const [type,fn] of Object.entries({wheel, gesturestart:nativeGesture,
        gesturechange:nativeGesture, gestureend:nativeGesture, pointerup:finish,
        pointercancel:finish, mouseup:finish, pointermove:move})) {
        window.addEventListener(type,fn,options);
      }
    }
    if (handle) handle.focus();
    else element.focus({preventScroll:true});
  }
  function move(e) {
    if (handled.has(e)) return;
    handled.add(e);
    const p = position(e);
    hover = p;
    if (e.pointerType !== 'touch') port.probe?.(inside(p) ? p : null);
    if (!primary || (primary.pointerId != null && primary.pointerId !== e.pointerId)) return;
    // macOS may send a transient zero button mask during a pinch. End a drag
    // on the actual up/cancel event, never on a synthetic move from the OS.
    if ((!e.buttons && !primary.touch) || safariScale) return;
    if (!primary.moved && Math.hypot(p.x-primary.start.x, p.y-primary.start.y) < 4) return;
    const from = primary.last;
    primary.last = p;
    primary.moved = true;
    if (primary.direct) {
      if (!primary.navigating) port.scrub?.(p.u);
      return;
    }
    if (primary.touch && !primary.id) return;
    if (primary.id) port.move(primary.id, ...world(p));
    else if (primary.zoom || e.altKey)
      port.navigate(primary.start.u, primary.start.v, 0, 0, Math.exp(Math.max(-2,Math.min(2,(p.y-from.y)*.009))));
    else if (primary.rotate) port.rotate(p.x-from.x, p.y-from.y);
    else port.navigate(from.u, from.v, p.u-from.u, p.v-from.v, 1);
  }
  function release() {
    const id = primary?.pointerId;
    primary = null;
    pressed?.abort();
    pressed = null;
    safariScale = safariTurn = 0;
    lastWheelTime = -Infinity;
    if (id !== undefined && element.hasPointerCapture(id)) element.releasePointerCapture(id);
  }
  function finish(e) {
    if (!primary || (e.type !== 'mouseup' && primary.pointerId != null && primary.pointerId !== e.pointerId)) return;
    if ((e.type === 'pointerup' || e.type === 'mouseup') && !primary.moved && !primary.id) {
      const p = position(e);
      if (inside(p) && primary.direct && port.scrub) port.scrub(p.u);
      else if (inside(p) && (primary.insert || port.pick)) {
        const [x,y] = world(p);
        if (primary.insert) port.potential.insert(x,y);
        else port.pick?.(y);
      }
    }
    release();
  }
  // WebKit gesture events and some trackpad wheels omit the button mask.
  const held = e => (e.buttons & 7) || (primary && !primary.touch);
  function anchor(e) {
    const p = Number.isFinite(e.clientX) && Number.isFinite(e.clientY) ? position(e) : null;
    if (p && (e.clientX || e.clientY) && inside(p)) return p;
    if (primary && !primary.touch) return inside(primary.last) ? primary.last : primary.start;
    return (e.clientX || e.clientY) && p ? p : hover;
  }
  function wheel(e) {
    if (handled.has(e)) return;
    const p = anchor(e);
    if (!inside(p)) return;
    const pinch = e.ctrlKey && e.deltaMode === 0;
    // Chromium exposes a trackpad pinch as Ctrl+wheel. A horizontal
    // two-finger swipe rotates 3D views even on browsers without twist events.
    // Lock the direction for a scroll burst so a diagonal page scroll stays
    // with the page, including its momentum tail.
    if (!held(e) && !pinch) {
      if (!port.rotate || e.deltaMode !== 0 || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.timeStamp - lastSwipeTime > 180) turning = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      lastSwipeTime = e.timeStamp;
      if (!turning || !e.cancelable) return;
      handled.add(e);
      e.preventDefault();
      if (!safariScale) port.rotate(-e.deltaX, -e.deltaY);
      return;
    }
    handled.add(e);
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
    // Chromium can report both deltas in scaled pixels on high-DPI screens.
    const ticks = Math.abs(e.wheelDeltaY);
    const legacyTick = ticks === 120 || (ticks * window.devicePixelRatio === 120 && Math.abs(dy) * window.devicePixelRatio === 100);
    const fixedTick = Math.abs(dy) >= 40 && (dy % 100 === 0 || dy % 120 === 0);
    const detent = !dx && (e.deltaMode !== 0 || (!smoothScroll && (legacyTick || fixedTick)));
    const mode = element.dataset.wheel;
    const zoom = e.ctrlKey || e.altKey || (!e.shiftKey && (mode === 'zoom' || (mode === 'auto' && detent)));
    if (port.zoomOnly && !zoom) return;
    if (primary) primary.navigating = primary.moved = true; // Releasing after zoom must not select an energy.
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
    if (handled.has(e) || primary?.touch) return;
    const p = anchor(e);
    if (!safariScale && !inside(p)) return;
    if (e.type === 'gesturestart' || !safariScale) {
      safariScale = 1;
      safariTurn = 0;
    }
    handled.add(e);
    if (primary) primary.navigating = primary.moved = true;
    e.preventDefault();
    if (e.type === 'gestureend') { safariScale = safariTurn = 0; return; }
    // Both readings are cumulative since gesturestart. Apply only the increment.
    if (Number.isFinite(e.scale) && e.scale > 0 && e.scale !== safariScale) {
      port.navigate(p.u,p.v,0,0,safariScale/e.scale);
      safariScale = e.scale;
    }
    if (port.rotate && Number.isFinite(e.rotation) && e.rotation !== safariTurn) {
      const turn = ((e.rotation-safariTurn+540)%360)-180;
      port.rotate(turn*Math.PI/(180*(port.turnRate??.011)),0);
      safariTurn = e.rotation;
    }
  }
  function key(e) {
    if (e.target !== element) return;
    const pan = { ArrowLeft:[.1,0], ArrowRight:[-.1,0], ArrowUp:[0,-.1], ArrowDown:[0,.1] };
    if (e.key === 'Home') port.resetWindow();
    else if (e.key === '+' || e.key === '=' || e.key === '-') port.navigate(.5,.5,0,0,e.key === '-' ? 1.25 : .8);
    else if (port.directManipulation) return;
    else if (pan[e.key] && port.rotate && !e.shiftKey) {
      const [x,y] = pan[e.key];
      port.rotate(-120*x,-120*y);
    } else if (pan[e.key] && !port.zoomOnly) port.navigate(.5,.5,...pan[e.key],1);
    else return;
    e.preventDefault();
  }
  // Safari can send its gesture events to the document or a shadow host.
  // Limit this fallback to the plot under the trackpad pointer.
  function enter(e) {
    if (e.pointerType === 'touch' || hovering) return;
    hover = position(e);
    hovering = new AbortController();
    const host = element.getRootNode().host;
    for (const type of ['gesturestart','gesturechange','gestureend','wheel']) {
      window.addEventListener(type, event => {
        if (primary || event.composedPath().includes(element)) return;
        const target = event.composedPath()[0];
        if (target !== host && target !== document && target !== window) return;
        if (type !== 'wheel') nativeGesture(event);
        else if (event.ctrlKey) wheel(event);
      },{capture:true, passive:false, signal:hovering.signal});
    }
  }
  function leave() {
    hovering?.abort();
    hovering = null;
    if (!primary) safariScale = safariTurn = 0;
    lastSwipeTime = -Infinity;
    port.probe?.(null);
  }
  window.addEventListener('blur',()=>{release();leave()},{signal:events.signal});
  for (const [type, handler] of Object.entries({ pointerdown: down, mousedown: down, pointermove: move,
    pointerenter: enter, pointerleave: leave, pointerup: finish, pointercancel: finish, wheel, keydown:key,
    gesturestart:nativeGesture, gesturechange:nativeGesture, gestureend:nativeGesture }))
    element.addEventListener(type, handler, {passive:false, signal:events.signal});
  return { destroy() { release(); leave(); resize.disconnect(); events.abort(); } };
}
