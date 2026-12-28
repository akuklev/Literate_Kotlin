<script module>
  import en from '../locales/en.html?potentials';
  import de from '../locales/de.html?potentials';
  import ru from '../locales/ru.html?potentials';
  import { 'inverse-unit' as inverseUnit } from '../locales/equations.html';
  import { nEquals, mEquals, quarticUnit } from './phase-labels.tex';
  import { potentialEnglish, german, russian } from '../locales/controls.js';

  const descriptions = { en, de, ru };
  const translations = { en: potentialEnglish, de: german, ru: russian };
  const exponentPrefixes = { repulsion: nEquals, attraction: mEquals };
  const presets = {
    freehand: ['width', 'left', 'right', 'interpolation'],
    well: ['mass','width','bottom','diffuseness'], wall: ['width', 'height'], box: ['width'],
    oscillator: ['shape','mass','spring'],
    coulomb: ['charge'], yukawa: ['charge', 'screening'],
    morse: ['depth', 'equilibrium', 'inverseRange'], mie: ['depth', 'equilibrium', 'repulsion', 'attraction']
  };
  const kinds = Object.keys(presets);
  const limits = {
    mass: { min: 1, max: p => p.maximumMass, slider: .01 },
    width: { min: .1, max: 5, slider: .01 },
    bottom: { min: -20, max: 20, slider: .01 }, diffuseness: { min:.01, max:.6, slider:.01 },
    left: { min: .2, max: 20, slider: .01 }, right: { min: .2, max: 20, slider: .01 },
    height: { min: p=>['parabolic','higgs'].includes(p.kind) ? 1 : .2, max: 20, slider: .01 },
    spring: { min: 50, max: 250, slider: .1 }, quartic: { min: 0, max: 3, slider: .01 },
    offset: { min: .75, max: 2.6, slider: .01 },
    charge: { min: 1, max: 4, slider: .01 }, screening: { min: 0, max: 4, slider: .01, step: .01 },
    depth: { min: 1, max: 20, slider: .1, step: .1 }, equilibrium: { min: 1, max: 4, slider: .01, step: .01 },
    inverseRange: { min: .4, max: 2, slider: .01, step: .01 },
    repulsion: { min: p => +(p.attraction + .1).toFixed(1), max: 24, step: .1 },
    attraction: { min: 3, max: p => +Math.min(12, p.repulsion - .1).toFixed(1), step: .1 }
  };
  function readControls(model) {
    const oscillator = model.oscillatorKinds.includes(model.kind);
    const well = model.wellKinds.includes(model.kind);
    const kind = oscillator ? 'oscillator' : well ? 'well' : model.kind;
    const names = oscillator ? (model.kind === 'oscillator' ? presets.oscillator :
      model.kind === 'anharmonic' ? [...presets.oscillator,'quartic'] : ['shape','mass','height','offset']) :
      well ? presets.well : ['mass', ...presets[kind]];
    const controls = names.map(name => {
      if (name === 'shape') return { name, value: model.kind };
      if (name === 'interpolation') return { name, value: model.interpolation };
      const { min, max, slider, step = 'any' } = limits[name];
      return { name, slider, step, value: model[name],
        disabled: name === 'diffuseness' && model.kind === 'well',
        min: typeof min === 'function' ? min(model) : min,
        max: typeof max === 'function' ? max(model) : max };
    });
    return { kind, description:model.kind, controls };
  }
</script>

<script>
  import { readable } from 'svelte/store';
  let { model, language, choose } = $props();
  const profile = readable(null, publish => {
    const refresh = () => publish(readControls(model));
    refresh();
    return model.subscribe(refresh);
  });
  const words = $derived(translations[$language]);
  const currentKind = $derived($profile.kind);
  let strip = $state();
  const last = new Map();
  $effect(() => { last.set(currentKind,$profile.description); });
  function chooseTab(kind) { choose(last.get(kind) ?? kind); }

  function moveTab(event, kind) {
    const i = kinds.indexOf(kind);
    const target = { ArrowLeft: (i + kinds.length - 1) % kinds.length, ArrowRight: (i + 1) % kinds.length,
      Home: 0, End: kinds.length - 1 }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    const next = kinds[target];
    strip.querySelector('[value="' + next + '"]').focus({ preventScroll: true });
    if (next !== kind) chooseTab(next);
  }

  // Keep the selected tab in the strip without moving the page or the plots.
  $effect(() => {
    const tab = strip?.querySelector('[value="' + currentKind + '"]');
    if (!tab) return;
    function reveal() {
      const box = strip.getBoundingClientRect(), item = tab.getBoundingClientRect();
      if (item.left < box.left) strip.scrollLeft += item.left - box.left;
      else if (item.right > box.right) strip.scrollLeft += item.right - box.right;
    }
    reveal();
    const resize = new ResizeObserver(reveal);
    resize.observe(strip);
    resize.observe(tab);
    return () => resize.disconnect();
  });

  function commitNumber(event) {
    const input = event.currentTarget;
    if (Number.isFinite(input.valueAsNumber)) model.setNumber(input.name, input.valueAsNumber);
    input.value = model[input.name].toFixed(2);
  }
</script>

{#snippet numberField(field)}
  <input id={field.name} name={field.name} type="number" min={field.min} max={field.max} step={field.step}
    aria-labelledby={field.name + '-label'} disabled={field.disabled} value={field.value.toFixed(2)} onchange={commitNumber}/>
{/snippet}

<div class="selector">
  <div class="tabs" role="tablist" lang={$language} aria-label={words.potential} bind:this={strip}>
    {#each kinds as kind}
      <button type="button" role="tab" id={'tab-' + kind} value={kind}
        aria-selected={$profile.kind === kind} aria-controls="potential-panel" tabindex={$profile.kind === kind ? 0 : -1}
        onclick={() => { if ($profile.kind !== kind) chooseTab(kind); }} onkeydown={e => moveTab(e, kind)}>
        {words[kind]}
      </button>
    {/each}
  </div>
  <div role="tabpanel" id="potential-panel" aria-labelledby={'tab-' + $profile.kind}>
    <div class="fields" class:mie={currentKind === 'mie'}>
      {#each $profile.controls as field (field.name)}
        <div class="parameter" class:compact={!field.slider} class:shape={field.name==='shape'}>
          {#if field.name === 'diffuseness'}
            <label id="diffuseness-label" class="diffuse">
              <input id="useDiffuseness" type="checkbox" checked={!field.disabled}
                onchange={e => choose(e.currentTarget.checked ? 'woods-saxon' : 'well')}/>
              {words.diffuseness}
            </label>
          {:else}
            <label id={field.name + '-label'} for={field.name}>
            {words[field.name]}{#if field.name === 'inverseRange' || field.name === 'screening'}&nbsp;{@html inverseUnit}{:else if field.name==='quartic'}&nbsp;{@html quarticUnit}{/if}
            </label>
          {/if}
          {#if field.name === 'shape'}
            <select id="shape" name="shape" value={field.value} onchange={e => choose(e.currentTarget.value)}>
              {#each model.oscillatorKinds as key}
                <option value={key}>{words[key === 'oscillator' ? 'harmonic' : key]}</option>
              {/each}
            </select>
          {:else if field.name === 'interpolation'}
            <select id={field.name} name={field.name} value={field.value} onchange={e => model.interpolate(e.currentTarget.value)}>
              {#each ['smooth', 'linear', 'steps'] as mode}<option value={mode}>{words[mode]}</option>{/each}
            </select>
          {:else if exponentPrefixes[field.name]}
            <div class="exponent-entry">
              <label for={field.name}>{@html exponentPrefixes[field.name]}</label>
              {@render numberField(field)}
            </div>
          {:else}
            {@render numberField(field)}
            {#if field.slider}
              <input type="range" data-parameter={field.name} aria-labelledby={field.name + '-label'}
                min={field.min} max={field.max} step={field.slider} disabled={field.disabled} value={field.value}
                oninput={e => model.setNumber(field.name, e.currentTarget.valueAsNumber)}/>
            {/if}
          {/if}
        </div>
      {/each}
    </div>
    <details class="potential-guide" open>
      <summary>{words.description}</summary>
      <div id="description">{@html descriptions[$language][$profile.description]}</div>
    </details>
  </div>
</div>

<style>
  :host { display: block; min-width: 0; color: var(--text, CanvasText); font: inherit; }
  *, *::before { box-sizing: border-box; }
  .selector { container-type: inline-size; --number-width: var(--schroedinger-number-width,6rem); border: 1px solid var(--rule, GrayText); border-radius: .5rem;
    background: var(--surface, Canvas); overflow: hidden; }
  .tabs { display: flex; overflow-x: auto; scrollbar-width: thin; background: var(--page, Canvas);
    border-bottom: 1px solid var(--rule, GrayText); }
  button, input, select { font: inherit; color: inherit; accent-color: var(--accent, Highlight); }
  .tabs button { flex: 1 0 auto; padding: .5rem .7rem; border: 0; border-bottom: 3px solid transparent;
    background: transparent; color: var(--muted, CanvasText); white-space: nowrap; cursor: pointer; }
  .tabs button[aria-selected=true] { border-bottom-color: var(--accent, Highlight);
    background: var(--surface, Canvas); color: var(--text, CanvasText); font-weight: 600; }
  .tabs button:hover { background: var(--field, ButtonFace); color: var(--text, CanvasText); }
  :is(button,input,select,summary):focus-visible, #description :global(a:focus-visible) {
    outline: 2px solid var(--accent, Highlight); outline-offset: 2px; }
  .tabs button:focus-visible { outline-offset: -4px; }
  .potential-guide { padding: .4rem .85rem; border-top: 1px solid var(--rule, GrayText); }
  .potential-guide summary { cursor: pointer; font: .88rem/1.45 system-ui,sans-serif; }
  .fields { min-width: 0; display: flex; flex-wrap: wrap; align-items: stretch; gap: .65rem 1rem; padding: .7rem .85rem; }
  .parameter { flex: 1 1 11rem; min-width: 0; display: grid; grid-template-columns: minmax(0,1fr) auto;
    grid-template-rows: 1fr auto; gap: .18rem .35rem; align-items: end; }
  .parameter label { align-self: center; font-size: .9rem; line-height: 1.25; overflow-wrap: anywhere; }
  input[type=number], select { min-width: 0; max-width: 100%; padding: .18rem .3rem; background: var(--field, Field);
    border: 1px solid var(--rule, GrayText); border-radius: .25rem; }
  input[type=number] { width: var(--number-width); font-variant-numeric: tabular-nums; align-self: center; }
  input[type=range] { grid-column: 1/-1; width: 100%; margin: 0; }
  .compact { flex: .7 1 8rem; grid-template-columns: minmax(0,1fr); }
  .compact label { align-self: end; }
  .compact.shape { flex: 1.1 1 16rem; }
  .diffuse { display: inline-flex; gap: .38rem; align-items: center; cursor: pointer; }
  .diffuse input { margin: 0; }
  input:disabled { opacity: .48; }
  .compact select { width: 100%; }
  .fields.mie { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)) repeat(2,max-content); }
  .exponent-entry { display: flex; align-items: center; gap: .2rem; }
  .compact .exponent-entry label { align-self: center; }
  .exponent-entry input { flex: none; }
  .mie input[type=range] { min-height: 1.5rem; }
  #description :global(p) { margin: .6rem 0; }
  #description :global(a) { color: var(--link, LinkText); text-underline-offset: .15em; }
  .selector :global(math) { font-family: "STIX Two Math Web", "STIX Two Math", "Cambria Math", "Latin Modern Math", math; font-size: 1.125em; }
  #description :global(math[data-equation]) { font-size: 1.375em; math-style: normal; margin-inline-start: .25em; }
  @container (max-width: 48rem) {
    .fields.mie { grid-template-columns: repeat(4,minmax(0,1fr)); }
    .mie .parameter:not(.compact) { grid-column: span 2; }
  }
  @container (max-width: 36rem) {
    .compact.shape { flex-basis:100%; }
    .fields { gap: .6rem .8rem; }
    .parameter { flex-basis: max(calc(50% - .4rem), var(--number-width)); grid-template-columns: minmax(0,1fr); }
    .parameter label { align-self: end; }
    .fields.mie { grid-template-columns: repeat(2,minmax(0,1fr)); }
    .mie .parameter:not(.compact) { grid-column: 1/-1; grid-template-columns: minmax(0,1fr) auto; }
  }
  @container (max-width: 21rem) {
    .fields.mie { grid-template-columns: minmax(0,1fr); }
    #description :global(math[data-equation="woods-saxon"]) { font-size: 1.18em; margin-inline-start: 0; }
  }
</style>
