<script>
  import { onDestroy, untrack } from 'svelte';
  import { spectralWords } from './spectral-words.js';
  import { playbackIcons } from './playback-icons.js';
  import { componentSeries, partialSeries, scanProgress, componentGraph, phasorPlot, modeInk } from './component-plot.js';
  import { plotNavigation } from './plot-navigation.js';
  import { plotResize, short } from './spectral-graphics.js';
  import { bracket, clamp } from './spectrum-strokes.js';
  import formula from './phase-labels.tex';

  let { study, lang, wheelMode, running, clock, fs, snapshotTime, light }=$props();
  const words=$derived(spectralWords(lang));
  const size=untrack(()=>study.rows.length);
  const last=untrack(()=>study.x.length-1);
  let turned=$state.raw([]), take=$state(false);
  const target=$derived(study.reversed(Int32Array.from(turned)));
  const series=$derived(componentSeries(target,take));
  const intervals=$derived(series.rows.some(row=>!row.u.level));
  const phaseLabel=value=>String(Math.round(Math.atan2(Math.sin(value),Math.cos(value))*180/Math.PI)).replace('-','−')+'°';
  const power=p=>p<1e-14 ? '0%' : p<.00001 ? '<0.001%' : short(100*p,3)+'%';
  const title=u=>u.level ? 'n = '+u.level : (u.direction>0?'→ ':'← ')+short(u.low)+'…'+short(u.high)+' eV';
  const color=i=>modeInk(i,light);

  // Start with a visible part of the wave even for a long, sparse ladder.
  function startCount() {
    if (size<=4) return Math.min(2,Math.max(1,size-1));
    let p=0;
    for (const row of series.rows) {
      p+=row.magnitude**2;
      if (p>=.4) return row.index+1;
    }
    return 1;
  }
  let count=$state(untrack(startCount)), savedCount=untrack(()=>count);
  function startCursor() {
    // Look for a strong signal with several sizeable contributions. On a
    // packet's wide mesh a fixed fractional position can land in a tail.
    let best=0,point=Math.floor(last/2);
    for(let j=1;j<last;j++) {
      let sum=0,largest=0;
      for(let i=0;i<count;i++) {
        const a=Math.hypot(series.rows[i].re[j],series.rows[i].im[j]);
        sum+=a;largest=Math.max(a,largest);
      }
      const score=sum+(sum-largest)+.35*Math.sqrt(series.ref[j]);
      if(score>best) {point=j;best=score;}
    }
    return point;
  }
  let cursor=$state(untrack(startCursor)), savedCursor=untrack(()=>cursor);
  let scanning=$state(null), preview=$state(false), raf=0;
  let root, whole, real, arrows, width=$state(0), pageOverride=$state(null);
  const focus=$derived(scanning ?? clamp(Math.ceil(count)-1,0,size-1));
  const pageSize=$derived(width<540?1:width<830?2:4);
  const pages=$derived(Math.ceil(size/pageSize));
  const page=$derived(Math.min(pages-1,pageOverride ?? Math.floor(focus/pageSize)));
  const visible=$derived(series.rows.slice(page*pageSize,(page+1)*pageSize));
  const probe=$derived(take && (scanning!==null || preview) ? {index:focus,cursor} : null);
  const partial=$derived(partialSeries(series,count,probe));
  const current=$derived(series.rows[focus].u);
  const projection=$derived(Math.hypot(current.integralRe[cursor],current.integralIm[cursor]));
  const theta=$derived(Math.atan2(current.integralIm[cursor],current.integralRe[cursor]));
  const resultant=$derived(Math.hypot(partial.re[cursor],partial.im[cursor]));
  const phi=$derived(Math.atan2(partial.im[cursor],partial.re[cursor]));
  let view=$state.raw(null),camera=$state.raw(null),draft=$state(null);
  const scene=$derived({series,partial,cursor,focus,view,camera,running,day:light});
  let trail=[],lastProbe;
  function draw() {
    if (!root || !whole || !real || !arrows) return;
    const key=[cursor,count,turned.join(','),take].join('/');
    if (lastProbe!==key) trail=[];
    lastProbe=key;
    if (!take && running && trail.at(-1)?.t!==study.tau) {
      trail.push({re:partial.re[cursor],im:partial.im[cursor],t:study.tau});
      if (trail.length>150) trail.shift();
    }
    for (const el of root.querySelectorAll('[data-term-plot]')) componentGraph(el,series.rows[+el.dataset.termPlot],scene);
    componentGraph(real,null,scene);
    componentGraph(whole,null,scene);
    phasorPlot(arrows,scene,trail);
  }
  $effect(()=>{void page;void width;void lang;draw();});
  // A single horizontal window links all the stationary modes to their sum.
  // Panning the graph never changes the limits of the projection integral.
  function resetView() {view=null;camera=null;}
  function planeNavigation(canvas) {
    return plotNavigation(canvas,{
      screenRect:()=>canvas.getBoundingClientRect(),
      resetWindow(){camera=null;},
      navigate(u,v,du,dv,ratio) {
        const {zoom=1,dx=0,dy=0}=camera ?? {};
        const next=clamp(zoom/ratio,.5,16);
        const offset=(p,d,delta)=>clamp(p-.5+(d-p+.5)*next/zoom+delta,-next,next);
        camera={zoom:next,dx:offset(u,dx,du),dy:offset(v,dy,dv)};
      }
    });
  }
  function navigate(u,v,du,dv,ratio) {
    const {lo,hi}=view ?? series;
    const full=series.hi-series.lo, width=hi-lo;
    const next=clamp(width*ratio,full*Math.min(1,12/last),full);
    const start=clamp(lo+u*(width-next)-(du||-dv)*width,series.lo,series.hi-next);
    view=next<full*.999999 ? {lo:start,hi:start+next} : null;
  }
  function traceNavigation(canvas) {
    return plotNavigation(canvas,{
      directManipulation:true, navigate, resetWindow:resetView,
      screenRect() {
        const r=canvas.getBoundingClientRect();
        return {left:r.left+8,width:r.width-16,top:r.top,height:r.height};
      },
      scrub(u) {
        const {lo,hi}=view ?? series;
        const x=lo+(hi-lo)*clamp(u,0,1);
        const i=bracket(series.x,x);
        moveCursor(i+Number(x>(series.x[i]+series.x[i+1])/2));
      }
    });
  }

  function cancelTransition() {
    cancelAnimationFrame(raf);
    raf=0;
    scanning=null;
    preview=false;
  }
  onDestroy(cancelTransition);
  function seek(n) {
    cancelTransition();
    count=clamp(n,0,size);pageOverride=null;
    if (take) cursor=count>0?last:0;
  }
  function moveCursor(i) {
    if (take) {
      const row=focus;
      cancelTransition();
      count=row+Number(i===last);
      if (i!==last) {scanning=row;preview=true;}
      pageOverride=null;
    }
    cursor=i;
  }
  function changeMode(value) {
    if (take===value) return;
    if (value) {
      savedCursor=cursor;savedCount=Math.round(count);
      if (running) clock('toggle');
    }
    camera=null;
    take=value;
    seek(value ? 0 : savedCount);
    if (!value) cursor=savedCursor;
  }
  function reverse(i) {
    if (take) return;
    turned=turned.includes(i)?turned.filter(n=>n!==i):[...turned,i];
  }
  function turnPage(amount) {pageOverride=clamp(page+amount,0,pages-1);}
  // One explicit step reveals one addition or one projection. Only the
  // physical clock plays continuously, at the experiment's own rate.
  function step(next) {
    cancelTransition();pageOverride=null;
    const start=count, end=clamp(next,0,size);
    if (end===start || matchMedia('(prefers-reduced-motion: reduce)').matches) {seek(end);return;}
    const scan=take && end>start;
    if (scan) {
      if (running) clock('toggle');
      scanning=end-1;cursor=0;count=end-1;
    }
    const progress=scan ? scanProgress(series.rows[end-1].u) : null;
    const from=performance.now(),duration=scan ? 1850:460;
    function frame(now) {
      const t=clamp((now-from)/duration,0,1);
      const mix=.5-.5*Math.cos(Math.PI*t);
      if (scan) {
        const i=bracket(progress,mix);
        cursor=i+Number(2*mix>progress[i]+progress[i+1]);
      } else count=start+(end-start)*mix;
      if (t===1) seek(end);
      else raf=requestAnimationFrame(frame);
    }
    raf=requestAnimationFrame(frame);
  }
  function setTime(t) {
    if (!Number.isFinite(t)) return;
    trail=[];
    clock('seek',t);
  }
  function commitTime(input) {
    if (draft!==null && Number.isFinite(input.valueAsNumber)) setTime(input.valueAsNumber/fs);
    draft=null;
  }
  function timeKey(e) {
    if (e.key==='Enter') {e.preventDefault();commitTime(e.target);e.target.blur();}
    if (e.key==='Escape') {e.stopPropagation();draft=null;e.target.blur();}
  }
</script>

<section bind:this={root} bind:clientWidth={width} use:plotResize={draw}
  class="study" data-components aria-label={words.study} {lang} style:--focus={color(focus)}>
  <header>
    <div class="modes" role="group" aria-label={words.study}>
      <button type="button" data-mode="compose" aria-pressed={!take} onclick={()=>changeMode(false)}>{words.compose}</button>
      <button type="button" data-mode="decompose" aria-pressed={take} onclick={()=>changeMode(true)}>{words.decompose}</button>
    </div>
    <div class="physical">
      <span>{words.physical}</span>
      <button type="button" data-clock="toggle" aria-pressed={running} onclick={()=>clock('toggle')}
        aria-label={running?words.pause:words.play} title={running?words.pause:words.play}>
        {@html playbackIcons[running?'pause':'play']}</button>
      <button type="button" data-clock="stop" aria-label={words.restart} title={words.restart}
        onclick={()=>{trail=[];clock('stop')}}>{@html playbackIcons.stop}</button>
      <label><i>t</i> =
        <input type="number" step="any" name="time" value={draft ?? Number(study.time.toFixed(5))}
          oninput={e=>draft=e.target.value} onblur={e=>commitTime(e.target)} onkeydown={timeKey}/>
        {@html formula.timeUnit}</label>
      {#if Math.abs(snapshotTime)>1e-10}
        <button type="button" data-action="snapshot" title={words.now} aria-label={words.now}
          onclick={()=>setTime(snapshotTime)}>↶ {short(snapshotTime*fs,4)} fs</button>
      {/if}
    </div>
  </header>

  <div class="strip" class:multiple={pages>1} style:--slots={visible.length}>
    {#if pages>1}
      <button type="button" class="page" disabled={!page} aria-label={words.previousPage} onclick={()=>turnPage(-1)}>‹</button>
    {/if}
    {#each visible as row (row.index)}
      {@const i=row.index}
      {@const measuring=probe && focus===i}
      {@const unknown=take && count<=i && !measuring}
      {@const a=measuring?theta:row.angle}
      {@const amount=measuring?projection:row.magnitude}
      <div class="term" data-term={i} style:--tone={color(i)} class:focus={focus===i}
        class:scanning={scanning===i} class:inactive={count<=i && !measuring && focus!==i}>
        <button type="button" class="term-title" title={title(row.u)} onclick={()=>take?step(i+1):seek(i+1)}
          aria-label={(take?words.project:words.through)+' · '+title(row.u)}>
          <b>{title(row.u)}</b>
          {#if row.u.level}<span>{short(row.u.low,4)} eV</span>{/if}
          <output>{unknown?'':power(amount**2)}</output>
        </button>
        <div class="mini">
          <button type="button" class="dial" class:unknown disabled={take} aria-label={words.flip+' · '+title(row.u)}
            title={take?words.coefficient:words.flip} data-reverse={i} aria-pressed={turned.includes(i)} onclick={()=>reverse(i)}>
            <svg viewBox="-25 -25 50 50" aria-hidden="true">
              <circle r="21.5"/><path class="cross" d="M-24 0H24 M0 -24V24"/>
              {#if !unknown}
                <g transform={'rotate('+(-a*180/Math.PI)+')'}>
                  <path class="needle" d="M0 0H19 M13 -3L20 0L13 3"/><circle class="hub" r="2.1"/>
                </g>
              {/if}
            </svg>
            <span>{unknown?'?':amount<1e-10?'—':phaseLabel(a)}</span>
          </button>
          <div class="trace">
            <canvas data-term-plot={i} aria-label={words.real+' · '+title(row.u)}
              use:traceNavigation data-wheel={wheelMode}></canvas>
          </div>
        </div>
      </div>
    {/each}
    {#if pages>1}
      <button type="button" class="page" disabled={page===pages-1} aria-label={words.nextPage} onclick={()=>turnPage(1)}>›</button>
    {/if}
  </div>

  <div class="steps">
    <strong>{take?words.projected:words.progress}</strong>
    <div class="motion">
      <button type="button" data-step="previous" aria-label={words.previous} title={words.previous}
        disabled={count<=0 && scanning===null} onclick={()=>step(Math.ceil(count)-1)}>−</button>
      <input type="range" min="0" max={size} step="1" value={Math.round(count)} data-count
        aria-label={take?words.projected:words.progress} oninput={e=>seek(e.currentTarget.valueAsNumber)}/>
      <button type="button" data-step="next" aria-label={words.next} title={words.next}
        disabled={count>=size} onclick={()=>step(Math.floor(count)+1)}>+</button>
    </div>
    <output data-progress data-mass={partial.mass} aria-live={running || take?'off':'polite'}>
      {Math.floor(count)} / {size} · {take?words.residual:words.partial} {power(take?partial.mass:partial.probability)}
    </output>
    {#if !take && turned.length}
      <button type="button" data-action="restore-phases" onclick={()=>turned=[]}>{words.restore}</button>
    {/if}
  </div>

  <div class="work">
    <div class="curves">
      <div class="legend">
        <b>{@html take?formula.overlap:formula.partialReal}</b>
        {#if take}
          <span class="added">{words.real}</span><span class="imaginary">{words.imag}</span>
        {:else}
          <span class="added">{words.before}</span>
          <span class="complete">{words.combined}</span>
        {/if}
        {#if view || camera}<button type="button" data-action="reset-traces" onclick={resetView}>{words.reset}</button>{/if}
      </div>
      <div class="trace"><canvas data-real bind:this={real} aria-label={take?words.overlap:words.real}
        use:traceNavigation data-wheel={wheelMode}></canvas></div>
      <div class="legend">
        <b>{@html take?formula.residualDensity:formula.partialDensity}</b>
        <span class="paint">{words.densityPhase}</span><span class="complete">{take?words.input:words.combined}</span>
      </div>
      <div class="trace"><canvas data-sum bind:this={whole} aria-label={take?words.residual:words.partial}
        use:traceNavigation data-wheel={wheelMode}></canvas></div>
    </div>
    <div class="complex">
      <div class="legend">
        <strong>{take?words.projection:words.arrows}</strong>
        <b>{@html take?formula.projection:formula.partialAtX}</b>
      </div>
      <div class="vectors"><canvas bind:this={arrows} use:planeNavigation data-wheel={wheelMode} data-vectors aria-label={take?words.projection:words.arrows}></canvas></div>
      <div class="result">
        <span>{take?words.coefficient+' · '+title(current):words.result}</span>
        {#if take}
          <output>{short(projection,4)} ∠ {projection<1e-10?'—':phaseLabel(theta)}</output>
        {:else}
          <output>{short(resultant,4)} ∠ {resultant<1e-10?'—':phaseLabel(phi)}</output>
        {/if}
      </div>
    </div>
  </div>
  <label class="cursor">
    <span><i>x</i> = <output>{short(series.x[cursor],4)}</output> Å</span>
    <input type="range" min="0" max={last} step="1" value={cursor} data-cursor aria-label={words.cursor}
      aria-valuetext={short(series.x[cursor],5)+' Å'} oninput={e=>moveCursor(e.currentTarget.valueAsNumber)}/>
  </label>
  <p>{take ? words.decomposeHelp : words.composeHelp}
    {#if intervals} {words.bands}{/if}
    {#if take} {words.tail}{/if}
  </p>
</section>
<style>
  .study{--rule-line:1px solid var(--schroedinger-border,#a5b4bc);--bg:var(--surface,#f6f7fa);
    --paper:var(--field,#fff);--hair:color-mix(in srgb,currentColor 14%,transparent);
    display:flex;flex-direction:column;min-height:0;overflow:auto;background:var(--bg);color:var(--text,#192d39);
    font-variant-numeric:tabular-nums;border-top:var(--rule-line)}
  *{box-sizing:border-box;min-width:0}
  header,.modes,.physical,.physical label,.steps,.motion,.cursor,.result,.legend,.legend span,.term-title{
    display:flex;align-items:center}
  header,.steps,.cursor{gap:.65rem;flex-wrap:wrap;padding:.52rem .9rem;background:var(--page,#edf0f3)}
  header,.steps{justify-content:space-between;border-bottom:var(--rule-line)}
  .study>:not(.work){flex-shrink:0}
  strong,b{font-weight:560}
  button,input[type=number]{border:var(--rule-line);border-radius:.28rem;min-height:1.88rem;
    color:inherit;background:var(--paper);font:inherit;font-size:.84rem;padding:.2rem .55rem}
  button{display:inline-grid;place-items:center;cursor:pointer}
  button:disabled{opacity:.42;cursor:default}
  button:focus-visible,input:focus-visible{outline:2px solid var(--accent,#377fa6);outline-offset:-1px}
  button:hover:not(:disabled){border-color:var(--accent,#377fa6)}
  .modes{gap:0}
  .modes button{min-width:6.7rem;padding-inline:.85rem}
  .modes button:first-child{border-radius:.32rem 0 0 .32rem}
  .modes button:last-child{border-radius:0 .32rem .32rem 0;margin-left:-1px}
  .modes button[aria-pressed=true]{background:color-mix(in srgb,var(--accent,#397493) 17%,var(--paper));
    border-color:var(--accent,#397493);position:relative;font-weight:600;z-index:1}
  .physical{font-size:.84rem;gap:.32rem;flex-wrap:wrap}
  .physical>span{margin-right:.25rem;font-weight:550}
  .physical label{gap:.32rem;white-space:nowrap;margin-inline:.25rem}
  .physical i,.cursor i{font:italic 1.05rem "STIX Two Math Web",serif}
  .physical button[data-clock]{width:1.93rem;padding:.2rem}
  .physical input{width:7.3rem;padding-inline:.4rem .1rem}
  .strip{display:grid;grid-template-columns:repeat(var(--slots),minmax(0,1fr));border-bottom:var(--rule-line)}
  .strip.multiple{grid-template-columns:1.65rem repeat(var(--slots),minmax(0,1fr)) 1.65rem}
  .term{padding:.37rem .78rem .45rem;border-top:3px solid var(--tone);background:var(--paper)}
  .term+.term{border-left:var(--rule-line)}
  .term.focus{background:color-mix(in srgb,var(--tone) 8%,var(--paper))}
  .term.inactive{opacity:.62;border-top-style:dashed}
  .term.scanning{box-shadow:inset 0 0 0 1px var(--tone)}
  .page{border:0;border-radius:0;font:1.4rem system-ui;padding:.12rem;background:var(--page,#edf0f3)}
  .page:not(:disabled):hover{background:var(--hair)}
  .term-title{width:100%;padding:0;justify-content:start;gap:.65rem;min-height:1.48rem;white-space:nowrap;
    border:0;background:transparent;font-size:.8rem}
  .term-title b{color:var(--tone);font-weight:650;overflow:hidden;text-overflow:ellipsis}
  .term-title output{flex:none}
  .term-title:hover b{text-decoration:underline;text-underline-offset:.2rem}
  .term-title output{margin-left:auto;font-size:.77rem}
  .mini{display:grid;grid-template-columns:3.55rem 1fr;gap:.6rem;align-items:center}
  .dial{color:var(--tone);background:none;width:100%;display:grid;gap:.05rem;grid-template-columns:1fr;
    font-size:.74rem;line-height:1.05;padding:.05rem;border:1px solid transparent}
  .dial:disabled{opacity:1}
  .dial[aria-pressed=true]{background:color-mix(in srgb,var(--tone) 15%,transparent)}
  .dial.unknown{color:var(--muted,GrayText)}
  .dial svg{width:100%;height:auto;fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round}
  .dial .cross{stroke-width:.7;opacity:.5}
  .dial .needle{stroke-width:2.5;stroke-linejoin:round}
  .dial .hub{fill:currentColor}
  .steps,.cursor,.result,.legend{font-size:.82rem}
  .steps{padding-block:.41rem}
  .steps output{min-width:13rem;text-align:right}
  .motion{gap:.55rem;flex:1}
  .motion button{font:1.1rem/1 system-ui;padding:0;width:1.68rem;min-height:1.68rem;flex:none}
  input[type=range]{accent-color:var(--accent,#377fa6);margin:0;flex:1;cursor:pointer}
  .work{display:grid;grid-template-columns:1.55fr 1fr;flex:1 0 auto;min-height:clamp(21rem,30cqi,27rem)}
  .curves,.complex{display:grid;min-width:0;gap:.18rem;padding:.44rem .9rem .38rem;background:var(--paper)}
  .curves{grid-template-rows:auto minmax(7rem,1fr) auto minmax(7.5rem,1fr)}
  .complex{grid-template-rows:auto minmax(12rem,1fr) auto;border-left:var(--rule-line)}
  .trace,.vectors{position:relative;min-width:0;min-height:0}
  .mini .trace{height:4.15rem}
  canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .trace canvas{cursor:crosshair}
  .vectors canvas{cursor:grab}
  .vectors canvas:active{cursor:grabbing}
  .legend{min-height:1.88rem;gap:.46rem .95rem;flex-wrap:wrap}
  .legend b{min-width:max-content;font-size:1rem}
  .legend b :global(math){font-weight:normal}
  .legend span{gap:.35rem;white-space:nowrap}
  .legend span::before{content:'';width:1.25rem;border-top:2px solid var(--focus)}
  .legend span.complete::before{border-top:1.5px dashed var(--muted,#647b8a)}
  .legend span.imaginary::before{border-top:2px dashed var(--accent,#377fa6)}
  .legend span.paint::before{border:0;height:.49rem;background:linear-gradient(to right,#dc808e,#cfac57,#74b688,#5bb8de,#b48fdb);border-radius:2px}
  .legend button{margin-left:auto;min-height:1.5rem;font-size:.76rem}
  .complex .legend,.result{justify-content:space-between}
  .result{gap:.75rem;min-height:1.62rem}
  .result output{font-weight:550}
  .cursor{border-block:var(--rule-line);padding-block:.43rem}
  .cursor span{min-width:8rem}
  p{margin:0;padding:.6rem .9rem;font-size:.81rem;line-height:1.45}
  @container(max-width:50rem){
    .steps strong{display:none}
    .steps output{min-width:auto}
    .work{grid-template-columns:1.18fr 1fr}
    .curves,.complex{padding-inline:.5rem}
    .legend{gap:.25rem .55rem}
    .physical>span{display:none}
  }
  @container(max-width:39rem){
    header,.steps{padding:.45rem .6rem}
    .work{grid-template-columns:1fr}
    .complex{min-height:19rem;border-left:0;border-top:var(--rule-line)}
    .physical{gap:.25rem}
    .physical input{width:6.4rem}
    .steps .motion{flex-basis:10rem}
    .cursor{padding-inline:.62rem}
    .cursor span{min-width:6.4rem}
    .modes button{min-width:0}
  }
</style>
