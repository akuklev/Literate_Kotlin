<script>
  import en from '../locales/states/en.html';
  import de from '../locales/states/de.html';
  import ru from '../locales/states/ru.html';
  import formula from './phase-labels.tex';

  let { source, words, lang, selection, harmonic, detailed } = $props();
  const notes = $derived(({en,de,ru})[lang] ?? en);
  const data = $derived($selection);
  const last = $derived(data?.lastBoundLevel ?? 0);
  const pinned = $derived((data?.level ?? 0) > 0);
  let remembered = $state(1);
  const number = $derived(data?.level || data?.matchedLevel || Math.min(remembered,last));
  const sections = $derived.by(()=>{
    if (source === 'coherent') return [harmonic ? 'oscillator' : 'coherent'];
    if (source === 'packet') return ['packet'];
    const kind = data?.fixedEnergyKind;
    const sections = ['fixed'];
    if (notes[kind]) sections.push(kind);
    if (kind === 'wallLeft' || kind === 'wallRight') sections.push('cavity');
    if (kind === 'reflecting' || kind === 'transmitting') sections.push('scatteringPacket');
    return sections;
  });

  function togglePin(checked) {
    if (!checked) remembered = data.level;
    selection.edit('level',checked ? number : 0);
  }
  function editNumber(input) {
    const n = input.valueAsNumber;
    if (input.validity.valid && Number.isInteger(n) && n >= 1 && n <= last && n !== data.level)
      selection.edit('level',n);
  }
</script>

{#if source === 'selected' && data}
  <div class="bound-control">
    <label><input type="checkbox" name="pin-level" checked={pinned} disabled={!last && !pinned}
      onchange={e=>togglePin(e.currentTarget.checked)}> {words.pinLevel} {@html formula.nEquals}</label>
    <input type="number" name="bound-level" aria-label={words.levelNumber} min="1" max={last || undefined} step="1"
      disabled={!pinned || !last} value={number || ''} oninput={e=>editNumber(e.currentTarget)}
      onblur={e=>e.currentTarget.value=number ? String(number) : ''}/>
  </div>
{/if}
{#if detailed}
<div class="explanation" data-state-guide={source} {lang}>
  {#each sections as key}
    <div data-note={key}>{@html notes[key]}</div>
  {/each}
</div>
{/if}

<style>
  .bound-control,.bound-control label{display:flex;align-items:center;gap:.35rem}
  .bound-control{flex-wrap:wrap;margin:.45rem 0 0}
  .bound-control label{cursor:pointer}
  input[type=checkbox]{margin:0;accent-color:var(--accent,#235470)}
  input[type=number]{box-sizing:border-box;width:5.25rem;font:inherit;color:inherit;background:var(--field,#fff);
    padding:.2rem .35rem;border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem}
  input:disabled{opacity:.55}
  input:focus-visible{outline:2px solid var(--accent,#4284b1);outline-offset:1px}
  @media(hover:hover){
    input[type=number]:not(:hover):not(:focus){appearance:textfield}
    input[type=number]::-webkit-inner-spin-button{opacity:0}
    input[type=number]:is(:hover,:focus)::-webkit-inner-spin-button{opacity:1}
  }
  .explanation{max-width:65ch;font-size:.88rem;line-height:1.45}
  .explanation :global(p){margin:.55rem 0 0}
</style>
