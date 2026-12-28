<svelte:options customElement="bichromatic-lattice"/>

<script module>
  const copy = {
    en: {
      intro:'Two standing waves form a lattice. A particle hops between adjacent wells with energy J. The second wave shifts the energy of each site by Vₙ. The ratio ρ of the two periods sets the pattern.',
      hopping:'Hopping J, eV', modulation:'Modulation Δ, eV', angle:'Phase θ, °',
      title:'Aubry–André–Harper spectrum', butterfly:'Hofstadter butterfly',
      steps:'Successive approximations', phase:'Bands as the phase varies',
      sites:'Site energies', reset:'Reset view', band:'Band', gap:'Gap',
      ratio:'Period ratio', dual:'Set the self-dual point', unit:'eV',
      irrational:'Each column combines all phases of an infinite periodic lattice. Read from left to right as the period ratios approach',
      periodic:'The highlighted strip shows the bands for the selected phase. The other columns span one cycle of the spectrum.',
      inspect:'Point to a band or a gap to read its edges. Drag to pan both diagrams. Hold a mouse button and pinch or turn the wheel to zoom.'
    },
    de: {
      intro:'Zwei stehende Wellen bilden ein Gitter. Ein Teilchen springt mit der Hüpfenergie J zwischen benachbarten Mulden. Die zweite Welle verschiebt die Energie jedes Platzes um Vₙ. Das Verhältnis ρ der Perioden bestimmt das Muster.',
      hopping:'Hüpfenergie J, eV', modulation:'Modulation Δ, eV', angle:'Phase θ, °',
      title:'Aubry–André–Harper-Spektrum', butterfly:'Hofstadter-Schmetterling',
      steps:'Aufeinanderfolgende Näherungen', phase:'Energiebänder je nach Phase',
      sites:'Platzenergien', reset:'Ansicht zurücksetzen', band:'Band', gap:'Lücke',
      ratio:'Periodenverhältnis', dual:'Selbstdualen Punkt einstellen', unit:'eV',
      irrational:'Jede Spalte vereinigt alle Phasen eines unendlichen periodischen Gitters. Von links nach rechts nähert sich das Periodenverhältnis dem Wert',
      periodic:'Der hervorgehobene Streifen zeigt die Bänder bei der gewählten Phase. Die übrigen Spalten umfassen eine Periode des Spektrums.',
      inspect:'Zeigen Sie auf ein Band oder eine Lücke, um die Grenzen abzulesen. Ziehen verschiebt beide Diagramme. Zum Zoomen die Maustaste gedrückt halten und zwei Finger spreizen oder das Mausrad drehen.'
    },
    ru: {
      intro:'Две стоячие волны образуют решётку. Частица переходит между соседними ямами с энергией перескока J. Вторая волна сдвигает энергию каждого узла на Vₙ. Расположение уровней определяется отношением периодов ρ.',
      hopping:'Энергия перескока J, эВ', modulation:'Модуляция Δ, эВ', angle:'Фаза θ, °',
      title:'Спектр Обри — Андре — Харпера', butterfly:'Бабочка Хофштадтера',
      steps:'Последовательные приближения', phase:'Зависимость зон от фазы',
      sites:'Энергии узлов', reset:'Сбросить вид', band:'Зона', gap:'Щель',
      ratio:'Отношение периодов', dual:'Установить самодвойственную точку', unit:'эВ',
      irrational:'Каждый столбец объединяет спектры бесконечной периодической решётки по всем фазам. Слева направо отношение периодов приближается к',
      periodic:'В выделенной полосе показаны зоны при выбранной фазе. Остальные столбцы охватывают один период изменения спектра.',
      inspect:'Наведите указатель на зону или щель, чтобы увидеть её границы. Перетаскивайте для сдвига обеих диаграмм. Для изменения масштаба удерживайте кнопку мыши и вращайте колёсико или используйте щипок.'
    }
  };
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi));
  const ranges = [
    {name:'hopping', label:'hopping', min:.10, max:3, step:.01},
    {name:'modulation', label:'modulation', min:0, max:6, step:.01},
    {name:'phase', label:'angle', min:0, max:360, step:1}
  ];
  const short=x=>String(+x.toFixed(7)).replace('-','−');
</script>

<script>
  import { onMount } from 'svelte';
  import { HarperBands, periodRatios } from './build/js/solver.mjs';
  import { plotNavigation } from './plot-navigation.js';
  import { butterfly, chartBox, bandProbe, renderSites, renderSpectrum } from './harper-charts.js';
  import { hamiltonian, potential, cellIndex, siteEnergy, spectrumEnergy, ratioFraction, dualPoint, reducedPhase } from './labels.tex';

  let {language='en'}=$props();
  const words=$derived(copy[language] ?? copy.en);
  let parameters=$state({hopping:1, modulation:2, phase:0}), ratio=$state('sqrt2');
  const {hopping, modulation, phase}=$derived(parameters);
  function set(field,input) {
    const value=input.valueAsNumber;
    if (Number.isFinite(value)) parameters[field.name]=clamp(value,field.min,field.max);
    if (input.type==='number') input.value=parameters[field.name].toFixed(field.step===1 ? 0 : 2);
  }
  const family=$derived(new HarperBands(hopping,modulation,'sqrt2'));
  const solver=$derived(new HarperBands(hopping,modulation,ratio));
  const irrational=$derived(solver.irrational);
  const selected=$derived(ratio==='sqrt2' ? '√2' : ratio==='golden' ? 'φ' : ratio);
  const names=$derived(solver.ratios);
  const q=$derived(+names.at(-1).split('/')[1]);
  const cycle=$derived((phase*q%360)/360);
  const fraction=$derived(solver.frequency%1);
  const columns=$derived(irrational ? names.map((_,i)=>solver.spectrum(i)) :
    Array.from({length:145},(_,i)=>solver.periodic(i*360/(144*q))));
  const choice=$derived(irrational ? columns.at(-1) : solver.periodic(phase));
  const extent=$derived(1.055*(2*hopping+modulation));
  let overview=$state.raw([]), theme=$state(0), target=$state(), sites=$state(), atlas=$state();
  let probe=$state(null), zoom=$state(1), centre=$state(0);
  const lo=$derived(extent*(centre-zoom)), hi=$derived(extent*(centre+zoom));
  const detail=$derived.by(()=>{
    if (!probe) return '';
    const {index,energy,left}=probe;
    const data=left ? overview : columns;
    const i=clamp(index,0,data.length-1);
    const interval=bandProbe(!left && index<0 ? choice : data[i],energy);
    const numbers=interval ? (interval.band ? words.band : words.gap)+'  '+short(interval.lo)+' … '+short(interval.hi) :
      'E = '+short(energy);
    const column=left ? 'ρ mod 1 = '+short(i/(data.length-1)) : irrational ? names[i] :
      'θ = '+short(index<0 ? phase : 360*i/(q*(data.length-1)))+'°';
    return column+'   ·   '+numbers+'\u00a0'+words.unit;
  });
  $effect(()=>butterfly(family,data=>{overview=data;}));
  onMount(()=>{
    const refresh=()=>{theme++;};
    const observer=new MutationObserver(refresh);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:['class','style','data-theme']});
    document.fonts.addEventListener('loadingdone',refresh);
    window.addEventListener('resize',refresh);
    return ()=>{ observer.disconnect(); window.removeEventListener('resize',refresh); document.fonts.removeEventListener('loadingdone',refresh); };
  });

  function reset() { zoom=1; centre=0; probe=null; }
  function navigate(node,left) {
    return plotNavigation(node,{
      screenRect(){
        const rect=node.getBoundingClientRect(), box=chartBox(rect.width,rect.height);
        return {left:rect.left+box.x,top:rect.top+box.y,width:box.w,height:box.h};
      },
      resetWindow:reset,
      navigate(u,v,du,dv,scale) {
        const next=clamp(zoom*scale,0.00001,1);
        centre=clamp(centre+(zoom-next)*(2*v-1)-2*dv*next,next-1,1-next);
        zoom=next;
        probe=null;
      },
      probe(p) {
        if (!p) { probe=null; return; }
        const {w}=chartBox(node.clientWidth,node.clientHeight);
        const index=left ? Math.round((overview.length-1)*p.u) :
          irrational ? Math.floor(columns.length*p.u) :
          p.u*w>w-30 ? -1 : Math.round((columns.length-1)*p.u*w/(w-36));
        probe={left,index,energy:lo+p.v*(hi-lo)};
      }
    });
  }

  let aw=$state(0), ah=$state(0), tw=$state(0), th=$state(0), sw=$state(0), sh=$state(0);
  $effect(()=>{
    theme;
    if (aw && ah && overview.length)
      renderSpectrum(atlas,aw,ah,{mode:'ratio',lo,hi,columns:overview,marker:fraction,probe});
  });
  $effect(()=>{
    theme;
    if (tw && th) renderSpectrum(target,tw,th,{mode:irrational?'steps':'phase',lo,hi,columns,names,choice,marker:cycle,probe});
  });
  $effect(()=>{
    theme;
    if (sw && sh) renderSites(sites,sw,sh,solver,phase,modulation);
  });
</script>

<section class="lattice" lang={language} aria-label={words.title}>
  <div class="explanation">
    <div>{words.intro}</div>
    <div class="equations">{@html hamiltonian}{@html potential}</div>
  </div>
  <div class="parameters">
    <label class="ratio">{words.ratio} ρ
      <select id="ratio" bind:value={ratio}>
        {#each periodRatios.get() as key}
          <option value={key}>{key==='sqrt2' ? '√2' : key==='golden' ? 'φ = (1 + √5) / 2' : key}</option>
        {/each}
      </select>
    </label>
    {#each ranges as field}
      <div class="control">
        <label id={field.name+'-label'} for={field.name}>{words[field.label]}</label>
        <input type="number" id={field.name} name={field.name} min={field.min} max={field.max} step={field.step}
          value={parameters[field.name].toFixed(field.step===1 ? 0 : 2)} onchange={e=>set(field,e.currentTarget)}/>
        <input type="range" min={field.min} max={field.max} step={field.step} value={parameters[field.name]}
          aria-labelledby={field.name+'-label'} oninput={e=>set(field,e.currentTarget)}/>
      </div>
    {/each}
  </div>
  <header>
    <strong>{words.title}</strong>
    <span title={words.ratio}>ρ = {selected}{irrational ? ' ≈ '+short(solver.frequency) : ''}</span>
    <span class="space"></span>
    {#if zoom<1}<button type="button" onclick={reset}>{words.reset}</button>{/if}
    <button class="dual" type="button" onclick={()=>parameters.modulation=2*hopping} disabled={modulation===2*hopping}
      title={words.dual} aria-label={words.dual}>{@html dualPoint}</button>
  </header>
  <div class="diagrams">
    <figure>
      <figcaption>{words.butterfly}</figcaption>
      <div class="axes"><span>{@html spectrumEnergy}</span><span>{@html ratioFraction}</span></div>
      <canvas class="butterfly" aria-label={words.butterfly} data-wheel="auto" data-columns={overview.length}
        bind:this={atlas} bind:clientWidth={aw} bind:clientHeight={ah} use:navigate={true} tabindex="0"></canvas>
    </figure>
    <figure>
      <figcaption>{irrational ? words.steps : words.phase}</figcaption>
      <div class="axes"><span>{@html spectrumEnergy}</span><span>{#if irrational}p/q{:else}{@html reducedPhase}{/if}</span></div>
      <canvas class="spectrum" data-wheel="auto" aria-label={irrational ? words.steps : words.phase}
        data-ratios={names.join(' ')} data-bands={q} bind:this={target}
        bind:clientWidth={tw} bind:clientHeight={th} use:navigate={false} tabindex="0"></canvas>
    </figure>
  </div>
  <div class="readout">{detail || words.inspect}</div>
  <p>{irrational ? words.irrational+' '+selected+'.' : words.periodic}</p>
  <figure>
    <figcaption>{words.sites}</figcaption>
    <div class="axes"><span>{@html siteEnergy}</span><span>{@html cellIndex}</span></div>
    <canvas class="sites" aria-label={words.sites} bind:this={sites} bind:clientWidth={sw} bind:clientHeight={sh}></canvas>
  </figure>
</section>

<style>
  :host { display:block; min-width:0; color:inherit; font:inherit; }
  * { box-sizing:border-box; }
  .explanation { padding:.85rem 1rem; }
  .equations { display:flex; flex-wrap:wrap; gap:.6rem 3rem; justify-content:center; padding-top:.8rem; }
  .parameters { display:grid; grid-template-columns: .8fr repeat(3,minmax(0,1.3fr)); gap:1.35rem;
    padding:.85rem 1rem; border-block:1px solid var(--rule,GrayText); }
  .ratio,.control { display:grid; align-items:center; gap:.2rem .4rem; font-size:.94rem; }
  .control { grid-template-columns:1fr auto; }
  input,select { color:inherit; font:inherit; min-width:0; accent-color:var(--accent,Highlight); }
  input[type=number],select { padding:.2rem .4rem; border-radius:.25rem; background:var(--field,Canvas);
    border:1px solid var(--rule,GrayText); font-variant-numeric:tabular-nums; }
  input[type=number] { width:5.25rem; }
  input[type=range] { width:100%; margin:0; grid-column:1/-1; }
  @container(max-width:66rem) { .parameters { grid-template-columns:repeat(2,minmax(0,1fr)); gap:.8rem 1.25rem; } }
  @container(max-width:39rem) { .parameters { grid-template-columns:minmax(0,1fr); } .ratio { grid-template-columns:1fr auto; } }
  @container(max-width:22rem) { .equations { font-size:.82rem; } .ratio { grid-template-columns:1fr; } }
  .lattice { margin:1.2rem 0 1.8rem; border:1px solid var(--rule,GrayText); border-radius:.5rem;
    background:var(--surface,Canvas); overflow:hidden; container-type:inline-size; }
  header,figcaption { display:flex; flex-wrap:wrap; align-items:center; gap:.3rem .9rem; border-bottom:1px solid var(--rule,GrayText); }
  header { padding:.42rem .85rem; background:var(--page,Canvas); }
  header span { font-size:.94rem; font-variant-numeric:tabular-nums; }
  .space { flex:1; }
  button { background:var(--field,ButtonFace); border:1px solid var(--rule,ButtonBorder); border-radius:.24rem;
    color:inherit; font:inherit; font-size:.85rem; min-height:1.85rem; cursor:pointer; padding:.15rem .5rem; }
  .dual:disabled { border-color:var(--lattice-selection,currentColor); color:var(--lattice-selection,currentColor); cursor:default; }
  .diagrams { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); }
  figure { position:relative; margin:0; min-width:0; background:var(--lattice-paper,Canvas); }
  figcaption { font-size:.93rem; font-weight:550; background:var(--surface,Canvas); justify-content:center; padding:.34rem .5rem; }
  figure + figure { border-inline-start:1px solid var(--rule,GrayText); }
  .axes { display:flex; justify-content:space-between; align-items:center; padding:.36rem .9rem 0; line-height:1.1; }
  .lattice :global(math) { font-family:"STIX Two Math","Cambria Math",math; font-size:1.125em; }
  canvas { display:block; width:100%; height:clamp(21rem,40cqw,31rem); cursor:crosshair; }
  canvas:focus-visible, button:focus-visible { outline:2px solid var(--accent,Highlight); outline-offset:-2px; }
  canvas.sites { height:10rem; cursor:auto; }
  p,.readout { padding:.5rem .85rem; margin:0; font-size:.9rem; }
  .readout { border-top:1px solid var(--rule,GrayText); color:var(--muted,CanvasText); padding-bottom:0; font-variant-numeric:tabular-nums; }
  p { border-bottom:1px solid var(--rule,GrayText); }
  @container(max-width:50rem) {
    .diagrams { grid-template-columns:minmax(0,1fr); }
    figure + figure { border-inline-start:0; border-top:1px solid var(--rule,GrayText); }
    canvas { height:clamp(17rem,72cqw,26rem); }
  }
</style>
