<script>
  import { tick } from 'svelte';
  import EnergySpectrum from './EnergySpectrum.svelte';
  import FixedEnergy from './FixedEnergy.svelte';
  import MixingConsole from './MixingConsole.svelte';
  import StateGuide from './StateGuide.svelte';
  import StateParameters from './StateParameters.svelte';
  import { quantumWords } from './quantum-words.js';

  let { settings, change, refresh, wheelMode, hidden, collapsed, toggleCollapsed, plotId } = $props();
  const c = $derived($settings);
  const words = $derived(quantumWords[c.lang] ?? quantumWords.en);
  const preparation = $derived.by(() => {
    const port = c.port;
    port.configure(c.state,c.energy,c.level,c.right);
    return { port, source:port.state, parameters:port.presetControls,
      scale:c.energyScale ?? {min:port.energyMin,max:port.energyMax,pixels:260} };
  });
  const source = $derived(preparation.source);
  let more = $state(false);
  const detailed = $derived(more || source === 'custom');
  const spectrum = $derived(detailed && source !== 'selected' ? preparation.port.presetSpectrum() : null);
  const mix = $derived(source === 'custom' ? preparation.port.mixerSpectrum() : null);
  const id = $props.id();

  function edit(name,value) {
    if (c.port.setPresetParameter(name,value)) refresh();
  }

  async function toggleWidget(event) {
    const button = event.currentTarget;
    if (collapsed && source !== 'custom') more = true;
    toggleCollapsed();
    await tick();
    button.focus({preventScroll:true});
    button.scrollIntoView({block:'nearest',inline:'nearest'});
  }
</script>

<section class="evolving" data-detailed={detailed && !collapsed} data-collapsed={collapsed || undefined} aria-labelledby={id+'-heading'} {hidden}>
  <header>
    <h2 id={id+'-heading'} title={collapsed ? words.evolving : undefined}>{words.evolving}</h2>
    <div class="actions">
      {#if !collapsed && source !== 'custom'}
        <button type="button" aria-expanded={detailed} aria-controls={id} data-action="details"
          onclick={()=>more=!more}>{detailed ? words.showLess : words.showMore}</button>
      {/if}
      {#if collapsed || detailed}
        <button type="button" aria-expanded={!collapsed} aria-controls={plotId ? id+' '+plotId : id} data-action="visibility"
          onclick={toggleWidget}>{collapsed ? words.showWidget : words.hideWidget}</button>
      {/if}
    </div>
  </header>
  <div {id} class="state-box" data-state-box hidden={collapsed} class:fixed={source==='selected'} class:custom={source==='custom'} class:compact={!detailed}>
    <div class="editor">
      <fieldset class="sources" aria-label={words.source}>
        {#each ['coherent','selected','packet','custom'] as item}
          <label><input type="radio" name={id+'-source'} data-source value={item} checked={item===source}
            onchange={()=>change('state',item)}> <span>{words[item]}</span></label>
        {/each}
      </fieldset>
      {#if source==='selected'}
        {#if c.selection && !c.hasSharedSelection}
          <FixedEnergy selection={c.selection} lang={c.lang} showLevelSelector={false}/>
        {/if}
      {:else if source==='custom'}
        <MixingConsole {words} lang={c.lang} port={c.port} epoch={c.epoch} spectrum={mix} mixed={refresh}/>
      {:else}
        <StateParameters parameters={preparation.parameters} {words} lang={c.lang} energyMax={preparation.scale.max} {edit}/>
      {/if}
      {#if spectrum?.bands.length>1}<p class="channel-order">{words.channelOrder}</p>{/if}
      {#if source!=='custom'}
        <StateGuide {source} {words} lang={c.lang} selection={c.selection} harmonic={c.port.potential.kind==='oscillator'} {detailed}/>
      {/if}
    </div>
    {#if detailed && source!=='selected'}
      <EnergySpectrum {spectrum} scale={preparation.scale} {words} lang={c.lang} {wheelMode}/>
    {/if}
  </div>
</section>

<style>
  .evolving{container-type:inline-size;box-sizing:border-box;min-width:0;height:100%;border:1px solid var(--schroedinger-border,#a5b4bc);
    border-radius:.5rem;overflow:clip;background:var(--surface,#f6f7fa);color:var(--text,#192d39);font:.9rem/1.35 Inter,system-ui,sans-serif}
  .evolving[hidden],.state-box[hidden]{display:none}
  header{display:flex;align-items:center;justify-content:space-between;gap:.5rem;min-height:2.5rem;box-sizing:border-box;
    padding:.3rem .85rem;background:var(--wavefunction-heading,var(--page,Canvas));border-bottom:1px solid var(--schroedinger-border,#a5b4bc)}
  h2{margin:0;color:inherit;font:600 1rem/1.25 system-ui,sans-serif}
  .actions{display:flex;align-items:center;justify-content:flex-end;gap:.4rem}
  .evolving[data-collapsed] header{padding-inline:.5rem;gap:.3rem;border-bottom:0}
  .evolving[data-collapsed] h2{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  button{font:inherit;font-size:.81rem;color:inherit;white-space:nowrap;cursor:pointer;background:var(--field,#fff);
    border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;padding:.2rem .55rem}
  button:focus-visible,input:focus-visible{outline:2px solid var(--accent,#4284b1);outline-offset:1px}
  .state-box{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-items:start;gap:1.5rem;padding:.65rem .85rem}
  .state-box.fixed{grid-template-columns:minmax(0,min(100%,34rem))}
  .state-box.custom{grid-template-columns:minmax(0,1fr) minmax(0,2fr);align-items:stretch}
  .state-box.compact{grid-template-columns:minmax(0,1fr)}
  .editor{min-width:0}
  .channel-order{font-size:.81rem;margin:.35rem 0 0}
  .sources{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem .7rem;
    width:fit-content;max-width:100%;min-width:0;border:0;padding:0;margin:0 0 .65rem}
  .sources label{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:baseline;gap:.2rem;cursor:pointer}
  .compact .sources{width:100%;grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr)}
  .sources label span{overflow-wrap:break-word;hyphens:auto}
  .sources input{margin:0 .14rem 0 0;accent-color:var(--accent,#235470)}
  .evolving :global(math){font-family:"STIX Two Math Web","STIX Two Math","Cambria Math",math}
  @container(max-width:620px){.state-box,.state-box.custom{grid-template-columns:minmax(0,1fr);gap:.5rem}}
</style>
