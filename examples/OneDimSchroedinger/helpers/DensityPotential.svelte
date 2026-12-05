<script>
  import { densityTicks } from './build/js/solver.mjs';
  import MathPlotLabel from './MathPlotLabel.svelte';
  import PlotFade from './PlotFade.svelte';

  let { curve, area, view, lang } = $props();
  const clip = $props.id();
  const rail = $derived(view.axes.x.shaft.x2 + view.axes.headLength);
  const ticks = $derived(densityTicks(view.densityLo,view.densityHi,area.height,lang));
  const points = $derived.by(() => {
    const x = pos => area.left+area.width*(pos-view.xmin)/(view.xmax-view.xmin);
    return Array.from(curve.x,(pos,i) => {
      const wallTip = (i === 0 || i === curve.x.length-1) && curve.hardWalls.includes(pos);
      const py = view.energyY(curve.energy[i]);
      return x(pos)+','+(wallTip ? Math.min(view.outer.top,py) : py);
    }).join(' ');
  });
</script>

<PlotFade id={clip} {area} outer={view.outer}/>
<g class="potential-overlay" mask={'url(#'+clip+')'}>
  <polyline class="halo" {points}/>
  <polyline data-potential {points}/>
</g>
<g class="density-scale">
  {#if view.densityTop <= view.densityBottom}
    <line class="shaft" x1={rail} x2={rail} y1={view.densityTop} y2={view.densityBottom}/>
    {#each ticks as tick}
      {@const y = view.densityY(tick.value)}
      <line data-value={tick.value} x1={rail} x2={rail+tick.length} y1={y} y2={y}/>
      {#if tick.label !== null}
        <MathPlotLabel label={{axis:'density',kind:'tick',text:tick.label,anchor:'start',x:rail+10,y:y+4}}/>
      {/if}
    {/each}
    <MathPlotLabel label={{axis:'density',kind:'title',text:'density',anchor:'end',x:area.canvasWidth-5,y:Math.max(17,view.densityTop-23)}}/>
  {/if}
</g>

<style>
  .potential-overlay{color:var(--potential-ink)}
  .density-scale{color:var(--schroedinger-axis,currentColor)}
  line,polyline{stroke:currentColor;fill:none;stroke-width:1}
  polyline.halo{stroke:var(--axis-halo);stroke-width:3.25;opacity:.72}
  polyline{stroke-width:1.75;stroke-linejoin:round;stroke-dasharray:6 3}
</style>
