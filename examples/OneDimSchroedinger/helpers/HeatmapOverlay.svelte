<script>
  import { heatmapAxes } from './build/js/solver.mjs';
  import { cellAt, heatmapLayout, wignerAt } from './heatmap.js';
  import { plotNavigation } from './plot-navigation.js';
  import PlotAxes from './PlotAxes.svelte';
  import PhaseKey from './PhaseKey.svelte';
  import { wignerPalette } from './wigner-palette.js';
  import formula from './phase-labels.tex';
  import { powerOfTen, scientificNumber } from './scientific-notation.js';

  let { scene, camera, bounds, high, wheelMode, sampleWindow, lang, words, draw, overview, resetButton } = $props();
  let svg;
  const fieldId = $props.id();
  const maskId = fieldId+'-cells';
  const outlineId = fieldId+'-marginal-outline';
  let width = $state(720), height = $state(450), footerHeight = $state(26);
  const layout = $derived(heatmapLayout(width,height,footerHeight));
  const limitNumber = $derived(new Intl.NumberFormat(lang,{maximumSignificantDigits:width<175 ? 1 : width<240 ? 2 : 3,useGrouping:false}));
  const exponent = $derived(new Intl.NumberFormat(lang,{notation:'scientific',maximumFractionDigits:1}));
  const power = $derived(width<240 && scene.colorLimit>0 && (scene.colorLimit<.1 || scene.colorLimit>=10)
    ? Math.floor(Math.log10(scene.colorLimit)) : 0);
  const formattedLimit = $derived(power ? limitNumber.format(scene.colorLimit/10**power)
    : scene.colorLimit<.01 || scene.colorLimit>=1000 ? scientificNumber(exponent,scene.colorLimit) : limitNumber.format(scene.colorLimit));
  const limit = $derived(width<240 ? formattedLimit.replace(/^0([.,])/, '$1') : formattedLimit);
  // Measure the typeset formula boxes, including the rotated label on narrow panes.
  function alignPhaseRing(corner) {
    const stage = corner.parentElement;
    const position = stage.querySelector('[data-title=position] math');
    const momentum = stage.querySelector('[data-title=momentum] math');
    function align() {
      const area = corner.getBoundingClientRect();
      if (!area.width || !area.height) return;
      const top = (position.getBoundingClientRect().top - area.top) / area.height;
      const right = (area.right - momentum.getBoundingClientRect().right) / area.width;
      corner.style.setProperty('--ring-top', 100 * top + 'cqb');
      corner.style.setProperty('--ring-right', 100 * right + 'cqi');
    }
    const observer = new ResizeObserver(align);
    for (const element of [corner, position, momentum]) observer.observe(element);
    align();
    return {destroy: () => observer.disconnect()};
  }
  let pointer = $state.raw(null);
  const xmin = $derived(bounds.xmin), xmax = $derived(bounds.xmax);
  const ymin = $derived(bounds.ymin), ymax = $derived(bounds.ymax);
  const view = $derived({xmin, xmax, ymin, ymax, axes: heatmapAxes(xmin,xmax,ymin,ymax,layout.area,lang)});
  const contours = $derived(bounds.contours);
  const paths = $derived(contours.map(c => ({number:c.number,gray:Math.round(255*c.opacity),
    d:c.paths.map(segment => 'M'+segment.join(' ')).join(' ')})).reverse());

  // Axis geometry changes with the viewport. A new coherent-state frame only repaints the field.
  $effect(() => { if (scene) draw(layout, view); });
  export function resetView() { camera.resetWindow(); sampleWindow(); }
  const navigation = {
    navigate(u, v, du, dv, scale) { camera.navigate(u, v, du, dv, scale); sampleWindow(); },
    resetWindow:resetView,
    resize(w, h) { if (w >= 80 && h >= 55) { width=w; height=h; } },
    probe(p) { pointer = p; }
  };

  const a = $derived(layout.area), top = $derived(layout.position), right = $derived(layout.momentum);
  const corner = $derived(layout.corner);
  const reading = $derived.by(() => {
    if (!pointer || !svg) return null;
    const box = svg.getBoundingClientRect();
    const left = (pointer.x - box.left) * a.canvasWidth / box.width;
    const top = (pointer.y - box.top) * a.canvasHeight / box.height;
    if (left < a.left || left > a.right || top < a.top || top > a.bottom) return null;
    // DOM/SVG transforms can move the zero axis by a few millionths of a CSS pixel.
    const coordinate = (lo, hi, t) => {
      const value = lo + t*(hi-lo);
      return lo <= 0 && hi >= 0 && Math.abs(value) < (hi-lo)*1e-7 ? 0 : value;
    };
    const x = coordinate(view.xmin, view.xmax, (left-a.left)/a.width);
    const k = coordinate(view.ymin, view.ymax, (a.bottom-top)/a.height);
    const cell = cellAt(contours,x,k,a.width/(xmax-xmin),a.height/(ymax-ymin));
    return { x, k, cell, left, top };
  });
  const density = $derived(reading && wignerAt(scene,reading.x,reading.k));
  const decimals = $derived(new Intl.NumberFormat(lang, { maximumSignificantDigits: 5 }));
  const scientific = $derived(new Intl.NumberFormat(lang, { notation: 'scientific', maximumSignificantDigits: 4 }));
  function format(n) {
    return n && (Math.abs(n) < .0001 || Math.abs(n) >= 1e5) ? scientificNumber(scientific,n) : decimals.format(n);
  }
</script>

{#snippet marginalLabel(name, plot, label)}
  {@const horizontal = name === 'position'}
  <div class="marginal-label" style:left={plot.left+'px'} style:top={(horizontal ? plot.top : (plot.top+plot.bottom)/2)+'px'}
       style:width={(plot.right-plot.left)*(horizontal ? .5 : 1)+'px'} style:height={(plot.bottom-plot.top)*(horizontal ? 1 : .5)+'px'}>
    <span class="formula" data-title={name} style:filter={'url(#'+outlineId+')'}>{@html label}</span>
  </div>
{/snippet}

<!-- svelte-ignore a11y_no_noninteractive_tabindex (the focused plot handles pan, zoom and Home) -->
<svg bind:this={svg} use:plotNavigation={navigation} data-wheel={wheelMode} tabindex="0" role="application"
     aria-label={words.heatmap} aria-describedby="heat-help" viewBox="0 0 {a.canvasWidth} {a.canvasHeight}">
  <desc id="heat-help">{words.navigate}</desc>
  <defs>
    <clipPath id={fieldId}><rect x={a.left} y={a.top} width={a.width} height={a.height}/></clipPath>
    <!-- Outline the composed MathML, including its stretched Fourier hat. -->
    <filter id={outlineId} x="-20%" y="-30%" width="140%" height="160%" color-interpolation-filters="sRGB">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1"/>
      <feGaussianBlur stdDeviation=".6"/>
      <feComponentTransfer result="edge"><feFuncA type="linear" slope="2.5" intercept="-.15"/></feComponentTransfer>
      <feFlood flood-color="var(--axis-halo)"/>
      <feComposite in2="edge" operator="in"/>
      <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <!-- A shared wall or unresolved Coulomb tail takes the strongest stroke once. -->
    <mask id={maskId} maskUnits="userSpaceOnUse" x={a.left} y={a.top} width={a.width} height={a.height}
          style="mask-type:luminance" color-interpolation="sRGB">
      <g class="cell-lines" transform="translate({a.left} {a.bottom}) scale({a.width/(xmax-xmin)} {-a.height/(ymax-ymin)}) translate({-xmin} {-ymin})">
        {#each paths as path (path.number)}
          <path data-cell={path.number} d={path.d} stroke={'rgb('+[path.gray,path.gray,path.gray].join(' ')+')'} vector-effect="non-scaling-stroke"/>
        {/each}
      </g>
    </mask>
  </defs>
  {#if bounds.hasBoundStates}
    <rect class="planck-cells" x={a.left} y={a.top} width={a.width} height={a.height}
          mask={'url(#'+maskId+')'} aria-label={words.planckOrbits+' n·h'}/>
  {/if}
  <rect class="border" x={a.left} y={a.top} width={a.width} height={a.height}/>
  <line class="border" data-marginal="position" x1={top.left} x2={top.right} y1={top.bottom} y2={top.bottom}/>
  <line class="border" data-marginal="momentum" x1={right.left} x2={right.left} y1={right.top} y2={right.bottom}/>
  <PlotAxes axes={view.axes}/>
  <g class="opposite-ticks" aria-hidden="true">
    {#each view.axes.x.ticks as tick}
      <line x1={tick.x1} x2={tick.x1} y1={a.top} y2={a.top + tick.y2 - tick.y1}/>
    {/each}
    {#each view.axes.y.ticks as tick}
      <line x1={a.right} x2={a.right + tick.x2 - tick.x1} y1={tick.y1} y2={tick.y1}/>
    {/each}
  </g>
</svg>
<div class="formula y" style:left="14px" style:top={(a.top+a.bottom)/2+'px'}>{@html formula.wavenumber}</div>
{@render marginalLabel('position',top,formula.marginalX)}
{@render marginalLabel('momentum',right,formula.marginalK)}
<div class="heatmap-keys" class:overview bind:clientHeight={footerHeight} style:--axis-center={(a.left+a.right)/2+'px'}>
  {#if bounds.hasBoundStates}
    <span class="planck-key" title={words.planckOrbits+' n·h'}>
      <i aria-hidden="true"></i><span>{words.planckOrbits} {@html formula.cellArea}</span>
    </span>
  {/if}
  <span class="formula x">{@html formula.position}</span>
  <span class="ramp" role="group" aria-label={words.sign} title={'±'+decimals.format(scene.colorLimit)}>
    {#if power}<small class="factor">{@html powerOfTen(power)}</small>{/if}
    <span>−{@html limit}</span><span>0</span><span>+{@html limit}</span>
    <i style:background-image={wignerPalette(high).gradient}></i>
  </span>
  <div class="view-actions" class:compact={width<360}>{@render resetButton()}</div>
</div>
<div class="phase-corner" use:alignPhaseRing style:left={corner.left+'px'} style:width={corner.right-corner.left+'px'}
     style:top={corner.top+'px'} style:height={corner.bottom-corner.top+'px'}>
  <PhaseKey label={words.phase}/>
</div>
{#if reading}
  <div class="probe" class:west={reading.left>a.canvasWidth/2} class:north={reading.top>a.canvasHeight/2}
       style:left={reading.left+'px'} style:top={reading.top+'px'}>
    <span>{@html formula.x} = <data value={reading.x}>{@html format(reading.x)}</data>&nbsp;{@html formula.angstrom}</span>
    <span>{@html formula.k} = <data value={reading.k}>{@html format(reading.k)}</data>&nbsp;{@html formula.inverseAngstrom}</span>
    {#if density !== null}
      <strong>{@html formula.wigner} = <data value={density}>{@html format(density)}</data></strong>
    {:else}<span>{words.outside}</span>{/if}
    {#if reading.cell}
      <span data-bound-state={reading.cell.number}>{@html formula.cellIndex} = {reading.cell.number},
        {@html formula.cellEigenEnergy} = {@html format(reading.cell.eigenEnergy)}&nbsp;{@html formula.electronvolt}</span>
    {/if}
  </div>
{/if}

<style>
  .cell-lines{fill:none;stroke-width:1.25;stroke-linejoin:round}
  .planck-cells{fill:var(--planck-ink);pointer-events:none}
  svg{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:crosshair;--schroedinger-axis:currentColor}
  svg:active{cursor:grabbing}
  svg:focus-visible{outline:2px solid #347ba0;outline-offset:-2px}
  .opposite-ticks{stroke:var(--schroedinger-axis);stroke-width:1;pointer-events:none}
  .border{fill:none;stroke:#9ba6af;stroke-width:1}
  .formula{pointer-events:none;white-space:nowrap}
  .x,.y{font-size:15px}
  .x{grid-area:1/1;justify-self:end;transform:translateX(50%)}
  .y{position:absolute;transform:translate(-50%,-50%) rotate(-90deg)}
  .formula :global(math),.probe :global(math){font-family:"STIX Two Math Web","STIX Two Math","Cambria Math",math}
  .marginal-label{position:absolute;display:grid;grid:100% / 100%;place-items:center;container:marginal / size;pointer-events:none;
    font-size:clamp(20px,4.6cqi,26px)}
  .marginal-label .formula{display:flex;font-size:min(1em,34cqw,76cqh)}
  @container marginal (max-width:56px) and (orientation:portrait){
    .marginal-label [data-title=momentum]{rotate:-90deg;font-size:min(1em,76cqw,34cqh)}
  }
  .heatmap-keys{position:absolute;inset:auto 0 0;display:grid;grid-template-columns:var(--axis-center) minmax(0,1fr) max-content;
    align-items:center;padding-block:2px 3px;color:var(--plot-text);background:transparent}
  .planck-key{grid-area:1/1;justify-self:start;display:flex;align-items:center;gap:.3em;max-width:calc(100% - 1.15rem);
    box-sizing:border-box;padding-inline-start:4px;font:clamp(9px,2.4cqi,13px)/1.1 system-ui}
  .planck-key i{flex:none;width:1em;border-top:1.25px solid var(--planck-ink)}
  .planck-key :global(math){font-family:"STIX Two Math Web","STIX Two Math",math;white-space:nowrap}
  .ramp{grid-area:1/2;justify-self:center;display:grid;grid-template-columns:1fr auto 1fr;min-width:min-content;gap:2px .15em;
    width:min(clamp(3.2rem,22cqi,7rem),calc(100% - .94rem));margin-inline-start:.94rem;
    font:normal clamp(8px,2.1cqi,11px)/1 system-ui;font-variant-numeric:tabular-nums;white-space:nowrap}
  .ramp i{grid-column:1/-1;box-sizing:border-box;height:.58em;border:1px solid #8889}
  .factor{grid-column:1/-1;justify-self:center;font-size:inherit}
  .ramp span:last-of-type{justify-self:end}
  .phase-corner{position:absolute;container-type:size;pointer-events:none}
  .view-actions{grid-area:1/3;display:flex;align-items:center;gap:.3rem;margin-inline:3px}
  .overview .view-actions :global(.reset:disabled){visibility:hidden}
  .view-actions.compact :global(button){box-sizing:border-box;display:grid;place-items:center;min-width:24px;height:24px;line-height:1;padding:0 2px}
  .view-actions.compact :global(button span){display:none}
  .view-actions.compact :global(.reset)::before{content:'↺';font-size:1.1rem}
  .probe{position:absolute;pointer-events:none;z-index:2;display:grid;gap:2px;white-space:nowrap;background:var(--axis-halo);color:inherit;
    border:1px solid #aebac3;border-radius:.25rem;padding:5px 8px;box-shadow:0 2px 6px #21334422;
    font:12px/1.3 system-ui,sans-serif;font-variant-numeric:tabular-nums;--dx:10px;--dy:10px;transform:translate(var(--dx),var(--dy))}
  .probe.west{--dx:calc(-100% - 10px)}.probe.north{--dy:calc(-100% - 10px)}
  .probe strong{font-weight:550}
</style>
