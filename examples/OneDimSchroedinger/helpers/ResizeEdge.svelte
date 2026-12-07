<script>
  import { onMount } from 'svelte';

  let { edge = 'bottom', label, bounds, resize, reset } = $props();
  let handle, drag = null, limits = $state({min:0,max:1,value:0});
  const horizontal = $derived(edge === 'right');
  const position = e => horizontal ? e.clientX : e.clientY;

  function measure() {
    const next = bounds();
    if (next) limits = next;
    return next;
  }
  function apply(value) {
    const range = measure();
    if (range) resize(Math.max(range.min, Math.min(range.max, value)));
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0 || drag) return;
    const range = measure();
    if (!range) return;
    drag = {id:e.pointerId, start:position(e), size:range.value};
    handle.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
  function move(e) {
    if (drag?.id === e.pointerId) apply(drag.size + position(e) - drag.start);
  }
  function finish(e) {
    if (drag?.id === e.pointerId) drag = null;
  }
  function key(e) {
    const range = measure();
    if (!range) return;
    const step = e.shiftKey ? 64 : 16;
    const keys = horizontal ? ['ArrowLeft','ArrowRight'] : ['ArrowUp','ArrowDown'];
    if (e.key === keys[0]) apply(range.value - step);
    else if (e.key === keys[1]) apply(range.value + step);
    else if (e.key === 'Home') apply(range.min);
    else if (e.key === 'End') apply(range.max);
    else if (e.key === 'Enter') reset();
    else return;
    e.preventDefault();
  }
  onMount(() => {
    const observer = new ResizeObserver(measure);
    observer.observe(handle.parentElement);
    return () => observer.disconnect();
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions (the focusable separator supports pointer and arrow-key resizing) -->
<div bind:this={handle} class="edge" class:right={horizontal} data-resize={edge} role="separator" tabindex="0"
  aria-label={label} title={label} aria-orientation={horizontal ? 'vertical' : 'horizontal'}
  aria-valuenow={Math.round(limits.value)} aria-valuemin={Math.round(limits.min)} aria-valuemax={Math.round(limits.max)}
  onfocus={measure} onpointerdown={down} onpointermove={move} onpointerup={finish}
  onpointercancel={finish} onlostpointercapture={finish} ondblclick={reset} onkeydown={key}></div>

<style>
  .edge{position:absolute;z-index:3;inset:auto 0 0;height:7px;cursor:ns-resize;touch-action:none;user-select:none}
  .edge.right{inset:0 0 0 auto;width:7px;height:auto;cursor:ew-resize}
  .edge::after{content:'';position:absolute;inset:auto 0 0;height:2px;background:var(--accent,currentColor);opacity:0}
  .edge.right::after{inset:0 0 0 auto;width:2px;height:auto}
  .edge:is(:hover,:active,:focus-visible)::after{opacity:.85}
  .edge:focus-visible{outline:2px solid var(--accent,currentColor);outline-offset:-2px}
</style>
