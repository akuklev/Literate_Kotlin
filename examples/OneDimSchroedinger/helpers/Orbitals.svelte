<script>
  import { tick } from 'svelte';
  import { orbitalWords } from './orbital-words.js';
  import OrbitalLab from './OrbitalLab.svelte';

  let { settings, toggle, dimension } = $props();
  const words = $derived(orbitalWords[$settings.lang]);
  const open = $derived($settings.expanded);
  const title = $derived(open ? words.hideWidget : words.showWidget);
  let panel;
  // Preserve the choice of state while a collapsed panel releases the renderer and solver.
  let choices = $state({family:'bound', ell:2, nodes:0, aligned:true, twiceM:1, spin:1, basis:2,
    mean:null, major:2.4, minor:1.75, kinetic:4, spread:2.7, impact:0, plane:false,
    separate:false, cut:false, showPotential:false, exposure:0, palette:null});

  async function togglePanel() {
    toggle();
    await tick();
    panel.scrollIntoView({block:'nearest'});
  }
</script>

<section bind:this={panel} aria-labelledby="heading" class:open>
  <header>
    <h2 id="heading">{words.title}</h2>
    {#if open}
      <div role="group" aria-label={words.dimension}>
        {#each [3,2] as d}
          <button type="button" aria-pressed={$settings.dimensions===d} onclick={() => dimension(d)}>{d}D</button>
        {/each}
      </div>
    {/if}
    <button type="button" data-action="visibility" aria-expanded={open} aria-label={title} {title}
      onclick={togglePanel}>{open ? '—' : words.showWidget}</button>
  </header>
  {#if open}
    <OrbitalLab lang={$settings.lang} potential={$settings.potential} epoch={$settings.epoch} dimensions={$settings.dimensions}
      playback={$settings.clock} light={$settings.light} {words} bind:choices />
  {/if}
</section>

<style>
  :host{display:block;min-width:0}
  :host([hidden]){display:none}
  section{container-type:inline-size;border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.5rem;
    overflow:clip;background:var(--surface,Canvas);color:var(--text,CanvasText);font:.9rem/1.35 Inter,system-ui,sans-serif}
  header{display:flex;align-items:center;gap:.6rem;box-sizing:border-box;min-height:2.5rem;
    padding:.3rem .5rem;background:var(--wavefunction-heading,var(--page,Canvas))}
  .open header{padding-inline:.85rem;border-bottom:1px solid var(--schroedinger-border,#a5b4bc)}
  h2{margin:0 auto 0 0;min-width:0;overflow-wrap:anywhere;text-wrap:balance;font:600 1rem/1.25 system-ui,sans-serif}
  button{font:inherit;font-size:.81rem;color:inherit;cursor:pointer;background:var(--field,Canvas);
    border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;padding:.2rem .55rem}
  div{display:flex;gap:0}
  div,button{flex-shrink:0}
  div button:first-child{border-radius:.25rem 0 0 .25rem}
  div button:last-child{border-radius:0 .25rem .25rem 0;margin-left:-1px}
  button[aria-pressed=true]{background:var(--accent,Highlight);color:var(--field,HighlightText);font-weight:600}
  button:focus-visible{outline:2px solid var(--accent,#4284b1);outline-offset:1px}
</style>
