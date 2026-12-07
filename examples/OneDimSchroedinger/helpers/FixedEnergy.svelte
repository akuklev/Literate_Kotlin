<script>
  import { waveInkCss } from './wave-inks.js';
  import formula from './phase-labels.tex';
  import { plotWords } from './build/js/solver.mjs';
  import { fixedEnergyWords } from '../locales/controls.js';
  let { selection, lang, showLevelSelector = true } = $props();
  const data = $derived($selection);
  const language = $derived(lang ?? data.lang);
  const words = $derived(fixedEnergyWords(language));
  const separateLabel = $derived(data.abovePotential ? plotWords(language).separateComplementary : words.separate);
  const numbers = $derived(new Intl.NumberFormat(language,{minimumFractionDigits:3,maximumFractionDigits:3}));
  const direction = $derived(data.direction==='incidence' ? words.incidence : words.boundary);
  const side = $derived(direction+' · '+(data.right ? words.rightSide : words.leftSide));
  const id = $props.id();

  // Pointer movement is continuous. Arrow keys retain the eV increments for precise entry.
  function nudge(event, name) {
    const direction = { ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const input = event.currentTarget;
    const next = input.valueAsNumber + direction * (name === 'fine' ? .0001 : .01);
    selection.edit(name, Math.max(Number(input.min), Math.min(next, Number(input.max))));
  }
</script>

{#snippet slider(name, min, max, value)}
  <div class="rail" class:fine={name === 'fine'}
    style:margin-inline-start={name === 'fine' ? (100 * data.fineOffset)+'%' : undefined}
    style:--fill={(100 * (value - min) / (max - min))+'%'}>
    <input type="range" {name} {min} {max} step="any" {value}
      aria-labelledby={name === 'sweep' ? id+'-energy-label' : undefined}
      aria-label={name === 'fine' ? words.fine : undefined}
      oninput={e=>selection.edit(name,e.currentTarget.valueAsNumber)} onkeydown={e=>nudge(e,name)}/>
  </div>
{/snippet}

<div class="fixed-fields" data-fixed-energy>
  {#if showLevelSelector}
    <label class="field"><span>{words.state}</span>
      <select name="level" value={data.level} onchange={e=>selection.edit('level',+e.currentTarget.value)}>
        <option value="0">{words.trial}</option>
        {#each data.numbers as n,i}<option value={n}>n = {n} · {numbers.format(data.energies[i])}&nbsp;{words.unit}</option>{/each}
      </select></label>
  {/if}
  <div class="energy-heading">
    <label for={id+'-energy'} id={id+'-energy-label'}>{words.energy}</label>
    <input id={id+'-energy'} name="energy" type="number" step="any" min={data.min} max={data.max} value={Number(data.energy.toFixed(7))}
      onchange={e=>selection.edit('energy',e.currentTarget.valueAsNumber)}/>
  </div>
  <div class="energy-tracks">
    {@render slider('sweep',data.min,data.max,data.coarse)}
    {@render slider('fine',data.fine[0],data.fine[1],data.energy)}
  </div>
  <div class="wave-options" hidden={data.direction==='bound' && !data.canSeparate}>
    <div class="direction" hidden={data.direction==='bound'}>
      <span>{direction}</span>
      <button type="button" name="direction" title={side} aria-label={side} aria-pressed={data.right} disabled={!data.canReverse}
        aria-describedby={data.direction==='boundary' ? id+'-boundary' : undefined}
        onclick={()=>selection.edit('from-right',!data.right)}>{data.right ? '←' : '→'}</button>
      {#if data.direction==='boundary'}
        <span id={id+'-boundary'} data-boundary={data.boundary}>{@html formula[data.boundary]}</span>
      {/if}
    </div>
    <label class="toggle" hidden={!data.canSeparate}><input name="separate" type="checkbox" style:accent-color={waveInkCss('reflected')} checked={data.separate} disabled={!data.canSeparate}
      onchange={e=>selection.edit('separate',e.currentTarget.checked)}> <span>{separateLabel}</span></label>
  </div>
</div>

<style>
  .fixed-fields{display:grid;gap:.32rem;min-width:0}
  .field{display:grid;grid-template-columns:minmax(5.5em,1fr) minmax(0,1.3fr);gap:.5rem;align-items:center;margin:0}
  select,input,button{box-sizing:border-box;font:inherit;color:inherit;min-width:0}
  select,input[type=number],button{background:var(--field,#fff);border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;padding:.2rem .35rem}
  .field select{width:100%;margin:0}
  .energy-heading{display:flex;align-items:center;justify-content:space-between;gap:.45rem}
  .energy-heading label{font-size:.9rem;line-height:1.25}
  .energy-heading input{width:var(--schroedinger-number-width,6rem);max-width:100%;font-variant-numeric:tabular-nums;padding:.18rem .3rem}
  /* Rail endpoints are thumb centres. Both inputs have the same thumb and hit height. */
  .energy-tracks{--thumb:1rem;margin-inline:calc(var(--thumb) / 2)}
  .rail{position:relative;height:1.5rem;color:var(--accent,Highlight)}
  .rail.fine{width:50%}
  .rail::before{content:'';position:absolute;inset-inline:0;top:50%;height:.375rem;transform:translateY(-50%);border-radius:1rem;
    background:linear-gradient(to right,currentColor var(--fill),var(--rule,GrayText) var(--fill))}
  .rail input[type=range]{appearance:none;display:block;position:relative;width:calc(100% + var(--thumb));height:100%;
    margin:0 calc(var(--thumb) / -2);padding:0;border:0;background:transparent;cursor:pointer}
  .rail input::-webkit-slider-runnable-track{height:var(--thumb);background:transparent}
  .rail input::-webkit-slider-thumb{appearance:none;width:var(--thumb);height:var(--thumb);border-radius:50%;background:currentColor}
  .rail input::-moz-range-track,.rail input::-moz-range-progress{height:var(--thumb);background:transparent}
  .rail input::-moz-range-thumb{box-sizing:border-box;width:var(--thumb);height:var(--thumb);border:0;border-radius:50%;background:currentColor}
  .rail input:focus-visible{outline:2px solid currentColor;outline-offset:1px;border-radius:.2rem}
  @media(forced-colors:active){.rail{forced-color-adjust:none;--accent:Highlight;--rule:GrayText}}
  .wave-options,.direction,.toggle{display:flex;align-items:center;gap:.3rem}
  .wave-options{column-gap:.45rem;margin-top:.35rem}
  .direction{min-width:min-content;margin:0;flex-wrap:nowrap}
  .direction button{flex:none;min-width:2.6rem;line-height:1;font-size:1.2rem;cursor:pointer}
  .direction [data-boundary]{margin-inline-start:.5rem}
  .toggle{margin:0;min-width:0}
  .toggle input{flex:none;margin:0}
  .toggle span{min-width:0;overflow-wrap:break-word;hyphens:auto}
  .wave-options,.direction,.toggle{font-size:.85rem}
  input{accent-color:var(--accent,#235470)}
  [hidden]{display:none}
</style>
