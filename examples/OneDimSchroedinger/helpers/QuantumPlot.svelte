<script>
  import { mount, unmount, untrack, onMount, tick as afterRender } from 'svelte';
  import QuantumPanel from './QuantumPanel.svelte';
  import ResizeEdge from './ResizeEdge.svelte';
  import StationaryComponents from './StationaryComponents.svelte';
  import { spectralWords } from './spectral-words.js';
  import EvolvingWavefunctions from './EvolvingWavefunctions.svelte';
  import { plotWords } from './build/js/solver.mjs';
  import formula from './phase-labels.tex';
  import { fixedEnergyWords } from '../locales/controls.js';
  import { quantumWords, presentations } from './quantum-words.js';
  import { playbackIcons } from './playback-icons.js';

  let { settings, playback, heatCamera, densityCamera, spatialCameras, change, mixed } = $props();
  const c = $derived($settings);
  const words = $derived(quantumWords[c.lang] || quantumWords.en);
  const studyWords=$derived(spectralWords(c.lang));
  const nav = $derived(plotWords(c.lang));
  const navigationId = $props.id();
  const figureId = navigationId+'-figure';
  let navigationButton = $state.raw(null), navigationOpen = $state(false), wheelMode = $state('auto');
  let plots = $state.raw(null), requestedHeight = $state(null);
  function heightBounds() {
    if (!plots) return;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return {value:plots.getBoundingClientRect().height, min:(all ? 24 : 16)*rem, max:Math.max(900, 2*innerHeight)};
  }
  const all = $derived(c.view === 'all');
  const views = $derived(all ? ['phaseDensity','scatter3d','heatmap','surface'] : [c.view]);
  const cameras = {
    heatmap: {get plane() { return heatCamera; }},
    phaseDensity: {get plane() { return densityCamera; }},
    surface: {get spatial() { return spatialCameras.surface; }},
    scatter3d: {get spatial() { return spatialCameras.scatter3d; }}
  };
  let figure, visible = false, config, lastKey, transport = {running:false,time:0}, animation = 0, lastTick = 0;
  let frame = $state.raw({scenes:{}, time:0}), revision = $state(0);
  let heatBounds = $state.raw(null);
  let automaticSource = $state('selected');
  const source = $derived(c.state==='auto' ? automaticSource : c.state);
  const abovePotential = $derived(source === 'selected' && c.energy > c.port.potential.maximumValue);
  const splitLabel = $derived(source !== 'selected' ? words.separate :
    abovePotential ? nav.separateComplementary : fixedEnergyWords(c.lang).separate);
  let canSeparate = $state(false);
  let duration = $state(0), status = $state('');
  let playing = $state(false), linked = $state(false), localTime = 0, localAnchor = 0, localRate = 0;
  const playbackAction = $derived(playing || linked ? 'pause' : 'play');
  let expanded = $state(false), placeholder = $state(0), fullscreen = $state(false), canFullscreen = $state(false), fullError = $state(false);
  const collapsed = $derived(c.collapsed);
  let timeDraft = $state(null);
  const sliderSpan = $derived(duration || 1);
  const timeFs = $derived(frame.time*c.port.femtosecondsPerUnit);
  const displayedFs = $derived(Number(playing || linked ? timeFs.toFixed(5) : timeFs.toPrecision(14)));

  let parts=$state.raw(null);
  let snapshotTime=$state(0), resumeClock=false, resumeLocal=false;
  async function showParts() {
    if (parts) {closeParts();return;}
    const {port,clock}=config;
    port.configure(config.state,config.energy,config.level,config.right);
    snapshotTime=port.frameTime(clock?.frames || linked ? transport.time : localReading());
    const study=port.resolveComponents(snapshotTime);
    if (!study) return;
    resumeClock=!!(transport.running && clock?.pause && clock?.play);
    resumeLocal=playing;
    if (resumeClock) clock.pause();
    if (resumeLocal) {localTime=localReading();playing=false;stop();}
    navigationOpen=false;
    parts=study;
    await afterRender();
    figure.querySelector('[data-mode=compose]')?.focus({preventScroll:true});
    figure.scrollIntoView({block:'nearest'});
  }
  // The number of terms is independent of the experiment clock. Honor
  // explicit play, pause and seek operations after leaving this view too.
  function partClock(action,tau) {
    resumeClock=resumeLocal=false;
    if (action==='toggle') toggle();
    else if (action==='stop') stopPlayback();
    else seek(tau);
  }
  function closeParts() {
    if (!parts) return;
    parts=null;
    if (resumeClock) config.clock?.play?.();
    if (resumeLocal) {localAnchor=performance.now();playing=true;}
    resumeClock=resumeLocal=false;
    paint(true);schedule();
  }
  function localReading() {
    return playing ? localTime+(performance.now()-localAnchor)*localRate : localTime;
  }
  function paint(allowOffscreen = false) {
    if (!config || collapsed || (!visible && !allowOffscreen)) return;
    if (parts) {
      const t=linked || config.clock?.frames ? transport.time : localReading();
      if (parts.tau!==t) parts=parts.atTime(t);
      return;
    }
    const { port, view } = config;
    port.configure(config.state,config.energy,config.level,config.right);
    port.separate = config.separate;
    duration = port.duration;
    status = port.status;
    automaticSource = port.state;
    canSeparate = port.canSeparate;
    if (status) return;
    const shared = transport.running || config.clock?.frames;
    const time = port.frameTime(shared ? transport.time : localReading());
    const scenes = {};
    for (const kind of view === 'all' ? presentations : [view]) {
      if (kind === 'surface' || kind === 'scatter3d') {
        scenes[kind] = spatialCameras[kind].sample(port,kind,time,true);
        continue;
      }
      if (kind === 'phaseDensity') {
        scenes[kind] = port.densityWindow(densityCamera,time,true);
        continue;
      }
      const home = port.scene(kind,time);
      if (kind === 'heatmap' && home) {
        heatCamera.domain(home.x[0],home.x.at(-1),home.y[0],home.y.at(-1),true);
        scenes[kind] = heatCamera.moved ? port.heatmapWindow(heatCamera,time) : home;
      } else scenes[kind] = home;
    }
    status = port.status;
    if (scenes.heatmap) {
      const {xmin,xmax,ymin,ymax} = heatCamera;
      heatBounds = {xmin,xmax,ymin,ymax,contours:port.planckContours(xmin,xmax,ymin,ymax),
        hasBoundStates:port.hasBoundStates};
    }
    frame = {scenes,time};
    revision++;
  }
  function stop() { cancelAnimationFrame(animation); animation = lastTick = 0; }
  function tick(now) {
    if (!lastTick) lastTick = now;
    if (now-lastTick >= 1000/24) {
      lastTick = now;
      paint();
    }
    if (playing && visible) animation = requestAnimationFrame(tick);
  }
  function schedule() {
    stop();
    if (playing && visible && !linked && !status) animation = requestAnimationFrame(tick);
  }
  function follow(next) {
    linked = next.running;
    if (linked && playing) { playing = false; stop(); }
    const unchanged = transport.running === next.running && transport.time === next.time;
    transport = next;
    if (parts && !unchanged && config?.clock?.frames) resumeClock=resumeLocal=false;
    if (!unchanged) paint(!!parts && !linked);
  }
  function configure(next) {
    const key = [next.epoch,next.state === 'custom' ? '' : next.energy,next.state === 'custom' ? '' : next.level,next.right,next.state].join('/');
    const changed=lastKey!==key || next.port!==config?.port;
    if (parts && (changed || next.mixVersion!==config?.mixVersion || next.collapsed)) closeParts();
    if (changed) {
      localTime = 0;
      localAnchor = performance.now();
      lastKey = key;
      if (!visible) {
        frame = {scenes:{},time:0};
      }
    }
    if (next.clock && next.clock !== config?.clock) playing = false;
    config = next;
    paint();
    schedule();
  }
  function toggle() {
    if (linked) { config.clock?.pause?.(); return; }
    if (config.clock?.play) { config.clock.play(); return; }
    localTime = localReading();
    localAnchor = performance.now();
    localRate = sliderSpan/10000;
    playing = !playing;
    paint();
    schedule();
  }
  function seek(t) {
    if (!Number.isFinite(t)) return;
    // Focusing the time editor can reveal the plot before its visibility notification arrives.
    if (config.clock?.seek) {
      config.clock.seek(t);
      if (!visible) paint(true);
    } else {
      localTime = t; localAnchor = performance.now(); lastTick = 0;
      paint(true);
    }
  }
  function stopPlayback() {
    config.clock?.pause?.();
    playing = false;
    stop();
    seek(0);
  }
  function commitTime(input) {
    if (timeDraft === null) return;
    const t = input.valueAsNumber / c.port.femtosecondsPerUnit;
    timeDraft = null;
    seek(t);
    input.value = displayedFs;
  }
  function timeKey(event) {
    if (event.key === 'Enter') { event.preventDefault(); commitTime(event.currentTarget); }
    if (event.key === 'Escape' && timeDraft !== null) {
      event.stopPropagation();
      timeDraft = null;
      event.currentTarget.value = displayedFs;
    }
  }
  function syncFullscreen() {
    fullscreen = figure.matches(':fullscreen') || figure.getRootNode().fullscreenElement === figure;
  }
  async function showView(next) {
    const previous = c.view;
    change('view',next);
    await afterRender();
    const target = next === 'all' ? '[data-view="'+previous+'"] [data-action=maximize]' : '[data-action=overview]';
    (figure.querySelector(target) ?? figure.querySelector('[data-action=expand],[data-action=fullscreen]'))?.focus({preventScroll:true});
  }
  async function toggleFullscreen() {
    fullError = false;
    try {
      if (fullscreen) await document.exitFullscreen();
      else await figure.requestFullscreen();
    } catch { fullError = true; }
  }
  function fillWindow(value) {
    if (value) placeholder = figure.getBoundingClientRect().height;
    expanded = value;
    figure.getRootNode().host.toggleAttribute('data-window-filled',value);
    if (!value) figure.querySelector('[data-action=expand]')?.focus({preventScroll:true});
  }
  function windowKey(event) {
    if (event.key === 'Escape' && navigationOpen && event.composedPath().includes(figure)) {
      navigationOpen = false;
      navigationButton?.focus({preventScroll:true});
      event.preventDefault();
      return;
    }
    if (event.key==='Escape' && parts && !expanded && !fullscreen) {
      closeParts();event.preventDefault();return;
    }
    if (!expanded || fullscreen) return;
    if (event.key === 'Escape') { fillWindow(false); return; }
    if (event.key !== 'Tab') return;
    const stops = [...figure.querySelectorAll('button:not(:disabled), select, input, summary, [tabindex="0"]')]
      .filter(el=>el.getClientRects().length);
    const active = figure.getRootNode().activeElement;
    if (event.shiftKey ? active === stops[0] : active === stops.at(-1)) {
      event.preventDefault();
      (event.shiftKey ? stops.at(-1) : stops[0]).focus();
    }
  }
  let localControls = $state.raw(null);
  const controlsTarget = $derived(c.controlsTarget ?? localControls);
  $effect(() => {
    const target = controlsTarget;
    if (!target) return;
    const panel = untrack(() => mount(EvolvingWavefunctions, {target, props:{
      settings, change, refresh:mixed, rewind:()=>seek(0), showParts,
      get showingParts() {return !!parts;},
      get wheelMode() { return wheelMode; },
      get hidden() { return expanded || fullscreen; },
      get collapsed() { return collapsed; },
      get plotId() { return c.controlsTarget ? figure?.getRootNode().host.id : figureId; },
      toggleCollapsed: () => change('collapsed', !collapsed)
    }}));
    return () => { unmount(panel); };
  });

  onMount(() => {
    const host = figure.getRootNode().host;
    canFullscreen = !!document.fullscreenEnabled && !!figure.requestFullscreen;
    const unsubscribe = settings.subscribe(configure);
    const unsubscribeClock = playback.subscribe(follow);
    const intersection = new IntersectionObserver(entries => {
      visible = entries.at(-1).isIntersecting;
      if (visible) paint();
      schedule();
    });
    intersection.observe(figure);
    document.addEventListener('keydown',windowKey);
    document.addEventListener('fullscreenchange',syncFullscreen);
    return () => {
      stop(); unsubscribe(); unsubscribeClock(); intersection.disconnect();
      if (parts && resumeClock) config.clock?.play?.();
      host.removeAttribute('data-window-filled');
      document.removeEventListener('keydown',windowKey);
      document.removeEventListener('fullscreenchange',syncFullscreen);
    };
  });
</script>

{#if !c.controlsTarget}<div bind:this={localControls}></div>{/if}
{#if expanded}<div aria-hidden="true" style:height={placeholder+'px'}></div>{/if}
<figure bind:this={figure} id={figureId} hidden={collapsed} aria-labelledby={navigationId+'-title'} class:expanded class:fullscreen class:overview={all} style:--planck-ink={c.high ? '#383838' : '#e0e0e0'}>
  <figcaption class="controls">
    <h2 id={navigationId+'-title'}>{parts ? studyWords.study : words[c.view]}</h2>
    <div class="size">
      {#if parts}
        <button type="button" data-action="back-to-views" aria-label={studyWords.back} title={studyWords.back} onclick={()=>closeParts()}>
          <svg aria-hidden="true" viewBox="0 0 16 16"><path d="M7 2 1 8l6 6M2 8h13"/></svg>
          <span>{studyWords.back}</span>
        </button>
      {:else if !all}
        <button type="button" data-action="overview" aria-label={words.backToGrid} title={words.backToGrid} onclick={()=>showView('all')}>
          <svg aria-hidden="true" viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="13" height="13" rx="1"/><path d="M8 1.5v13M1.5 8h13"/></svg>
          <span>{words.backToGrid}</span>
        </button>
      {/if}
      {#if !fullscreen}
        <button type="button" data-action="expand" aria-label={expanded ? words.collapse : words.expand}
          title={expanded ? words.collapse : words.expand} aria-expanded={expanded} onclick={()=>fillWindow(!expanded)}>
          <svg aria-hidden="true" viewBox="0 0 16 16"><rect x="1.5" y="2.5" width="13" height="11" rx="1"/><path d="M2 5.5h12"/></svg>
          <span>{expanded ? words.collapse : words.expand}</span>
        </button>
      {/if}
      {#if canFullscreen}
        <button type="button" data-action="fullscreen" aria-label={fullscreen ? words.exitFull : words.full}
          title={fullscreen ? words.exitFull : words.full} onclick={toggleFullscreen}>
          <svg aria-hidden="true" viewBox="0 0 16 16">
            <path d={fullscreen ? 'M1 5h4V1m6 0v4h4m0 6h-4v4M5 15v-4H1' : 'M1.5 6V1.5H6m4.0 0h4.5V6m0 4v4.5H10m-4 0H1.5V10'}/>
          </svg>
          <span>{fullscreen ? words.exitFull : words.full}</span>
        </button>
      {/if}
      {#if !parts}
      <button type="button" class="more" bind:this={navigationButton} aria-label={nav.navigation} title={nav.navigation}
        aria-expanded={navigationOpen} aria-controls={navigationId} onclick={()=>navigationOpen=!navigationOpen}>...</button>
      {/if}
    </div>
  </figcaption>
  {#if !parts && !status && !expanded && !fullscreen && !collapsed}
    <ResizeEdge label={words.viewsHeight} bounds={heightBounds} resize={h=>requestedHeight=h} reset={()=>requestedHeight=null}/>
  {/if}
  <div class="navigation-options" id={navigationId} hidden={!navigationOpen}>
    {#if !status && (!linked || c.clock?.pause)}
      <div class="playback">
        <div class="transport-buttons">
          <button type="button" aria-pressed={playing || linked} aria-label={words[playbackAction]}
            title={words[playbackAction]} onclick={toggle}>{@html playbackIcons[playbackAction]}</button>
          <button type="button" aria-label={words.stop} title={words.stop} onclick={stopPlayback}>{@html playbackIcons.stop}</button>
        </div>
        <div class="time-controls">
          <label>{words.time} <input aria-label={words.time} type="range" min={-Math.max(1,Math.ceil(-frame.time/sliderSpan))*sliderSpan}
            max={Math.max(1,Math.ceil(frame.time/sliderSpan))*sliderSpan} aria-valuetext={displayedFs+'\u00a0fs'}
            step="any" value={frame.time} oninput={e=>seek(e.currentTarget.valueAsNumber)}></label>
          <label><input name="time" type="number" step="any" aria-label={words.timeFs}
            value={timeDraft ?? displayedFs} oninput={e=>timeDraft=e.currentTarget.value}
            onblur={e=>commitTime(e.currentTarget)} onkeydown={timeKey}>&nbsp;{@html formula.timeUnit}</label>
        </div>
      </div>
    {/if}
    {#if all || ['heatmap','phaseDensity'].includes(c.view)}<p>{words.navigate}</p>{/if}
    {#if all || ['surface','scatter3d'].includes(c.view)}<p>{words.rotate}</p>{/if}
    <label>{nav.wheel} <select bind:value={wheelMode}>
      <option value="auto">{nav.automatic}</option><option value="pan">{nav.pan}</option><option value="zoom">{nav.zoom}</option>
    </select></label>
  </div>
  {#if fullError}<p role="status">{words.fullError}</p>{/if}
  {#if parts}
    <StationaryComponents study={parts} lang={c.lang} {wheelMode} {snapshotTime}
      running={playing || linked} clock={partClock} fs={c.port.femtosecondsPerUnit} light={c.high}/>
  {:else if status}
    <div class="notice">
      <p role="status">{words[status]}</p>
    </div>
  {:else}
    <div class="plots" bind:this={plots} style:--view-height={requestedHeight === null ? undefined : requestedHeight+'px'}>
      {#each views as view (view)}
        <QuantumPanel {view} {heatBounds} {wheelMode} sampleWindow={paint} scene={frame.scenes[view]} cameras={cameras[view]}
          high={c.high} lang={c.lang} {words} time={frame.time*c.port.femtosecondsPerUnit} {revision}
          overview={all} select={showView} {canSeparate} separate={c.separate} split={value=>change('separate',value)}
          {splitLabel}
          secondWaveLabel={abovePotential ? nav.complementary : words.reflected}/>
      {/each}
    </div>
  {/if}
</figure>
<style>
  :host{display:block;min-width:0;color:var(--schroedinger-text,#192d39)}
  figure[hidden]{display:none}
  figure{position:relative;box-sizing:border-box;container-type:inline-size;margin:0;border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:var(--representation-radius,.5rem);
    overflow:hidden;background:var(--surface,#f6f7fa);font:.9rem/1.35 Inter,system-ui,sans-serif}
  .controls,.size{display:flex;align-items:center}
  .controls{justify-content:space-between;gap:.75rem;padding:.5rem .75rem}
  .controls h2{min-width:0;margin:0;font:500 1em/1.2 system-ui;overflow-wrap:anywhere}
  .size{flex:none;align-items:stretch;gap:.35rem;white-space:nowrap}
  .size button{display:inline-flex;align-items:center;justify-content:center;min-height:1.75rem}
  .size svg{display:none;width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.5}
  @container(max-width:30rem){
    .size button{min-width:1.85rem}
    .size [data-action] span{display:none}
    .size svg{display:block}
  }
  label{display:inline-flex;align-items:center;gap:.4rem}
  button,select{font:inherit;color:inherit;background:var(--field,#fff);border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;padding:.25rem .4rem;cursor:pointer}
  input{accent-color:var(--accent,#235470)}
  figure :global(math){font-family:"STIX Two Math Web","STIX Two Math","Cambria Math",math}
  button:focus-visible,select:focus-visible{outline:2px solid var(--accent,#4284b1);outline-offset:-2px}
  .plots{display:grid;grid-template:minmax(0,1fr)/minmax(0,1fr);height:clamp(var(--view-min,16rem),var(--view-height,clamp(32rem,75vw,49rem)),max(900px,200dvh))}
  .overview .plots{--view-min:24rem;grid-template:repeat(2,minmax(0,1fr))/repeat(2,minmax(0,1fr));
    box-sizing:border-box;border-block-start:1px solid var(--schroedinger-border,#a5b4bc);
    gap:1px;background:var(--schroedinger-border,#a5b4bc)}
  .expanded,.fullscreen{position:fixed;inset:0;z-index:1000;width:100%;height:100%;height:100dvh;border:0;
    display:flex;flex-direction:column;overscroll-behavior:contain}
  /* The figure fills the screen. A native backdrop can outlive a rapid fullscreen exit. */
  figure::backdrop{display:none}
  .expanded :global(.study),.fullscreen :global(.study){flex:1}
  .expanded .plots,.fullscreen .plots{flex:1;min-height:0;height:auto}
  .notice{margin:1rem}
  .notice p{margin:0}
  .playback,.transport-buttons,.time-controls{display:flex;align-items:center;gap:.4rem}
  .transport-buttons button{display:inline-grid;place-items:center;min-width:2rem;min-height:1.8rem}
  .playback{flex-wrap:wrap;gap:.4rem .8rem;margin-bottom:.5rem;font-variant-numeric:tabular-nums}
  .time-controls{min-width:0;max-width:100%}
  .time-controls label:first-child{min-width:0}
  .time-controls input[type=range]{width:clamp(3rem,12cqi,9rem);min-width:0}
  .time-controls input[type=number]{box-sizing:border-box;width:6rem;color:inherit;background:var(--field,#fff);
    border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;padding:.2rem .35rem;font:inherit}
  .more{min-width:2rem;letter-spacing:.06em}
  .navigation-options{padding:.2rem .75rem .65rem;font:.8rem/1.45 system-ui,sans-serif}
  .navigation-options p{max-width:70ch;margin:0 0 .4rem}
  .expanded .navigation-options,.fullscreen .navigation-options{box-sizing:border-box;max-height:35dvh;overflow:auto;flex:none}
  @media(max-height:500px){
    .expanded .controls,.fullscreen .controls{padding:.2rem .55rem}
  }
  @container(max-width:36rem){
    .controls{gap:.5rem;padding:.35rem .5rem;font-size:.81rem}
    .time-controls{flex-wrap:wrap}
  }
</style>
