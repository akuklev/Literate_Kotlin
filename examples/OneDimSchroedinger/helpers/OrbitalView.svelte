<script>
  import { onMount } from 'svelte';
  import { cloudRenderer } from './orbital-cloud.js';
  import { spatialAxes } from './spatial-camera.js';
  import PlotAxes from './PlotAxes.svelte';
  import PhaseKey from './PhaseKey.svelte';
  import math from './orbital-labels.tex';

  let { words, lang, stageSize, reveal, options, field, frames, progress, dimensions, radial } = $props();
  let canvas, renderer=$state.raw(), view=$state.raw(), error=$state(false), outside=$state(false);
  onMount(() => {
    renderer=cloudRenderer(canvas,{radial,stageSize,reveal,view:v => view=v,outside:v => outside=v});
    error=!renderer;
    return () => renderer?.destroy();
  });
  $effect(() => { renderer?.update(field,options); });
  $effect(() => {
    const target=renderer;
    if (target) return frames.subscribe(frame => target.clock(frame));
  });
  const labels = $derived(view?.split ? [words.incidentWave,options.complementary ? words.complementary : words.scattered] : ['']);
  const projection = $derived.by(() => {
    if (!view || !field) return null;
    const {ww,hh,unit,offset} = view;
    const right=dimensions===2 ? [1,0,0] : view.right;
    const up=dimensions===2 ? [0,1,0] : view.up;
    const pixels=unit/field.radius;
    const centre=[ww*(.5+offset[0]),hh*(.5-offset[1])];
    const project=(x,y,z=0)=>[
      centre[0]+pixels*(x*right[0]+y*right[1]+z*right[2]),
      centre[1]-pixels*(x*up[0]+y*up[1]+z*up[2])
    ];
    // Match the orthographic rays of the cloud in each of the two panes.
    const domains=['position','positionY','positionZ'].slice(0,dimensions).map((title,i)=>{
      const reach=(dimensions===2 ? (i ? hh : ww) : Math.min(ww,hh))*.47/pixels;
      return {title,lo:-reach,hi:reach,start:-reach,end:reach,headed:true};
    });
    const axes=spatialAxes({project,top:view.split ? 33 : 0},ww,hh,domains,lang,false);
    return {axes,project,centre,pixels};
  });
  const scale = $derived.by(() => {
    if (!field || !view) return null;
    const target=Math.min(view.ww*.24,96)*field.radius/view.unit;
    const unit=10**Math.floor(Math.log10(target));
    const distance=unit*(target/unit>=5 ? 5 : target/unit>=2 ? 2 : 1);
    return {text:Number(distance.toPrecision(3))+' Å',width:distance*view.unit/field.radius};
  });
  // The dashed line is the axis of the free beam. Its perpendicular from
  // the origin is b, even if the actual packet turns before reaching it.
  const guide = $derived.by(() => {
    if (!field?.impact || !projection) return null;
    const {centre:[cx,cy],project} = projection;
    const [xa,ya]=project(-.9*field.radius,field.impact);
    const [xb,yb]=project(0,field.impact);
    const x=xb-cx, y=yb-cy, len=Math.hypot(xb-xa,yb-ya);
    if (len<2 || Math.hypot(x,y)<2) return null;
    const dx=(xb-xa)/len, dy=(yb-ya)/len;
    return {x,y,x0:xa-cx,y0:ya-cy,dx,dy,showLabel:Math.abs(dx*y-dy*x)>30};
  });
</script>

<div class="stage" class:day={options.light} data-pixels={projection?.pixels} data-radius={field?.radius}>
  {#if projection && view}
    <div class="panes" class:stacked={view.stacked} class:split={view.split} class:overlay={!!field.bands}>
      {#each labels as name,i}
        <div class="pane">
          <svg class="coordinates" aria-hidden="true" viewBox="0 0 {view.ww} {view.hh}">
            <PlotAxes axes={projection.axes}/>
          </svg>
          {#if guide && i===0}
          <div class="guide" style:left={50+view.offset[0]*100+'%'} style:top={50-view.offset[1]*100+'%'}>
            <svg aria-hidden="true" width="1" height="1" overflow="visible">
                <line class="approach" x1={guide.x0} y1={guide.y0} x2={guide.x} y2={guide.y}/>
                <path class="impact" d={`M0 0 L${guide.x} ${guide.y} l${6*guide.dx} ${6*guide.dy} M0 0 l${-6*guide.dx} ${-6*guide.dy}`}/>
            </svg>
            {#if guide.showLabel}
              <span class="distance" style:left={guide.x/2+11*guide.dx+'px'} style:top={guide.y/2+11*guide.dy+'px'}>{@html math.impact}</span>
            {/if}
          </div>
          {/if}
          {#if name}<strong>{name}</strong>{/if}
        </div>
      {/each}
    </div>
  {/if}
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <canvas bind:this={canvas} data-wheel="auto" tabindex="0"
    aria-label={words.density+'. '+(dimensions===3 ? words.rotate : words.navigate)} class:ready={!!field}></canvas>
  {#if error}
    <p role="alert">{words.webgl}</p>
  {:else if !field}
    <div role="status">{words.preparing}<progress value={progress} max="1"></progress></div>
  {:else}
    {#if options.palette===1}
      <div class="ring"><PhaseKey label={words.phase}/></div>
    {:else if options.palette===2}
      <div class="signs" title={words.sign}>
        <span>{@html math.positive}</span>
        <span>{@html math.negative}</span>
      </div>
    {/if}
    {#if scale && !field.bands}
      <div class="bar"><span>{scale.text}</span><i style:width={scale.width+'px'}></i></div>
    {/if}
    {#if outside && field.bands>1 && !options.separate}
      <span class="outside" role="status">{words.gone}</span>
    {/if}
    {#if view?.moved}<button type="button" onclick={() => renderer.reset()}>{words.reset}</button>{/if}
  {/if}
</div>

<style>
  .stage{--axis-halo:#171b26;container:orbital / inline-size;position:relative;display:grid;place-items:center;overflow:hidden;isolation:isolate;
    background:linear-gradient(180deg,color-mix(in srgb,var(--schroedinger-paper,#303442),black 48%),
      color-mix(in srgb,var(--schroedinger-paper,#303442),black 36%) 64%,var(--surface,#304257));color:#eef2fa}
  .stage.day{--axis-halo:white;background:linear-gradient(#fff 0%,#fdfeff 48%,#f0f7fd 69%,#d1dbe5);color:#18202a}
  canvas,.panes{position:absolute;inset:0;width:100%;height:100%}
  canvas{opacity:0;cursor:grab;outline-offset:-3px}
  canvas.ready{opacity:1}
  canvas:focus-visible,button:focus-visible{outline:2px solid var(--accent,#4284b1)}
  canvas:active{cursor:grabbing}
  .panes{display:grid;grid-template-columns:1fr;pointer-events:none}
  .panes.overlay{z-index:1}
  .overlay~:is(button,.ring,.bar,.signs,.outside){z-index:2}
  .panes.split:not(.stacked){grid-template-columns:1fr 1fr}
  .panes.stacked{grid-template-rows:1fr 1fr}
  .pane{position:relative;overflow:hidden}
  .split .pane+.pane{border-left:1px solid var(--schroedinger-border,#a5b4bc)}
  .stacked .pane+.pane{border-left:none;border-top:1px solid var(--schroedinger-border,#a5b4bc)}
  .coordinates{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .coordinates :global(.axes > g){filter:drop-shadow(0 0 1px var(--axis-halo))}
  .guide,.guide span,.guide svg{position:absolute}
  .guide span{transform:translate(-50%,-50%);font-size:1.04rem}
  .guide svg{overflow:visible}
  .approach{stroke:currentColor;stroke-width:1.2;stroke-dasharray:4 5;opacity:.72}
  .impact{stroke:currentColor;fill:none;stroke-width:1.15;opacity:.75}
  .guide .distance{font-size:.98rem;opacity:1;text-shadow:0 0 2px var(--schroedinger-paper,Canvas),
    0 0 3px var(--schroedinger-paper,Canvas),0 0 4px var(--schroedinger-paper,Canvas)}
  .ring,.bar,.signs,strong{position:absolute;pointer-events:none}
  .ring{top:.25rem;right:.25rem;width:5.7rem;height:5.2rem;container-type:size;--ring-top:1.24rem;--ring-right:1.08rem}
  .signs{top:.75rem;right:.9rem;display:grid;gap:.22rem}
  .signs span{display:flex;align-items:center;gap:.3rem}
  .signs span::before{content:'';display:block;width:.68rem;height:.68rem;border-radius:50%;
    background:#f6c347;box-shadow:inset 0 0 0 1px #0001}
  .signs span+span::before{background:#7d9ca8}
  .day .signs span+span::before{background:#39494d}
  strong{left:.75rem;top:.7rem;font-weight:550;font-size:.81rem}
  /* Narrow panes need the full top edge for the translated wave names. */
  @container orbital (width < 35rem) {
    .panes.split:not(.stacked) ~ :is(.ring,.signs){top:auto;bottom:.55rem}
    .panes.split:not(.stacked) ~ :is(.ring,.signs) ~ button{right:50%;transform:translateX(50%)}
  }
  .bar{display:grid;place-items:center;bottom:.85rem;left:1.1rem;font:500 .79rem/1.5 system-ui,sans-serif}
  .bar i{display:block;height:.28rem;border:1.5px solid currentColor;border-top:none}
  .bar span,.signs,.ring,strong{text-shadow:0 0 2px var(--schroedinger-paper,Canvas)}
  button{position:absolute;bottom:.6rem;right:.8rem;background:var(--field,Canvas);color:inherit;
    border:1px solid var(--rule,GrayText);border-radius:.25rem;cursor:pointer;padding:.2rem .55rem;
    font:.81rem/1.35 system-ui,sans-serif}
  [role=status]{display:grid;gap:.5rem;place-items:center}
  .outside{position:absolute;bottom:2.8rem;pointer-events:none;color:inherit;font-size:.86rem}
  progress{accent-color:var(--accent)}
  [role=alert]{padding:1rem;text-align:center}
</style>
