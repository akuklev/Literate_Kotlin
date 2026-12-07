<script>
  import { onDestroy } from 'svelte';
  import formula from './phase-labels.tex';
  let {parameters, words, lang, edit, energyMax=0} = $props();
  const number = $derived(new Intl.NumberFormat(lang,{maximumSignificantDigits:4}));
  const units = {energy:'energyUnit', position:'angstrom', momentum:'momentumUnit',
    positionSpread:'angstrom', momentumSpread:'momentumUnit'};
  let draft = $state.raw(null), pending;
  const controls = $derived(draft?.source===parameters ? draft.values : parameters);
  function commit() {
    clearTimeout(pending);
    const change=draft;
    draft=null;
    if (change && change.source===parameters) edit(change.name,change.value);
  }
  function preview(name,value) {
    if (draft && draft.name!==name) commit();
    const values=parameters.map(param=>{
      if (param.name===name) return {name,minimum:param.minimum,maximum:param.maximum,value};
      if ((name==='positionSpread' && param.name==='momentumSpread') ||
          (name==='momentumSpread' && param.name==='positionSpread')) return {name:param.name,minimum:param.minimum,maximum:param.maximum,value:.5/value};
      return param;
    });
    draft={source:parameters,values,name,value};
    clearTimeout(pending);
    pending=setTimeout(commit,100);
  }
  onDestroy(()=>clearTimeout(pending));
</script>
<div class="parameters">
  {#each controls as param (param.name)}
    <label><span>{words['control_'+param.name]}</span>
      <span class="value">{number.format(param.value)}&nbsp;{@html formula[units[param.name]]}</span>
      <input data-preset-control={param.name} aria-label={words['control_'+param.name]} type="range"
        min={param.minimum} max={param.name==='energy' ? Math.max(param.maximum,energyMax) : param.maximum} step="any" value={param.value}
        aria-valuetext={number.format(param.value)} oninput={e=>preview(param.name,e.currentTarget.valueAsNumber)} onchange={commit}/>
    </label>
  {/each}
</div>
<style>
  .parameters{min-width:0}
  label{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:.22rem .4rem;margin-bottom:.65rem}
  .value{font-variant-numeric:tabular-nums;white-space:nowrap}
  input{grid-column:1/-1;width:100%;margin:0;accent-color:var(--accent,#235470)}
</style>
