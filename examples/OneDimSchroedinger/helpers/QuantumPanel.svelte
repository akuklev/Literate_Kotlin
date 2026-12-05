<script>
  import { onMount } from 'svelte';
  import formula from './phase-labels.tex';
  import { waveInkCss } from './wave-inks.js';
  import { createRenderer } from './quantum-gl.js';
  import HeatmapOverlay from './HeatmapOverlay.svelte';
  import QuantumAxes from './QuantumAxes.svelte';

  let { view, scene, cameras, high, lang, words, time, revision, overview, select, heatBounds, sampleWindow, wheelMode,
    canSeparate, separate, split, splitLabel, secondWaveLabel } = $props();
  let canvas = $state.raw(), renderer = $state.raw(null), prepared = $state.raw(null);
  let overlay = $state.raw(null);
  let unavailable = $state(false);
  $effect(() => {
    if (!renderer || !scene) { prepared = null; return; }
    prepared = { scene, ...renderer.prepare(scene, high, cameras.spatial?.home) };
  });
  function draw(layout, window) { if (prepared) renderer?.draw(layout, window); }
  const moved = $derived.by(() => {
    revision;
    return (cameras.spatial ?? cameras.plane).moved;
  });

  onMount(() => {
    function init() {
      renderer = createRenderer(canvas);
      unavailable = !renderer;
    }
    function lost(event) {
      event.preventDefault();
      renderer = null;
      unavailable = true;
    }
    init();
    canvas.addEventListener('webglcontextlost', lost);
    canvas.addEventListener('webglcontextrestored', init);
    return () => {
      canvas.removeEventListener('webglcontextlost', lost);
      canvas.removeEventListener('webglcontextrestored', init);
      renderer?.destroy();
    };
  });
</script>

{#snippet resetButton()}
  <button type="button" class="reset" aria-label={words.reset} title={words.reset}
    onclick={()=>overlay?.resetView()} disabled={!moved}><span>{words.reset}</span></button>
{/snippet}

<section data-view={view} aria-label={words[view]}>
  {#if overview}
    <header class="pane-caption">
      <h3>{words[view]}</h3>
      <button type="button" data-action="maximize" title={words.maximize} aria-label={words.maximize+' · '+words[view]}
        onclick={() => select(view)}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M9 2h5v5m0-5L9 7M7 14H2V9m0 5 5-5"/>
        </svg>
        <span>{words.maximize}</span>
      </button>
    </header>
  {/if}
  <div class="stage" class:light={high}>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (the focused plot handles keyboard navigation) -->
    <canvas bind:this={canvas} tabindex={view === 'heatmap' ? -1 : 0} data-wheel={wheelMode} aria-label={words[view]}
      aria-description={view === 'surface' || view === 'scatter3d' ? words.rotate : words.navigate}
      data-frame={revision} data-time-fs={time}></canvas>
    {#if unavailable}
      <p role="status">{words.webgl}</p>
    {:else if prepared && (view !== 'heatmap' || heatBounds)}
      {#if view === 'heatmap'}
        <HeatmapOverlay bind:this={overlay} scene={prepared.scene} camera={cameras.plane} bounds={heatBounds}
          {high} {wheelMode} {sampleWindow} {lang} {words} {draw} {overview} {resetButton}/>
      {:else}
        <QuantumAxes bind:this={overlay} scene={prepared.scene} {sampleWindow} {canvas} camera={cameras.spatial} plane={cameras.plane}
          signed={prepared.signed} {lang} {draw}/>
      {/if}
    {/if}
    {#if view === 'scatter3d' && scene?.potentialCurve}
      <div class="potential-key">
        <div class="potential-signs">
          <span class="sign"><i class="swatch positive" aria-hidden="true"></i>{@html formula.positivePotential}</span>
          <span class="sign"><i class="swatch negative" aria-hidden="true"></i>{@html formula.negativePotential}</span>
        </div>
        {#if canSeparate}
          <div class="wave-parts">
            <label><input type="checkbox" style:accent-color={waveInkCss('reflected',high)} checked={separate} onchange={event=>split(event.currentTarget.checked)}>{splitLabel}</label>
            {#if separate}
              <div class="traces">
                {#each ['incident','reflected'] as part}
                  <span class="sign"><i class="trace" style:color={waveInkCss(part,high)}></i>{part === 'incident' ? words.incident : secondWaveLabel}</span>
                {/each}
              </div>
            {/if}
          </div>
        {/if}
      </div>
    {/if}
  </div>
  {#if prepared && view !== 'heatmap' && (!overview || moved || cameras.spatial)}
    <div class="view-actions" class:single={!overview} class:at-home={cameras.spatial && !moved}>
      {@render resetButton()}
    </div>
  {/if}
</section>
<style>
  section{min-height:0;min-width:0;display:grid;grid-template-columns:minmax(0,1fr);
    grid-template-rows:auto minmax(0,1fr) auto;grid-template-areas:"caption" "plot" "actions";
    overflow:hidden;container-type:inline-size;--axis-halo:#11151b;--plot-text:#e3e8ed;--potential-ink:var(--schroedinger-potential,#94a8ff)}
  .stage.light,.stage.light + .view-actions{--axis-halo:white;--plot-text:#192531;--potential-ink:var(--schroedinger-potential,#183ab2)}
  .pane-caption{grid-area:caption;display:flex;align-items:center;gap:.45rem;background:var(--surface,#f6f7fa);padding:.25rem .4rem .25rem .65rem}
  h3{margin:0;font:500 .84rem/1.2 system-ui}
  .pane-caption button{display:inline-flex;align-items:center;justify-content:center;gap:.3rem;flex:none;margin-inline-start:auto;
    color:inherit;background:var(--field,#fff);border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;
    font:inherit;font-size:.81rem;min-height:1.75rem;min-width:1.75rem;padding:.15rem .4rem;cursor:pointer}
  @container(max-width:15rem){.pane-caption button span{display:none}}
  .potential-key{position:absolute;inset:.4rem auto auto .5rem;max-width:calc(100% - 1rem);
    display:flex;flex-wrap:wrap;align-items:start;gap:.25rem .9rem;font-size:.84rem;line-height:1.2;pointer-events:none;
    text-shadow:0 1px 2px var(--axis-halo),0 -1px 2px var(--axis-halo)}
  .potential-signs,.wave-parts{display:grid;gap:.15rem}
  .traces{display:flex;flex-wrap:wrap;gap:.15rem .65rem}
  .sign{display:inline-flex;align-items:center;gap:.25em}
  .potential-key label{display:inline-flex;align-items:baseline;gap:.3em;cursor:pointer;pointer-events:auto}
  .potential-key input{margin:0;accent-color:var(--accent)}
  .trace{width:1.15em;border-top:2px solid}
  .swatch{flex:none;width:1.2em;height:1.2em;border-radius:50%;background:radial-gradient(closest-side,currentColor,transparent)}
  .positive{color:#ffbd70}.negative{color:#40d9c4}
  .light .positive{color:#994d0d}.light .negative{color:#056e73}
  .potential-key :global(math){font-family:"STIX Two Math Web","STIX Two Math",math}
  @container(max-width:460px){
    .potential-key{font-size:.77rem}
    .swatch{width:1em;height:1em}
  }
  .stage{grid-area:plot;position:relative;min-height:0;color:var(--plot-text);background:var(--axis-halo)}
  .view-actions{grid-area:plot;place-self:end;position:relative;margin:0 6px 5px;display:flex;align-items:center;gap:.35rem}
  .view-actions.at-home{visibility:hidden}
  section :global(.view-actions button){font:inherit;font-size:.83rem;color:var(--plot-text);background:var(--axis-halo);
    border:1px solid currentColor;border-radius:.25rem;padding:.2rem .45rem;cursor:pointer}
  .reset:disabled{opacity:.5;cursor:default}
  @container(max-width:32rem){.view-actions.single{grid-area:actions;margin-block:.25rem}}
  canvas{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;cursor:grab}
  canvas:active{cursor:grabbing}
  canvas:focus-visible,button:focus-visible{outline:2px solid var(--accent,#4284b1);outline-offset:-2px}
  p{position:absolute;margin:1rem}
</style>
