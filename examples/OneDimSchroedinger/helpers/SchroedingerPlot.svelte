<script>
  import { waveInkCss } from './wave-inks.js';
  import PlotAxes from './PlotAxes.svelte';
  import ResizeEdge from './ResizeEdge.svelte';
  import { quantumWords } from './quantum-words.js';
  import PlotFade from './PlotFade.svelte';
  import CurveKey from './CurveKey.svelte';
  import pens from './build/pens.json';
  import { plotNavigation } from './plot-navigation.js';
  import { stateNotes } from './state-notes.js';
  let { frames, interact, selection } = $props();
  const notes = $derived(stateNotes($selection.lang));
  let menu, pending, navigationButton;
  let navigationOpen = $state(false);
  let wheelMode = $state("auto");
  const words = $derived.by(() => { if ($frames) return interact.words; });

  const area = $derived($frames.area);
  const axes = $derived($frames.axes);
  const sizing = $derived(quantumWords[$selection.lang] ?? quantumWords.en);
  let svg, originalWidth, requestedHeight = $state(null);
  function heightBounds() {
    return svg && {value:svg.clientHeight, min:150, max:Math.max(800, 2 * innerHeight)};
  }
  function widthBounds() {
    if (!svg) return;
    const host = svg.getRootNode().host;
    const split = host.closest('[data-stationary-layout]');
    const parent = split ?? host.parentElement;
    if (!parent) return;
    const style = getComputedStyle(parent);
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const available = parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    const sidebar = split ? Number(style.getPropertyValue('--sidebar-rem')) * rem : 0;
    const max = Math.max(0, available - sidebar);
    return {value:host.getBoundingClientRect().width, min:Math.min(20 * rem,max), max, available, host, split};
  }
  function setWidth(width) {
    const {host, split, available} = widthBounds();
    const style = (split ?? host).style;
    const name = split ? '--stationary-column' : 'width';
    originalWidth ??= {style, name, value:style.getPropertyValue(name), priority:style.getPropertyPriority(name)};
    const fraction = (100 * width / available) + '%';
    if (split) split.style.setProperty('--stationary-column',
      'clamp(min(20rem,100%), '+fraction+', calc(100% - var(--sidebar-rem) * 1rem))');
    else host.style.width = 'clamp(min(20rem,100%), '+fraction+', 100%)';
  }
  function resetWidth() {
    if (!originalWidth) return;
    const {style,name,value,priority} = originalWidth;
    style.setProperty(name,value,priority);
    originalWidth = undefined;
  }

  const fade = $props.id();
  function closeOnEscape(event) {
    if (event.key === 'Escape' && navigationOpen) {
      navigationOpen = false;
      navigationButton.focus({ preventScroll: true });
    }
  }
  function removable(id) {
    if (!id?.startsWith('knot-')) return false;
    const i = Number(id.slice(5)), n = interact.potential.knots.length / 2;
    const margin = interact.potential.interpolation === 'steps' ? 2 : 1;
    return i >= margin && i < n - margin;
  }
  function showMenu(event) {
    const handle = event.target.closest('[data-handle]');
    if (!removable(handle?.dataset.handle)) return;
    event.preventDefault();
    const index = Number(handle.dataset.handle.slice(5));
    const model = interact.potential, knots = model.knots;
    pending = { index, model, knots };
    const bounds = handle.getBoundingClientRect();
    menu.showPopover();
    const x = event.clientX || bounds.left + bounds.width / 2;
    const y = event.clientY || bounds.top + bounds.height / 2;
    menu.style.left = Math.max(0, Math.min(x, innerWidth - menu.offsetWidth)) + 'px';
    menu.style.top = Math.max(0, Math.min(y, innerHeight - menu.offsetHeight)) + 'px';
    menu.querySelector('button').focus();
  }
  function removePoint() {
    menu.hidePopover();
    const { model, knots, index } = pending;
    const current = model.knots;
    if (model === interact.potential && current.length === knots.length &&
        current.every((value, i) => value === knots[i])) model.remove(index);
  }
  function key(event, mark) {
    if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) { showMenu(event); return; }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      if (removable(mark.id)) { event.preventDefault(); interact.potential.remove(Number(mark.id.slice(5))); }
      return;
    }
    const p = interact;
    const x = p.xmin + (mark.x - area.left) * (p.xmax - p.xmin) / area.width;
    const y = p.ymin + (area.bottom - mark.y) * (p.ymax - p.ymin) / area.height;
    const steps = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] };
    const delta = steps[event.key];
    if (delta) { event.preventDefault(); interact.move(mark.id, x + delta[0], y + delta[1]); }
  }
</script>

<div class="plot" class:sized={requestedHeight !== null} style:--selected-ink={waveInkCss('selected')} style:--incident-ink={waveInkCss('incident')}
     style:--reflected-ink={waveInkCss('reflected')}>
  <ResizeEdge edge="right" label={sizing.plotWidth} bounds={widthBounds} resize={setWidth} reset={resetWidth}/>
  <ResizeEdge label={sizing.plotHeight} bounds={heightBounds} resize={h=>requestedHeight=h} reset={()=>requestedHeight=null}/>
  <figure>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (the SVG accepts arrow keys, Home and zoom shortcuts) -->
    <svg bind:this={svg} style:height={requestedHeight === null ? undefined : `clamp(150px, ${requestedHeight}px, max(800px, 200dvh))`} use:plotNavigation={interact} data-wheel={wheelMode} tabindex="0" viewBox="0 0 {area.canvasWidth} {area.canvasHeight}" role="application" aria-labelledby="plot-title plot-help"
         oncontextmenu={showMenu}>
      <title id="plot-title">{words.title}</title>
      <desc id="plot-help">{words.help}</desc>
      <PlotFade id={fade} {area} outer={$frames.fadeArea}/>
      <g mask={'url(#'+fade+')'}>
        {#if $frames.gridLines.length}
          <g class="grid" {...pens.grid} style:--pen={pens.grid.stroke} aria-hidden="true">
            {#each $frames.gridLines as line}
              <line x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2}/>
            {/each}
          </g>
        {/if}
        {#each $frames.layers as layer}
          {#each layer.lines as line}
            {@const role = line.role.replace(/Density$/, '')}
            <polyline {...pens[line.role]} class={role === line.role ? role : role + ' density'} data-role={role}
                      style:--pen={pens[line.role].stroke} points={line.points}/>
          {/each}
        {/each}
      </g>
      <PlotAxes {axes}/>
      {#each $frames.layers as layer}
        {#each layer.lines.filter(line => line.role === 'potential') as line}
          <polyline class="hit" clip-path={'url(#'+fade+'-plot)'} data-role="potential" points={line.points}/>
        {/each}
      {/each}
      {#each $frames.layers as layer}
        {#each layer.marks as mark (mark.id)}
          <g role="button" tabindex="0" aria-label={words.handle(mark.id)}
             data-handle={mark.id} onkeydown={(event) => key(event, mark)}>
            <circle class="target" cx={mark.x} cy={mark.y} r="10"/>
            <circle class="grip" cx={mark.x} cy={mark.y} r="5"/>
          </g>
        {/each}
      {/each}
    </svg>
    <figcaption>
      <CurveKey entries={$frames.key} label={words.legend}/>
      <span class="readout">{$frames.caption}</span>
      <div class="navigation">
        {#if $frames && interact.hasViewport}
          <button type="button" class="reset" title={words.reset} aria-label={words.reset}
            onclick={() => { interact.resetWindow(); navigationButton.focus({ preventScroll: true }); }}><span>{words.reset}</span></button>
        {/if}
        <button type="button" class="more" bind:this={navigationButton} aria-label={words.navigation} title={words.navigation}
          aria-expanded={navigationOpen} aria-controls="plot-navigation" onkeydown={closeOnEscape}
          onclick={() => navigationOpen = !navigationOpen}>...</button>
      </div>
    </figcaption>
  </figure>
  <details class="solution-guide" hidden={!$selection.notes.length}>
    <summary>{words.solutionNote}</summary>
    <div data-state-guide="stationary" lang={$selection.lang}>
      {#each $selection.notes as key}
        <div data-note={key}>{@html notes[key]}</div>
      {/each}
    </div>
  </details>
  <div id="plot-navigation" class="navigation-options" hidden={!navigationOpen}>
    <p>{words.help}</p>
    <label>{words.wheel} <select bind:value={wheelMode} onkeydown={closeOnEscape}>
      <option value="auto">{words.automatic}</option><option value="pan">{words.pan}</option><option value="zoom">{words.zoom}</option>
    </select></label>
  </div>
</div>
<div popover="auto" class="context" bind:this={menu}><button onclick={removePoint}>{words.remove}</button></div>

<style>
  :host { display: grid; min-width: 0; grid-template-columns: minmax(0,1fr); color: var(--schroedinger-text, #162e37); }
  figure { display: flex; flex: 1; flex-direction: column; margin: 0; border-radius: inherit; background: var(--schroedinger-paper, #fff); }
  .plot.sized { align-self: start; }
  .plot.sized svg { flex: none; aspect-ratio: auto; }
  .plot { position: relative; display: flex; flex-direction: column; container-type: inline-size; margin: 0; --axis-halo: var(--schroedinger-paper, #fff);
    background: var(--schroedinger-paper, #fff); border: 1px solid var(--schroedinger-border, #becdcf); border-radius: var(--stationary-radius,.5rem); overflow: clip; }
  figcaption { display:grid; grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:.65rem;
    border-top:1px solid var(--schroedinger-border,#d5dfdf);padding:.5rem .85rem;
    font: 350 .875rem/1.5 system-ui, sans-serif; font-variant-numeric: tabular-nums; }
  .readout { white-space:nowrap; }
  .navigation, .navigation-options { font: .8rem/1.45 system-ui, sans-serif; }
  .navigation { display:flex; align-items:center; justify-content:end; gap:.35rem; }
  .navigation button, .navigation-options select { font: inherit; color: inherit; cursor: pointer; border: 1px solid var(--schroedinger-border,#a5b4bc);
    border-radius: .25rem; background: var(--field,var(--schroedinger-paper,#fff)); }
  .navigation button { min-height: 1.5rem; padding: .125rem .45rem; white-space: nowrap; }
  .more { min-width: 2rem; letter-spacing: .06em; }
  .solution-guide { padding: .4rem .85rem; border-top: 1px solid var(--schroedinger-border,#d5dfdf);
    font: .88rem/1.45 system-ui,sans-serif; }
  .solution-guide summary { cursor: pointer; }
  .solution-guide :global(p) { margin: .55rem 0; }
  .solution-guide :global(math) { font-family: "STIX Two Math Web","STIX Two Math",math; }
  .navigation-options { padding: .15rem 1rem .65rem; }
  .navigation-options p { max-width: 62ch; margin: 0 0 .4rem; }
  svg { cursor: grab; display: block; flex: 1 0 auto; width: 100%; aspect-ratio: 744 / 356; min-height: 150px; touch-action: none; user-select: none; }
  polyline { fill: none; stroke-linejoin: round; pointer-events: none; }
  .grid { stroke: var(--schroedinger-grid, var(--pen)); pointer-events: none; }
  .level { stroke: var(--schroedinger-level, var(--schroedinger-eigen, var(--pen))); }
  .eigen { stroke: var(--schroedinger-eigen, var(--pen)); }
  .potential { stroke: var(--schroedinger-potential, var(--pen)); }
  .selected { stroke: var(--selected-ink); }
  .selected.density { stroke: var(--schroedinger-density, var(--schroedinger-wave, var(--pen))); }
  .energy { stroke: var(--schroedinger-energy, var(--schroedinger-wave, var(--pen))); }
  .incident { stroke: var(--incident-ink); }
  .reflected { stroke: var(--reflected-ink); }
  .hit { stroke: transparent; stroke-width: 12; pointer-events: stroke; }
  [data-handle] { cursor: grab; outline: none; }
  .target { fill: transparent; }
  .grip { fill: var(--schroedinger-paper, white); stroke: var(--schroedinger-potential, #00605d); stroke-width: 2; cursor: grab; }
  [data-handle="energy"] .grip { stroke: var(--selected-ink); }
  [data-handle]:focus .grip { stroke-width: 4; }
  @container (max-width: 500px) {
    .target { r: 12px; }
    figcaption { padding-inline:.45rem;gap:.4rem;font-size:.81rem; }
    .reset span { display:none; }
    .reset::before { content:'↺';font-size:1.1rem;line-height:1; }
  }
  svg:active, svg:active .grip { cursor: grabbing; }
  .context { inset: auto; margin: 0; padding: .2rem; border: 1px solid var(--schroedinger-border, #becdcf); border-radius: .3rem; }
  .context button { color: inherit; background: transparent; padding: .4rem .8rem; font: inherit; border: 0; cursor: pointer; }
</style>
