<script>
  import { devicePixelRatio } from 'svelte/reactivity/window';
  import MathPlotLabel from './MathPlotLabel.svelte';
  let { axes } = $props();
  let group = $state(), grid = $state.raw(null);
  const headed = $derived([axes.x,axes.y,axes.z].some(axis=>axis?.visible && axis.headed));

  $effect(()=>{
    if (!group || !headed) return;
    const svg=group.ownerSVGElement, root=svg.getRootNode();
    const displayRatio=devicePixelRatio.current;
    let pending=0;
    function measure() {
      const ratio=window.devicePixelRatio || displayRatio;
      const m=group.getScreenCTM();
      if (!m || m.b || m.c || !m.a || !m.d) { grid=null; return; }
      const box=svg.getBoundingClientRect();
      // The SVG viewport is painted at its pixel-rounded layout origin. Keep
      // any viewBox offset and scale when locating its device-pixel grid.
      grid={sx:m.a*ratio, sy:m.d*ratio,
        ox:(m.e-box.left+Math.round(box.left))*ratio,
        oy:(m.f-box.top+Math.round(box.top))*ratio};
    }
    function schedule() {
      if (!pending) pending=requestAnimationFrame(()=>{pending=0;measure();});
    }
    const observer=new ResizeObserver(schedule);
    observer.observe(svg);
    observer.observe(document.body);
    // The solver can update the viewBox after the outer SVG has already resized.
    const viewBox=new MutationObserver(measure);
    viewBox.observe(svg,{attributes:true,attributeFilter:['viewBox']});
    root.addEventListener('scroll',schedule,true);
    window.addEventListener('scroll',schedule,true);
    window.addEventListener('resize',schedule);
    measure();
    return ()=>{
      observer.disconnect();
      viewBox.disconnect();
      root.removeEventListener('scroll',schedule,true);
      window.removeEventListener('scroll',schedule,true);
      window.removeEventListener('resize',schedule);
      cancelAnimationFrame(pending);
    };
  });

  function pixelOffset(value, scale, origin) {
    const centre=value*scale+origin;
    // An odd-width stroke has a central pixel, an even-width one a central pixel boundary.
    const phase=(Math.round(Math.abs(scale))%2)/2;
    return (Math.round(centre-phase)+phase-centre)/scale;
  }
  function align(line,grid) {
    if (!grid) return;
    if (line.y1===line.y2) return 'translate(0 '+pixelOffset(line.y1,grid.sy,grid.oy)+')';
    if (line.x1===line.x2) return 'translate('+pixelOffset(line.x1,grid.sx,grid.ox)+' 0)';
  }
</script>

<g bind:this={group} class="axes" style:font={axes.font}>
  {#each [axes.x, axes.y, axes.z] as axis, i}
    {#if axis?.visible}
      {@const shaft = axis.shaft}
      <g data-axis={['x','y','z'][i]} transform={axis.headed ? align(shaft,grid) : undefined}>
        <line class="shaft" x1={shaft.x1} y1={shaft.y1} x2={axis.stem.x2} y2={axis.stem.y2}/>
        {#each axis.ticks as tick}
          <line x1={tick.x1} y1={tick.y1} x2={tick.x2} y2={tick.y2}/>
        {/each}
        {#if axis.headed}
          <path class="head" stroke-width={axes.headStrokeWidth} transform="translate({shaft.x2} {shaft.y2}) rotate({Math.atan2(shaft.y2-shaft.y1,shaft.x2-shaft.x1)*180/Math.PI})"
              d="M0 0 L{-axes.headLength} {axes.headHalfWidth} C{axes.headControlX} {axes.headControlY}
                 {axes.headControlX} {-axes.headControlY} {-axes.headLength} {-axes.headHalfWidth} Z"/>
        {/if}
      </g>
    {/if}
  {/each}
  {#each axes.labels as label}
    <MathPlotLabel {label}/>
  {/each}
</g>

<style>
  .axes { color: var(--schroedinger-axis, var(--schroedinger-zero, currentColor)); pointer-events: none; }
  .axes line { stroke: currentColor; stroke-width: 1; }
  .head { stroke: currentColor; stroke-linejoin: round; }
  .head { fill: currentColor; }
</style>
