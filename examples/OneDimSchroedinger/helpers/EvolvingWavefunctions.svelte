<script>
  import { tick } from 'svelte';
  import { spectralWords } from './spectral-words.js';
  import SpectrumEditor from './SpectrumEditor.svelte';
  import EnergySpectrum from './EnergySpectrum.svelte';
  import ResizeEdge from './ResizeEdge.svelte';
  import FixedEnergy from './FixedEnergy.svelte';
  import MixingConsole from './MixingConsole.svelte';
  import StateGuide from './StateGuide.svelte';
  import StateParameters from './StateParameters.svelte';
  import { stateNotes } from './state-notes.js';
  import { quantumWords } from './quantum-words.js';

  let { settings, change, refresh, wheelMode, hidden, collapsed, toggleCollapsed, plotId, rewind, showParts, showingParts } = $props();
  const c = $derived($settings);
  const ink = $derived(spectralWords(c.lang));
  let session=$state.raw(null), editorError=$state.raw(null);
  const draft=$derived(session?.draft);
  const words = $derived(quantumWords[c.lang] ?? quantumWords.en);
  const preparation = $derived.by(() => {
    const port = c.port;
    port.configure(c.state,c.energy,c.level,c.right);
    return { port, source:port.state, parameters:port.presetControls,
      scale:c.energyScale ?? {min:port.energyMin,max:port.energyMax,pixels:260} };
  });
  const source = $derived(preparation.source);
  let more = $state(false);
  const detailed = $derived(c.stationaryHidden || more || source === 'custom');
  const mix = $derived(source === 'custom' ? preparation.port.mixerSpectrum() : null);
  const spectrum = $derived(detailed && source !== 'selected' && (source !== 'custom' || mix.strips.length > 0)
    ? preparation.port.presetSpectrum() : null);
  $effect(()=>{
    if (editorError && editorError!==c) editorError=null;
    if (session && (!detailed || collapsed || session.port!==c.port || session.source!==source ||
      session.epoch!==c.epoch || session.version!==c.mixVersion)) session=null;
  });
  async function openSpectrum(id) {
    const {port,epoch,mixVersion}=c;
    const draft=port.startSpectrum(id,preparation.scale.max);
    editorError=draft ? null : c;
    if (!draft) return;
    if (showingParts) showParts();
    session={draft,port,epoch,source,version:mixVersion};
    await tick();
    const editor=body.querySelector('[data-spectrum-editor]');
    editor?.querySelector('[role=slider]')?.focus({preventScroll:true});
    editor?.scrollIntoView({block:'nearest'});
  }
  async function commitSpectrum() {
    if (!draft || !c.port.applySpectrum(draft)) {editorError=c;return;}
    session=null;
    if (source!=='custom') change('state','custom');
    refresh();
    await tick();
    rewind();
  }
  const canStudy=$derived(detailed && !collapsed && !draft && !preparation.port.status && !preparation.port.windowed);
  const id = $props.id();
  let body, requestedHeight = $state(null), automaticHeight = $state(0), sourceHeight = $state(0), parameterHeight = $state(0);
  function heightBounds() {
    if (!body) return;
    const min = parseFloat(getComputedStyle(body).minHeight);
    const value = body.getBoundingClientRect().height;
    const natural = requestedHeight === null ? value : automaticHeight;
    return {value, min, max:Math.max(min + 160, natural + 160, 2 * innerHeight)};
  }
  function setHeight(height) {
    if (requestedHeight === null) automaticHeight = body.getBoundingClientRect().height;
    requestedHeight = height;
  }

  function edit(name,value) {
    if (c.port.setPresetParameter(name,value)) {
      if (showingParts) showParts();
      refresh();
    }
  }

  async function toggleWidget(event) {
    const button = event.currentTarget;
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
      {#if canStudy}
        <button type="button" data-action="components" aria-pressed={showingParts}
          onclick={showParts}>{showingParts ? ink.back : ink.components}</button>
      {/if}
      {#if detailed && !collapsed && !draft && !showingParts && source==='packet' && !preparation.port.status}
        <button type="button" data-action="edit-spectrum" onclick={()=>openSpectrum(-1)}>{ink.edit}</button>
      {/if}
      {#if !collapsed && !c.stationaryHidden && source !== 'custom'}
        <button type="button" aria-expanded={detailed} aria-controls={id} data-action="details"
          onclick={()=>more=!more}>{detailed ? words.showLess : words.showMore}</button>
      {/if}
      <button type="button" aria-expanded={!collapsed} aria-controls={plotId ? id+' '+plotId : id} data-action="visibility"
        aria-label={collapsed ? words.showWidget : words.hideWidget} title={collapsed ? words.showWidget : words.hideWidget}
        onclick={toggleWidget}>{collapsed ? words.showWidget : '—'}</button>
    </div>
  </header>
  {#if spectrum && !collapsed && !draft}
    <ResizeEdge label={words.spectrumHeight} bounds={heightBounds} resize={setHeight} reset={()=>requestedHeight=null}/>
  {/if}
  <div {id} bind:this={body} class="state-box" data-state-box hidden={collapsed}
    class:drawing={!!draft} class:has-spectrum={!!spectrum || !!draft} class:sized={!!spectrum && !draft && requestedHeight !== null}
    style:--requested-height={requestedHeight === null ? undefined : requestedHeight+'px'}
    style:--automatic-height={automaticHeight+'px'}
    style:--source-height={sourceHeight+'px'} style:--packet-height={source==='packet' ? parameterHeight+'px' : '0px'} class:fixed={source==='selected'} class:custom={source==='custom'} class:compact={!detailed}>
    <div class="editor" inert={!!draft}>
      <div class="source-row" bind:clientHeight={sourceHeight}>
        <fieldset class="sources" aria-label={words.source}>
          {#each ['coherent','selected','packet','custom'] as item}
            <label><input type="radio" name={id+'-source'} data-source value={item} checked={item===source}
              onclick={()=>{ if (item==='selected' && source===item && c.stationaryHidden) change('state',item); }}
              onchange={()=>change('state',item)}>
              <span>{item==='selected' && c.stationaryHidden ? words.stationarySolution : words[item]}</span></label>
          {/each}
        </fieldset>
        {#if detailed && source === 'selected'}
          <div class="intro" data-note="fixed" lang={c.lang}>{@html stateNotes(c.lang).fixed}</div>
        {/if}
      </div>
      {#if source==='selected'}
        {#if c.selection && !c.hasSharedSelection}
          <FixedEnergy selection={c.selection} lang={c.lang} showLevelSelector={false}/>
        {/if}
      {:else if source==='custom'}
        <MixingConsole {words} lang={c.lang} port={c.port} epoch={c.epoch} spectrum={mix} mixed={refresh} {openSpectrum}/>
      {:else}
        <div class="preset-parameters" bind:clientHeight={parameterHeight}>
          <StateParameters parameters={preparation.parameters} {words} lang={c.lang} energyMax={preparation.scale.max} {edit}/>
        </div>
      {/if}
      {#if editorError}<p role="status">{words.resolution}</p>{/if}
      {#if !draft && spectrum?.bands.length>1}<p class="channel-order">{words.channelOrder}</p>{/if}
      {#if source!=='custom'}
        <StateGuide {source} {words} lang={c.lang} selection={c.selection} harmonic={c.port.potential.kind==='oscillator'} {detailed}/>
      {/if}
    </div>
    {#if draft}
      {#key draft}<SpectrumEditor {draft} {wheelMode} lang={c.lang} cancel={()=>session=null} done={commitSpectrum}/>{/key}
    {:else if spectrum}
      <EnergySpectrum {spectrum} resized={requestedHeight !== null} scale={preparation.scale} lowestEnergy={preparation.port.lowestEnergy}
        {words} lang={c.lang} {wheelMode}/>
    {/if}
  </div>
</section>

<style>
  .evolving{position:relative;container-type:inline-size;box-sizing:border-box;min-width:0;height:100%;border:1px solid var(--schroedinger-border,#a5b4bc);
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
  .state-box{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:1.5rem;padding:.65rem .85rem}
  .state-box.fixed{grid-template-columns:minmax(0,1fr)}
  .state-box.drawing,.state-box.custom{grid-template-columns:minmax(0,1fr) minmax(0,2fr)}
  .state-box.compact{grid-template-columns:minmax(0,1fr)}
  .source-row{margin-block-end:.65rem}
  .source-row:has(.intro){display:grid;grid-template-columns:minmax(0,max-content) minmax(0,1fr);gap:clamp(.65rem,3cqi,2rem);align-items:start}
  .intro{max-width:68ch;font-size:.88rem;line-height:1.45}
  .intro :global(p){margin:0}
  .editor{min-width:0}
  .editor[inert]{opacity:.72}
  .drawing .editor{max-height:42rem;overflow:auto}
  header,.actions{flex-wrap:wrap}
  @container(max-width:850px){
    .state-box.drawing{grid-template-columns:minmax(0,1fr);gap:.5rem}
    .drawing .editor{display:none}
  }
  .preset-parameters{display:flow-root}
  .has-spectrum{--editor-floor:calc(var(--source-height) + .65rem + max(11.5rem,var(--packet-height)));
    --body-floor:calc(var(--editor-floor) + 1.3rem);box-sizing:border-box;min-height:var(--body-floor)}
  .sized{height:clamp(var(--body-floor),var(--requested-height),max(200dvh,calc(max(var(--body-floor),var(--automatic-height)) + 160px)));
    grid-template-rows:minmax(0,1fr)}
  .sized .editor{min-height:0;overflow:auto}
  .channel-order{font-size:.81rem;margin:.35rem 0 0}
  .sources{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem .7rem;
    width:fit-content;max-width:100%;min-width:0;border:0;padding:0;margin:0}
  .sources label{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:baseline;gap:.2rem;cursor:pointer}
  .compact .sources{width:100%;grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr)}
  .sources label span{overflow-wrap:break-word;hyphens:auto}
  .sources input{margin:0 .14rem 0 0;accent-color:var(--accent,#235470)}
  .evolving :global(math){font-family:"STIX Two Math Web","STIX Two Math","Cambria Math",math}
  @container(max-width:480px){.source-row:has(.intro){grid-template-columns:minmax(0,1fr) minmax(0,1.1fr)}}
  @container(max-width:620px){
    .state-box.has-spectrum{--body-floor:calc(var(--editor-floor) + 14rem + 1.8rem)}
    .state-box.sized{grid-template-rows:minmax(var(--editor-floor),max-content) minmax(14rem,1fr)}
    .state-box,.state-box.custom{grid-template-columns:minmax(0,1fr);gap:.5rem}
    .source-row{margin-block-end:.5rem}
  }
</style>
