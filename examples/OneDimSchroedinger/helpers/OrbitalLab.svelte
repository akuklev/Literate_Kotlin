<script>
  import { untrack } from 'svelte';
  import { writable } from 'svelte/store';
  import { OrbitalPort } from './build/js/solver.mjs';
  import { playbackIcons } from './playback-icons.js';
  import math from './orbital-labels.tex';
  import OrbitalView from './OrbitalView.svelte';
  import RadialPlot from './RadialPlot.svelte';

  let { lang, potential, epoch, dimensions, playback, light, words, choices = $bindable() } = $props();
  const refs = {
    ell:'https://en.wikipedia.org/wiki/Azimuthal_quantum_number',
    total:'https://phys.libretexts.org/Bookshelves/Quantum_Mechanics/Quantum_Mechanics_(Fowler)/04%3A_Angular_Momentum_Spin_and_the_Hydrogen_Atom/4.07%3A_Adding_Angular_Momenta#Adding_a_Spin_to_an_Orbital_Angular_Momentum',
    projection:'https://en.wikipedia.org/wiki/Total_angular_momentum_quantum_number',
    radial:'https://chemistry.csueastbay.edu/~pfleming/chem/352/chap06/wavefunctions.htm',
    spin:'https://en.wikipedia.org/wiki/Spin_quantum_number#Electron_spin',
    equation:'https://en.wikipedia.org/wiki/Particle_in_a_spherically_symmetric_potential',
    harmonics:'https://en.wikipedia.org/wiki/Spherical_harmonics#Visualization_of_the_spherical_harmonics',
    impact:'https://en.wikipedia.org/wiki/Impact_parameter'
  };

  // A standalone element can also play without a stationary plot.
  function localClock() {
    const frames = writable({running:false,time:0});
    let time=0, running=false, raf, then;
    function frame(now) {
      time += (now-then)*Math.PI/10000;
      then=now;
      frames.set({running,time});
      raf=requestAnimationFrame(frame);
    }
    function play() {
      if (running) return;
      running=true; then=performance.now();
      raf=requestAnimationFrame(frame);
    }
    function pause() { running=false; cancelAnimationFrame(raf); frames.set({running,time}); }
    function seek(t) { time=t; frames.set({running,time}); }
    return {frames,play,pause,seek};
  }
  const ownClock = localClock();
  const clock = $derived(playback ?? ownClock);
  $effect(() => {
    if (!playback) ownClock.play();
    return () => ownClock.pause();
  });
  const frames = $derived(clock.frames);

  const fmt = n => Number(n.toPrecision(5)).toString().replace('-','−');
  const half = n => String(n).replace('-','−')+'/2';
  const letter = l => 'spdfghiklmnoqrtuvwxyz'[l] ?? '';
  const port = $derived.by(() => {
    epoch; // The shared profile was replaced even when the element identity stayed the same.
    return new OrbitalPort(potential, dimensions);
  });
  const counts = $derived(Array.from(port.angularCounts()));
  const open = $derived(Number.isFinite(port.threshold));
  const sphericalWell = $derived(['box','well','wall'].includes(port.kind));
  const families = $derived([
    ...(counts.length ? ['bound'] : []),
    ...(counts.some(n => n>1) ? ['coherent'] : []),
    ...(port.kind==='oscillator' ? ['oscillator'] : []),
    ...(open ? ['incoming','travelling','packet'] : [])
  ]);
  const family = $derived(families.includes(choices.family) ? choices.family : families[0]);
  const beam = $derived(['incoming','travelling','packet'].includes(family));
  const moving = $derived(family==='travelling' || family==='packet');
  const complementary = $derived(moving || port.coulomb);
  const planeWave = $derived(family==='incoming' && choices.plane);
  const fixedAngular = $derived(family==='bound' || family==='coherent');
  const available = $derived(counts.map((n,l) => l).filter(l => counts[l] > (family==='coherent' ? 1 : 0)));
  const ell = $derived(available.includes(choices.ell) ? choices.ell : (available.at(-1) ?? 0));
  const levels = $derived(fixedAngular ? Array.from(port.levels(ell)) : []);
  const nodes = $derived(Math.min(choices.nodes,levels.length-1));
  const mean = $derived(Math.min(choices.mean ?? Math.min(1,(levels.length-1)/2),levels.length-1));
  const j = $derived(ell*2+(choices.aligned || ell===0 ? 1 : -1));
  const mj = $derived(Math.max(-j,Math.min(j,choices.twiceM)));
  const projections = $derived(Array.from({length:j+1},(_,i) => 2*i-j));
  const basis = $derived(ell===0 ? 0 : choices.basis);
  const energy = $derived(port.threshold + choices.kinetic);
  const width = $derived(choices.spread*Math.sqrt(port.kinetic/choices.kinetic));
  const reach = $derived(Math.floor(400*width)/100);
  const impact = $derived(Math.max(-reach,Math.min(reach,choices.impact)));
  // Cover the corners in both full and split views. Quantizing the radius
  // avoids a new partial-wave solve for every pixel of a resize.
  let reachFactor = $state(2.5);
  function stageSize(w,h) {
    if (!w || !h) return;
    const aspect = Math.max(w/h,h/w);
    const diagonal = Math.hypot(1,Math.max(aspect,2/aspect));
    reachFactor = Math.min(4,Math.ceil(4*1.16*diagonal)/4);
  }
  function reveal(needed) {
    // Grow in half-radius steps after a zoom-out or pan. Keeping the larger
    // table on zoom-in lets a return gesture reuse the same scattering data.
    if (needed>reachFactor) reachFactor=Math.min(4,Math.ceil(2*needed)/2);
  }
  const field = $derived.by(() => {
    if (!family) return null;
    if (planeWave) return port.scatter('plane',energy,2.7,0,reachFactor);
    if (beam) return port.scatter(family,energy,choices.spread,impact,reachFactor);
    if (family==='oscillator') return port.oscillator(choices.major*port.length,choices.minor*port.length);
    return port.orbital(ell,nodes,j,mj,family==='coherent',family==='coherent' ? mean : 0);
  });
  const spin = $derived(choices.spin===1 && field?.upProbability===0 || choices.spin===2 && field?.upProbability===1 ? 0 : choices.spin);
  // Both boundaries use the same material. Only the enclosed mass changes.
  const surfaces = new Map([[4,50],[3,90]]);
  const palette = $derived(family==='incoming' && surfaces.has(choices.palette) ? 1 :
    choices.palette ?? (fixedAngular && dimensions===3 ? 2 : 1));
  const percent = $derived(surfaces.get(palette) ?? 0);
  const options = $derived({
    light, palette:percent ? 3 : palette, probability:percent/100,
    spin, basis, exposure:choices.exposure, cut:choices.cut && dimensions===3,
    separate:choices.separate && beam, complementary, showPotential:beam && choices.showPotential
  });

  // Yield between small batches and drop unfinished work when a slider moves.
  let ready=$state.raw(null), progress=$state(0), samples=$state.raw(null);
  let preparedBy;
  $effect(() => {
    const next=field, owner=port;
    const old=untrack(()=>ready);
    const growing=old?.bands && preparedBy===owner && old.family===next?.family &&
      old.radius<next.radius && old.focus===next.focus && old.energy===next.energy && old.impact===next.impact;
    // Leave the central part visible as the outer samples are prepared.
    if (!growing) ready=null;
    progress=0; samples=null;
    if (!next) return;
    let timer;
    function prepare() {
      const end=performance.now()+10;
      while (next.prepared<next.bands && performance.now()<end) next.prepareBand();
      if (next.prepared===next.bands) {preparedBy=owner;ready=next;}
      else {
        progress=next.prepared/next.bands;
        timer=setTimeout(prepare,0);
      }
    }
    if (next.bands>1 && next.prepared<next.bands) timer=setTimeout(prepare,65);
    else prepare();
    return () => clearTimeout(timer);
  });

  function selectFamily(value) {
    choices.family=value;
    if (['travelling','packet'].includes(value)) clock.seek(0);
  }
  function launch() { clock.seek(0); clock.play(); }
  function stop() { clock.pause(); clock.seek(0); }
  const elapsed = $derived($frames.time*port.femtosecondsPerUnit);
  const action = $derived($frames.running ? 'pause' : 'play');
  let editingTime=$state(null);
  function commitTime(input) {
    if (editingTime!==null && Number.isFinite(input.valueAsNumber))
      clock.seek(input.valueAsNumber / port.femtosecondsPerUnit);
    editingTime=null;
  }
  function timeKey(e) {
    if (e.key==='Enter') { e.preventDefault(); commitTime(e.target); }
    if (e.key==='Escape') editingTime=null;
  }
  const note = $derived(family==='oscillator' ? words.harmonicNote : family==='coherent' ? words.radialNote :
    family==='packet' ? words.packetNote : family==='travelling' ? words.travellingNote : '');
</script>

<div class="lab" data-family={family} data-ready={!!ready && ready===field}>
  <div class="visual">
    <OrbitalView {words} {lang} {stageSize} {reveal} {options} field={ready} {frames} {progress} {dimensions} radial={a => samples=a}/>
    <div class="transport">
      <button type="button" aria-label={words[action]} title={words[action]} onclick={() => clock[action]()}>
        {@html playbackIcons[action]}
      </button>
      <button type="button" aria-label={words.stop} title={words.stop} onclick={stop}>{@html playbackIcons.stop}</button>
      <label>{words.timeFs}
        <input type="number" step="any" name="time" value={editingTime ?? Number(elapsed.toFixed(5))}
          oninput={e => editingTime=e.target.value} onblur={e => commitTime(e.target)} onkeydown={timeKey}/>
      </label>
      {#if moving}
        <button type="button" onclick={launch}>{words.launch}</button>
      {/if}
      {#if field}
        <span class="energy">{@html field.staticField ? math.energy : math.average} = {fmt(field.energy)} eV</span>
      {/if}
    </div>
  </div>
  <div class="controls">
    <label class="row">{words.source}
      <select name="family" value={family} onchange={e => selectFamily(e.target.value)}>
        {#each families as key}
          <option value={key}>{words[key]}</option>
        {/each}
      </select>
    </label>
    {#if !counts.length}<p>{words.none}</p>{/if}
    {#if fixedAngular}
      <div class="quantum">
        <div>
          {#if dimensions===3}
            <a href={refs.ell} target="_blank" rel="noopener noreferrer" title={words.angular} aria-label={words.angular}>{@html math.ell}</a>
          {:else}
            <span title={words.angular}>{@html math.magnitude}</span>
          {/if}
          <select name="ell" aria-label={words.angular} value={ell} onchange={e => choices.ell=+e.target.value}>
            {#each available as l}<option value={l}>{l}{dimensions===3 && letter(l) ? ' ('+letter(l)+')' : ''}</option>{/each}
          </select>
        </div>
        {#if dimensions===3}
          <div>
            <a href={refs.total} target="_blank" rel="noopener noreferrer" title={words.total} aria-label={words.total}>{@html math.j}</a>
            <select name="j" aria-label={words.total} value={j} onchange={e => choices.aligned=+e.target.value>2*ell}>
              {#if ell>0}<option value={2*ell-1}>{half(2*ell-1)}</option>{/if}
              <option value={2*ell+1}>{half(2*ell+1)}</option>
            </select>
          </div>
          <div>
            <a href={refs.projection} target="_blank" rel="noopener noreferrer" title={words.projection} aria-label={words.projection}>{@html math.mj}</a>
            <select name="mj" aria-label={words.projection} value={mj} onchange={e => choices.twiceM=+e.target.value}>
              {#each projections as m}<option value={m}>{half(m)}</option>{/each}
            </select>
          </div>
        {:else if ell}
          <label>{words.rotation}
            <select name="basis" bind:value={choices.basis}>
              {#each [words.plus,words.minus,words.cosine,words.sine] as name,i}<option value={i}>{name}</option>{/each}
            </select>
          </label>
        {/if}
      </div>
      {#if family==='bound'}
        <div class="row">
          <a href={refs.radial} target="_blank" rel="noopener noreferrer">{words.radial}</a>
          <select name="level" aria-label={words.radial} value={nodes} onchange={e => choices.nodes=+e.target.value}>
            {#each levels as e,q}
              <option value={q}>{port.coulomb && dimensions===3 ? (ell+q+1)+letter(ell) : 'nᵣ = '+q} · {fmt(e)} eV</option>
            {/each}
          </select>
        </div>
      {:else}
        <div class="slider">
          <a href={refs.radial} target="_blank" rel="noopener noreferrer">{words.meanNodes}</a>
          <span>{mean.toFixed(2)}</span>
          <input type="range" name="mean" aria-label={words.meanNodes} min="0" max={levels.length-1} step=".01" value={mean}
            oninput={e => choices.mean=e.target.valueAsNumber} />
        </div>
      {/if}
      {#if dimensions===3}
        <div class="row">
          <a href={refs.spin} target="_blank" rel="noopener noreferrer">{words.spin}</a>
          <select name="spin" aria-label={words.spin} value={spin} onchange={e => choices.spin=+e.target.value}>
            <option value={0}>{words.both}</option>
            <option value={1} disabled={!field.upProbability}>↑ {words.up} · {fmt(100*field.upProbability)}%</option>
            <option value={2} disabled={field.upProbability===1}>↓ {words.down} · {fmt(100*(1-field.upProbability))}%</option>
          </select>
        </div>
      {/if}
    {:else if family==='oscillator'}
      <label>{words.axisX}<span>{fmt(choices.major*port.length)} Å</span>
        <input type="range" name="major" min="0" max="6" step=".05" bind:value={choices.major}/>
      </label>
      <label>{words.axisY}<span>{fmt(choices.minor*port.length)} Å</span>
        <input type="range" name="minor" min="-6" max="6" step=".05" bind:value={choices.minor}/>
      </label>
    {:else if beam}
      <label>{words.kinetic}<span>{choices.kinetic.toFixed(2)} eV</span>
        <input type="range" name="kinetic" min=".25" max="40" step=".05" bind:value={choices.kinetic}/>
      </label>
      {#if family==='incoming'}
        <label class="check"><input type="checkbox" name="plane" bind:checked={choices.plane}/>{words.planeWave}</label>
      {/if}
      {#if !planeWave}
        <label>{words.width}<span>{fmt(width)} Å</span>
          <input type="range" name="width" min="1.5" max="6" step=".05" bind:value={choices.spread}/>
        </label>
        <div class="slider">
          <a href={refs.impact} target="_blank" rel="noopener noreferrer">{words.impact} {@html math.impact}</a>
          <span>{impact.toFixed(2).replace('-','−')} Å</span>
          <input type="range" name="impact" aria-label={words.impact} aria-valuetext={impact.toFixed(2)+' Å'}
            min={-reach} max={reach} step=".01" value={impact} list="centre"
            oninput={e => choices.impact=e.target.valueAsNumber}/>
          <datalist id="centre"><option value="0"></option></datalist>
        </div>
      {/if}
      <label class="check"><input type="checkbox" name="separate" bind:checked={choices.separate}/>{complementary ? words.splitComplementary : words.split}</label>
    {/if}
    <hr/>
    <label class="row">{words.color}
      <select name="palette" value={palette} onchange={e => choices.palette=+e.target.value}>
        <option value={0}>{words.plain}</option>
        <option value={1}>{words.hue}</option>
        <option value={2}>{words.contrast}</option>
        {#if family!=='incoming'}
          {#each surfaces as [id,p]}
            <option value={id}>{dimensions===3 ? words.shell(p) : words.contour(p)}</option>
          {/each}
        {/if}
      </select>
    </label>
    <div class="appearance">
      <label>{words.opacity}
        <input type="range" name="opacity" min="-4" max="4" step=".05" bind:value={choices.exposure}/>
      </label>
      {#if dimensions===3}
        <label class="check"><input type="checkbox" name="cut" bind:checked={choices.cut}/>{words.cut}</label>
      {/if}
    </div>
    {#if beam}
      <div class="row potential" class:light>
        <label class="check"><input type="checkbox" name="potential" bind:checked={choices.showPotential}/>{words.potentialCloud}</label>
        <div class="key" class:off={!choices.showPotential}>
          {#if palette===0}<span class="density" title={words.density}>{@html math.density}</span>{/if}
          <span>{@html math.positivePotential}</span><span class="negative">{@html math.negativePotential}</span>
        </div>
      </div>
    {/if}
    {#if fixedAngular && field}
      <RadialPlot {field} {samples} {words}/>
    {/if}
    <p>
      {#if dimensions===2}{words.plane}
      {:else if fixedAngular}{spin===0 ? words.combined : words.components}
      {/if}
      {note}
      {#if beam}
        {planeWave ? words.planeNote : words.offsetNote}
        {complementary ? words.complementaryNote : words.scatteringNote}
        {port.coulomb ? words.longRange : ''}
      {/if}
      {#if sphericalWell}{words.wellNote}{/if}
      {#if port.kind==='freehand'}{words.freehandNote}{/if}
      {#if !open && fixedAngular}{words.closed}{/if}
      {#if port.infinite && fixedAngular}{words.ladder}{/if}
    </p>
    {#if dimensions===3 && fixedAngular}
      <div class="reading">
        <a href={refs.equation} target="_blank" rel="noopener noreferrer">{words.equation}</a>
        <a href={refs.harmonics} target="_blank" rel="noopener noreferrer">{words.harmonics}</a>
      </div>
    {/if}
  </div>
</div>
<footer>
  <span>{percent ? (moving ? words.packetBoundary(percent) : words.enclosed(percent))+' '+(dimensions===3 ? words.rotate : words.navigate)
    : dimensions===3 ? words.cloud : words.navigate}</span>
  <span>{words.caption} <a href="https://lambdawaves.magic-commons.com/" target="_blank" rel="noopener noreferrer">LambdaWaves ↗</a></span>
</footer>

<style>
  *{box-sizing:border-box;min-width:0}
  .lab{display:grid;grid-template-columns:minmax(0,1.95fr) minmax(19rem,1fr)}
  .visual{display:grid;grid-template-rows:1fr auto;min-height:29rem}
  .controls{display:flex;flex-direction:column;justify-content:start;padding:.85rem 1rem;gap:.65rem;
    border-left:1px solid var(--schroedinger-border,#a5b4bc)}
  button,input,select{font:inherit;accent-color:var(--accent);color:inherit;margin:0}
  input[type=number],select,button{padding:.26rem .4rem;border:1px solid var(--rule,GrayText);border-radius:.25rem;
    background:var(--field,Canvas)}
  button,select,input[type=range],input[type=checkbox]{cursor:pointer}
  button:focus-visible,select:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--accent,#4284b1);outline-offset:1px}
  select{max-width:100%;text-overflow:ellipsis}
  .row,.transport,.appearance,label{display:flex;align-items:center;gap:.42rem}
  .row,.transport,.appearance{flex-wrap:wrap}
  .row,.appearance{justify-content:space-between}
  .appearance label:first-child{flex:1}
  .row select{flex:1 0 auto;max-width:100%}
  label:has(input[type=range]),.slider{display:grid;grid-template-columns:auto auto;gap:.16rem .45rem;align-items:center}
  label span,.slider span{margin-left:auto;font-variant-numeric:tabular-nums}
  input[type=range]{width:100%;grid-column:1/-1}
  .check{gap:.42rem;cursor:pointer}
  .key,.key span{display:flex;align-items:center;gap:.7rem}
  .key.off{visibility:hidden}
  .key span{gap:.3rem}
  .key span::before{content:'';width:.75rem;height:.75rem;border-radius:50%;background:#ffbd70}
  .key .negative::before{background:#40d9c4}
  .key .density::before{background:#9ca6ff}
  .light .key span::before{background:#994d0d}
  .light .key .negative::before{background:#056e73}
  .light .key .density::before{background:#3d2ed6}
  hr{width:100%;height:1px;border:0;background:var(--schroedinger-border,#a5b4bc);margin:0}
  .quantum{display:flex;gap:.4rem}
  .quantum>*{display:grid;flex:1;align-content:end;grid-template-rows:1fr auto;gap:.2rem}
  .quantum a{width:max-content;padding:.05rem .1rem;border-bottom:1px dotted currentColor;text-decoration:none}
  .quantum a:hover{border-bottom-style:solid}
  .reading{display:flex;flex-wrap:wrap;gap:.3rem 1rem;font-size:.82rem}
  .quantum label:has([name=basis]){flex:2}
  .quantum select{width:100%}
  .quantum :global(math){font-size:1.13rem}
  .transport,footer{border-top:1px solid var(--schroedinger-border,#a5b4bc);padding:.56rem .85rem}
  .transport button{display:inline-grid;place-items:center;min-height:1.8rem;min-width:2rem;font-size:.81rem}
  .transport input{width:6.25rem;font-variant-numeric:tabular-nums}
  .energy{margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}
  p,footer{font-size:.82rem;line-height:1.45;margin:0;color:var(--muted,inherit)}
  p:empty{display:none}
  footer{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.4rem 1.25rem}
  footer span:first-child{flex:1 1 24rem}
  a{color:var(--link,LinkText);text-underline-offset:.15em}
  footer a{white-space:nowrap}
  .lab :global(math){font-family:"STIX Two Math Web","STIX Two Math","Cambria Math",math}
  @container (max-width:46rem){
    .lab{grid-template-columns:1fr}
    .visual{min-height:0;grid-template-rows:minmax(20rem,80cqi) auto}
    .controls{border-left:0;border-top:1px solid var(--schroedinger-border,#a5b4bc)}
  }
</style>
