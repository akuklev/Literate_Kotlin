<script>
  import { onMount } from 'svelte';
  import pens from './build/pens.json';
  import formula from './phase-labels.tex';
  let { entries, label } = $props();
  const id = $props.id();
  const symbols = {potential:'potentialSymbol', eigen:'boundWave', selected:'wave', incident:'incomingWave',
    reflected:'reflectedWave', complementary:'complementaryWave', solid:'realAmplitude', dashed:'waveDensity'};
  const inks = {potential:'var(--schroedinger-potential,'+pens.potential.stroke+')', eigen:'var(--schroedinger-eigen,'+pens.eigen.stroke+')',
    selected:'var(--selected-ink)', incident:'var(--incident-ink)', reflected:'var(--reflected-ink)'};
  let space, list, trigger = $state.raw(null);
  let compact = $state(false);

  onMount(() => {
    function fit() { compact = list.getBoundingClientRect().width > space.clientWidth + .5; }
    fit();
    const resize = new ResizeObserver(fit);
    resize.observe(space);
    resize.observe(list);
    return () => resize.disconnect();
  });

  function positionKey(event) {
    if (event.newState !== 'open') return;
    const panel = event.currentTarget, box = trigger.getBoundingClientRect();
    panel.style.left = Math.max(4, Math.min(box.left, innerWidth - panel.offsetWidth - 4)) + 'px';
    const above = box.top - panel.offsetHeight - 4;
    panel.style.top = (above >= 4 ? above : Math.max(4, Math.min(box.bottom + 4, innerHeight - panel.offsetHeight - 4))) + 'px';
  }
</script>

{#snippet swatch(entry)}
  {@const pen = entry.role === 'complementary' ? 'reflected' : entry.role}
  <i aria-hidden="true" class:dashed={entry.dashed}
    style:color={pen === 'selected' && entry.dashed ? 'var(--schroedinger-density,var(--schroedinger-wave,'+pens.selectedDensity.stroke+'))' : (inks[pen] ?? 'currentColor')}></i>
{/snippet}

<div class="key-space" bind:this={space}>
  <ul class="legend" class:measuring={compact} aria-hidden={compact} aria-label={label} bind:this={list}>
    {#each entries as entry (entry.role)}
      <li class={entry.role}>{@render swatch(entry)}{entry.label}</li>
    {/each}
  </ul>
  {#if compact}
    <button class="compact-key" type="button" bind:this={trigger} popovertarget={id} aria-label={label} title={label}>
      {#each entries as entry (entry.role)}
        <span aria-hidden="true">{@render swatch(entry)}<span class="symbol">{@html formula[symbols[entry.role]]}</span></span>
      {/each}
      <span class="arrow" aria-hidden="true">▾</span>
    </button>
    <div popover="auto" {id} class="key-popup" ontoggle={positionKey}>
      <ul aria-label={label}>
        {#each entries as entry (entry.role)}<li>{@render swatch(entry)}{entry.label}</li>{/each}
      </ul>
    </div>
  {/if}
</div>

<style>
  .key-space{display:grid;align-items:center;justify-items:start;min-width:0;container-type:inline-size;position:relative;overflow:clip}
  ul{margin:0;padding:0;list-style:none}
  .legend{display:flex;align-items:center;width:max-content;gap:0 .8em;white-space:nowrap;line-height:1.5}
  .legend.measuring{position:absolute;visibility:hidden;pointer-events:none}
  li,.compact-key,.compact-key>span{display:inline-flex;align-items:center;gap:.32em}
  i{display:inline-block;width:1.25em;flex:none;border-top:2.5px solid}
  i.dashed{mask-image:repeating-linear-gradient(to right,#000 0 3px,transparent 3px 5px)}
  .compact-key{max-width:100%;padding:.15em .24em;gap:.5em;min-height:1.55rem;font:inherit;color:inherit;
    border:0;border-radius:.2rem;background:transparent;cursor:pointer}
  .compact-key:hover{background:var(--field,ButtonFace)}
  .compact-key:focus-visible{outline:2px solid var(--accent,Highlight);outline-offset:-2px}
  .compact-key>span{gap:.15em}
  .compact-key i{width:.9em}
  .symbol :global(math){font:1em "STIX Two Math Web","STIX Two Math","Cambria Math",math}
  .arrow{font-size:.76em}
  .key-popup{position:fixed;inset:auto;margin:0;padding:.45rem .7rem;box-sizing:border-box;
    max-width:calc(100vw - 8px);max-height:calc(100dvh - 8px);overflow:auto;
    background:var(--schroedinger-paper,Canvas);color:var(--schroedinger-text,CanvasText);font:inherit;
    border:1px solid var(--schroedinger-border,GrayText);border-radius:.32rem}
  .key-popup ul{display:grid;gap:.35rem}
  @container(max-width:17rem){.compact-key .symbol{display:none}}
  @container(max-width:8rem){
    .compact-key{gap:min(.28em,2cqi);padding-inline:0}
    .compact-key>span:not(.arrow){flex:0 1 .76em;min-width:0}
    .compact-key i{width:.76em;max-width:100%}
  }
</style>
