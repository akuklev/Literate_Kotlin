<script>
  import StateParameters from './StateParameters.svelte';
  import PhaseDial from './PhaseDial.svelte';
  import formula from './phase-labels.tex';
  import { phaseColor } from './quantum-gl.js';
  let { words, lang, port, epoch, spectrum, mixed } = $props();
  const mixerId = $props.id();
  let selected = $state(0);
  const rows = $derived(spectrum?.strips ?? []);
  const numbers = $derived(new Intl.NumberFormat(lang,{maximumSignificantDigits:6,useGrouping:false}));
  const shortNumbers = $derived(new Intl.NumberFormat(lang,{maximumSignificantDigits:4,useGrouping:false}));
  const scientific = $derived(new Intl.NumberFormat(lang,{notation:'scientific',maximumFractionDigits:2}));
  const percents = $derived(new Intl.NumberFormat(lang,{style:'percent',maximumFractionDigits:1}));
  const number = n => numbers.format(n);
  function compact(n) {
    const magnitude = Math.abs(n);
    return (magnitude >= 10000 || (magnitude > 0 && magnitude < .01) ? scientific : shortNumbers).format(n);
  }
  const levels = $derived.by(()=>{
    void epoch;
    const energies=port.mixLevelEnergies;
    return Array.from(port.mixLevelNumbers,(level,i)=>({level,energy:energies[i]}));
  });
  const acceptsPackets = $derived.by(()=>{ void epoch; return port.acceptsPackets; });
  const options = $derived.by(()=>{
    const used=new Set(rows.map(row=>row.boundLevel));
    return levels.filter(item=>!used.has(item.level));
  });
  const bound = $derived(options.find(item=>item.level===selected) ?? options[0]);
  function addLevel() { if (bound && port.addChannel(bound.level)) mixed(); }
  function changePacket(id,name,value) { if (port.setPacketParameter(id,name,value)) mixed(); }
  function edit(row, amplitude, phase) {
    if (port.setCoefficient(row.id,amplitude,phase)) mixed();
  }
  function remove(id) { if (port.removeChannel(id)) mixed(); }
</script>

<div data-mixer>
  <div class="sources">
    {#if acceptsPackets}
      <button type="button" data-add="packet" onclick={()=>{if (port.addPacket()) mixed();}}>{words.addPacket}</button>
    {/if}
    <div class="level-picker">
      <button type="button" data-add="bound" disabled={!bound} onclick={addLevel}>{words.addBound}</button>
      <select aria-label={words.boundLevel} data-bound value={bound?.level ?? ''} disabled={!bound}
        onchange={e=>selected=Number(e.currentTarget.value)}>
        {#if !bound}<option value="">—</option>{/if}
        {#each options as opt (opt.level)}<option value={opt.level}>n = {opt.level} · {number(opt.energy)} eV</option>{/each}
      </select>
    </div>
  </div>
  <div class="strips" class:packets={acceptsPackets} role="group" aria-label={words.mixer}>
    {#each rows as row (row.id)}
      {@const name=row.boundLevel ? 'n = '+row.boundLevel : words.packet}
      {@const description=number(row.energy)+' eV · '+name}
      {@const degrees=row.phase}
      {@const density=row.amplitude**2}
      {@const percent=density > 0 && density < .001 ? '<'+percents.format(.001) : percents.format(density)}
      {@const weightId=mixerId+'-weight-'+row.id}
      <section class="strip" data-channel={row.id} data-energy={row.energy} aria-label={description}
        style:--phase-color={phaseColor(degrees)} style:--weight={100*density+'%'}>
        <div class="phase-control">
          <PhaseDial value={degrees} label={words.initialPhase+' · '+description} change={phase=>edit(row,row.amplitude,phase)}/>
        </div>
        <div class="strip-head" title={description}>
          <span class="energy">{compact(row.energy)} {@html formula.energyUnit}</span>
          <span class="identity" aria-label={name}>
            {#if row.boundLevel}
              n = {row.boundLevel}
            {:else}
              <span>{words.packet}</span>
            {/if}
          </span>
          <button type="button" class="remove" aria-label={words.remove+' · '+description} title={words.remove} onclick={()=>remove(row.id)}>×</button>
        </div>
        <div class="weight" title={words.relativeDensity+' · '+number(100*density)+'%'}>
          <label for={weightId}>{words.relativeDensity}</label>
          <output for={weightId} class="percent">{percent}</output>
          <i class="rail" aria-hidden="true"></i>
          <input id={weightId} type="range" min="0" max="100" step=".1" value={100*density}
            aria-label={words.relativeDensity+' · '+description} aria-valuetext={percent}
            oninput={e=>edit(row,Math.sqrt(e.currentTarget.valueAsNumber/100),row.phase)}/>
        </div>
        {#if row.parameters.length}
          <details class="packet-properties"><summary>{words.packetParameters}</summary>
            <StateParameters parameters={row.parameters} {words} {lang} edit={(name,value)=>changePacket(row.id,name,value)}/>
          </details>
        {/if}
      </section>
    {/each}
  </div>
</div>
<style>
  [data-mixer]{min-width:0;font-variant-numeric:tabular-nums}
  .sources,.level-picker{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem}
  .sources{margin-bottom:.6rem}
  .level-picker{max-width:100%}
  .level-picker button{flex:none}
  .level-picker select{width:12em;min-width:0;font-size:.8rem}
  .packet-properties{grid-column:1/-1;border-top:1px solid var(--schroedinger-border,#a5b4bc);margin-top:.25rem;padding-top:.2rem;font-size:.78rem}
  .packet-properties summary{cursor:pointer}
  .packet-properties[open] summary{margin-bottom:.4rem}
  button,select{box-sizing:border-box;font:inherit;color:inherit;background:var(--field,#fff);
    border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;padding:.27rem .42rem}
  button:not(:disabled),select:not(:disabled){cursor:pointer}
  button:disabled,select:disabled{opacity:.55}
  button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:2px solid var(--accent,#4284b1);outline-offset:1px}
  /* Reserve one collapsed card. A wavepacket also has a parameter disclosure. */
  .strips{display:grid;grid-template-columns:minmax(0,1fr);align-content:start;gap:.45rem;min-height:4.25rem}
  .strips.packets{min-height:6rem}
  .strip{box-sizing:border-box;display:grid;grid-template-columns:auto minmax(0,1fr);
    align-items:center;gap:.15rem .65rem;padding:.4rem .6rem;
    border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.36rem;background:var(--field,#fff)}
  .strip-head{display:flex;align-items:center;gap:.28rem;min-height:1.1rem;white-space:nowrap;line-height:1.15}
  .energy{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:.85rem;font-weight:550}
  .identity{display:inline-flex;align-items:center;gap:.13rem;font-size:.72rem}
  .remove{flex:none;margin-inline-start:auto;border:0;background:transparent;font-size:1rem;line-height:1;width:1rem;height:1.1rem;padding:0}
  .phase-control{grid-column:1;grid-row:1/span 2}
  .weight{grid-column:2;min-width:0;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto 1rem;
    align-items:baseline;column-gap:.22rem;border-radius:.2rem;font-size:.7rem;line-height:1.15;white-space:nowrap}
  .weight label{justify-self:start;white-space:normal;overflow-wrap:anywhere}
  .percent{justify-self:end;font-size:.64rem;color:var(--muted,currentColor)}
  .weight input,.rail{grid-column:1/-1;grid-row:2;align-self:center}
  .weight input{position:relative;min-width:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
  .weight:focus-within{outline:2px solid var(--accent,#4284b1);outline-offset:1px}
  .rail{position:relative;height:.22rem;border-radius:1rem;
    background:linear-gradient(to right,var(--phase-color) var(--weight),var(--schroedinger-border,#a5b4bc) var(--weight))}
  .rail::after{content:"";position:absolute;left:var(--weight);top:50%;width:.44rem;height:.44rem;transform:translate(-50%,-50%);
    border:1px solid currentColor;border-radius:50%;background:var(--phase-color)}
  @media(pointer:coarse){.weight{grid-template-rows:auto 1.5rem}}
  @media(forced-colors:active){.weight input{opacity:1}.rail{visibility:hidden}}
</style>
