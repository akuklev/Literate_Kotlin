<script>
  import math from './orbital-labels.tex';
  let { field, samples, words } = $props();

  const fmt = n => Number(n.toPrecision(3)).toString().replace('-','−');
  const picture = $derived(samples ? field.radialPicture(samples) : null);
</script>

<figure>
  <figcaption>
    <span title={words.probability}><i class="probability"></i>{@html field.dimensions===3 ? math.spatial : math.planar}</span>
    <span title={words.effective}><i class="potential"></i>{@html math.effective}</span>
    <span title={words.energy}><i class="energy"></i>{@html field.staticField ? math.energy : math.average}</span>
  </figcaption>
  <div class="chart">
    <div class="scale"><span>{fmt(field.high)}</span><span>eV</span><span>{fmt(field.low)}</span></div>
    <svg viewBox="0 0 256 100" preserveAspectRatio="none" role="img" aria-label={words.probability}>
      {#each picture?.layers ?? [] as layer}
        {#each layer.lines as line}
          <polyline points={line.points} class:probability={line.role==='eigen'}
            class:energy={line.role==='energy'} class:potential={line.role==='potential'} fill="none"/>
        {/each}
      {/each}
    </svg>
    <div class="radius"><span>0</span>{@html math.radius}<span>{fmt(field.diagramRadius)}</span></div>
  </div>
</figure>
<style>
  figure{margin:.25rem 0 0;font-size:.81rem}
  figcaption,figcaption span,.radius,.scale{display:flex;align-items:center;justify-content:space-between}
  figcaption{font-size:.96rem;gap:.45rem;margin-bottom:.6rem;flex-wrap:wrap}
  i{display:inline-block;width:1em;border-top:2px solid currentColor;margin-right:.32rem}
  .chart{display:grid;grid-template-columns:auto 1fr;column-gap:.38rem;font-variant-numeric:tabular-nums}
  .scale{flex-direction:column;align-items:end;line-height:1;font-size:.74rem;justify-content:space-between}
  .radius{grid-column:2;margin-top:.16rem}
  svg{display:block;width:100%;height:6rem;border-left:1px solid var(--rule,GrayText);border-bottom:1px solid var(--rule,GrayText);
    overflow:hidden;background:var(--schroedinger-paper,Canvas)}
  svg *{stroke:currentColor;stroke-width:1.55;vector-effect:non-scaling-stroke}
  .probability{color:var(--schroedinger-eigen,#187854);fill:currentColor;fill-opacity:.24}
  .potential{color:var(--schroedinger-potential,#314bbc)}
  .energy{color:var(--schroedinger-energy,#9542ab);stroke-dasharray:5 3;border-top-style:dashed}
</style>
