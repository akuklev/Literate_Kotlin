<script>
  import { Axis, AxisLine, PlotAxes as SolverAxes, axisTickToTip, axisTipInset, densityTicks, projectedTicks } from './build/js/solver.mjs';
  import PlotAxes from './PlotAxes.svelte';
  import { plotNavigation } from './plot-navigation.js';
  import { phaseColor } from './quantum-gl.js';
  import MathPlotLabel from './MathPlotLabel.svelte';
  import formula from './phase-labels.tex';

  let {spectrum, scale, lowestEnergy, words, lang, wheelMode, resized=false} = $props();
  const id = $props.id();
  let size = $state(), captionSize = $state();
  const width = $derived(size?.width || 520);
  const endExtension = axisTickToTip() + axisTipInset();
  const arrowGutter = Math.ceil(axisTickToTip()) + 8;
  const top = arrowGutter;
  const hasBound = $derived(!!spectrum?.levelEnergies.length);
  const hasContinuum = $derived(!!spectrum?.bands.length);
  // On a one-sided spectrum leave room to centre the translated caption under zero.
  const captionGutter = $derived(Math.max(44, (captionSize?.width ?? 144)/2 + 2));
  const left = $derived(hasBound ? arrowGutter : captionGutter);
  const right = $derived(Math.max(left+2,width-(hasContinuum ? arrowGutter : captionGutter)));
  const origin = $derived(hasBound === hasContinuum ? width/2 : hasBound ? right : left);
  const footer = 25;
  const minHeight = $derived(top + (resized ? 120 : (scale?.pixels ?? 260)) + footer);
  const height = $derived(Math.max(minHeight, size?.height ?? 0));
  const bottom = $derived(height - footer), pixels = $derived(bottom - top);
  const sharedMin = $derived(scale?.min ?? 0), sharedMax = $derived(scale?.max ?? 1);
  const floor = $derived(lowestEnergy < 0 ? Math.min(lowestEnergy, sharedMin) : 0);
  // Keep the zoom when a resize changes only the pixel height of the shared energy scale.
  const home = $derived.by(()=>{
    const min=Math.max(floor,sharedMin);
    return {min,max:sharedMax+(min-sharedMin)};
  });
  let verticalWindow = $derived(home);
  const min = $derived(verticalWindow.min), max = $derived(verticalWindow.max);
  const Y = e => bottom - pixels*(e-min)/(max-min);
  const number = $derived(new Intl.NumberFormat(lang,{maximumSignificantDigits:4}));
  const vertical = $derived(projectedTicks(min,max,pixels,lang,false).filter(mark=>min !== 0 || mark.value !== 0));
  const energyTicksLeft = $derived(hasContinuum);
  const energyAxis = $derived(new Axis(new AxisLine(origin,bottom,origin,top-endExtension),vertical.map(mark=>
    new AxisLine(origin,Y(mark.value),origin+(energyTicksLeft ? -1 : 1)*mark.length,Y(mark.value)))));
  const hiddenAxis = new Axis(new AxisLine(0,0,0,0),[],false);

  // Dense ladders converge on the threshold. Paint the strongest line in each
  // screen row and resolve the individual levels again as the energy axis zooms.
  const lines = $derived.by(()=>{
    const rows = new Map();
    if (spectrum) for (let i=0;i<spectrum.levelEnergies.length;i++) {
      const e=spectrum.levelEnergies[i], weight=spectrum.probabilities[i];
      if (e<min || e>max || !(weight>0)) continue;
      const row=Math.round(Y(e));
      if (!rows.has(row) || weight>rows.get(row).weight)
        rows.set(row,{e,weight,degrees:spectrum.levelPhases[i]*180/Math.PI});
    }
    return [...rows.values()];
  });
  const largestWeight = $derived(spectrum?.probabilities.reduce((a,b)=>Math.max(a,b),0) ?? 0);
  const visibleWeight = $derived(lines.reduce((peak,line)=>Math.max(peak,line.weight),0));
  const continuumPeak = $derived.by(()=>{
    let peak=0;
    if (!hasContinuum) return peak;
    const es=spectrum.energies;
    for (let i=1;i<es.length;i++) {
      if (es[i]<min || es[i-1]>max) continue;
      const previous=spectrum.bands.reduce((sum,b)=>sum+b.density[i-1],0);
      const next=spectrum.bands.reduce((sum,b)=>sum+b.density[i],0);
      const at=e=>previous+(next-previous)*(e-es[i-1])/(es[i]-es[i-1]);
      peak=Math.max(peak,at(Math.max(es[i-1],min)),at(Math.min(es[i],max)));
    }
    return peak;
  });
  let manual = $state.raw(null);
  function horizontalScale(kind, span, peak, verticalAxis) {
    const bound=kind==='bound', sign=bound ? -1 : 1;
    const showUnit=bound && largestWeight>=.6;
    const home=showUnit || !peak ? 1 : 1.04*peak;
    const minimum=showUnit ? 1 : Math.max(Number.MIN_VALUE,home*.01);
    // Keep the unit tick and the shared zero legible at the widest horizontal zoom.
    const widest=bound ? Math.max(1,span/24) : home*100;
    const requested=manual?.source===spectrum ? manual[kind] ?? home : home;
    const range=Math.max(minimum,Math.min(widest,requested));
    const capped=bound && range>=1;
    const end=capped ? 1 : range;
    const X=value=>origin+sign*span*(value/range);
    const power=(end<.001 || end>=1000) ? Math.max(-323,Math.floor(Math.log10(end))) : 0;
    const factor=10**power;
    const marks=capped ? densityTicks(0,range,span,lang) : projectedTicks(0,range/factor,span,lang,false);
    const ticks=marks.filter(mark=>mark.value>0);
    const horizontal=new Axis(new AxisLine(origin,bottom,X(end)+(capped ? 0 : sign*endExtension),bottom),
      ticks.map(mark=>{
        const x=X(mark.value*factor);
        if (capped && mark.value===1) return new AxisLine(x,bottom-6,x,bottom+6);
        return new AxisLine(x,bottom,x,bottom+mark.length);
      }),true,!capped);
    return {kind,range,X,power,factor,ticks,edge:X(end),axes:new SolverAxes(horizontal,verticalAxis,[])};
  }
  const boundScale=$derived(hasBound ? horizontalScale('bound',origin-left,visibleWeight || largestWeight,energyAxis) : null);
  const continuumScale=$derived(hasContinuum ? horizontalScale('continuum',right-origin,continuumPeak,
    hasBound ? hiddenAxis : energyAxis) : null);
  const scales=$derived([boundScale,continuumScale].filter(Boolean));
  const navigation={
    navigate(_u,v,_du,dv,ratio) {
      if (!dv && ratio===1) return;
      const span=max-min, homeSpan=home.max-home.min;
      const nextSpan=Math.max(homeSpan/10000,Math.min(homeSpan*100,span*ratio));
      const anchor=min+span*v;
      const low=Math.max(floor,anchor-(v+dv)*nextSpan);
      verticalWindow={min:low,max:low+nextSpan};
      if (ratio!==1) {
        const next={source:spectrum};
        for (const side of scales) next[side.kind]=side.range*ratio;
        manual=next;
      }
    },
    resetWindow() { manual=null; verticalWindow=home; }
  };
  const bands = $derived.by(()=>{
    if (!continuumScale) return [];
    const es=spectrum.energies, offset=new Float64Array(es.length);
    const {X}=continuumScale;
    return spectrum.bands.map(b=>{
      const inner=[],outer=[],stops=[];
      for(let i=0;i<es.length;i++) {
        const e=es[i], low=offset[i], high=low+b.density[i];
        offset[i]=high;
        if ((i+1<es.length && es[i+1]<min) || (i>0 && es[i-1]>max)) continue;
        const y=Y(e).toFixed(3);
        inner.push(X(low).toFixed(3)+' '+y);
        outer.push(X(high).toFixed(3)+' '+y);
        const t=(e-es[0])/(es.at(-1)-es[0]), hue=b.phase[i]*180/Math.PI;
        const prev=stops.at(-1);
        if (prev) {
          const delta=((hue-prev.hue+540)%360)-180;
          const count=Math.ceil(Math.abs(delta)/30);
          for(let k=1;k<count;k++) stops.push({t:prev.t+(t-prev.t)*k/count,hue:prev.hue+delta*k/count});
        }
        stops.push({t,hue});
      }
      return {direction:b.direction,stops, trace:outer.length?'M'+outer.join('L'):'',
        area:outer.length?'M'+outer.join('L')+'L'+inner.reverse().join('L')+'Z':''};
    });
  });
</script>

<figure data-preset-spectrum>
  <div class="chart" bind:contentRect={size} style:min-height={minHeight+'px'}>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard zoom and reset) -->
    <svg use:plotNavigation={navigation} data-wheel={wheelMode} tabindex="0" role="img"
      aria-labelledby={id+'-caption'} aria-describedby={id+'-zoom'} data-min={min} data-max={max}
      viewBox={'0 0 '+width+' '+height}>
      <title>{words.spectrumOf} φ</title>
      <desc id={id+'-zoom'}>{words.spectrumZoom}</desc>
      <defs>
        <clipPath id={id+'-plot'}><rect x={left} y={top} width={right-left} height={pixels}/></clipPath>
        {#each bands as band,i}
          <linearGradient id={id+'-band-'+i} gradientUnits="userSpaceOnUse" x1="0" x2="0"
            y1={Y(spectrum.energies[0])} y2={Y(spectrum.energies.at(-1))}>
            {#each band.stops as stop}<stop offset={stop.t} stop-color={phaseColor(stop.hue)}/>{/each}
          </linearGradient>
        {/each}
      </defs>
      {#each vertical as mark}
        {@const y=Y(mark.value)}
        {#if mark.label}
          <path class="grid" d={'M'+(boundScale?.edge ?? left)+' '+y+'H'+right}/>
        {/if}
      {/each}
      <g clip-path={'url(#'+id+'-plot)'}>
        {#if boundScale}
          {#each lines as line}
            <path class="level" data-energy={line.e} data-weight={line.weight} stroke={phaseColor(line.degrees)}
              d={'M'+origin+' '+Y(line.e)+'H'+boundScale.X(Math.min(1,line.weight,boundScale.range))}>
              <title>{number.format(line.e)}&nbsp;eV · {number.format(line.weight)} · {number.format(line.degrees)}°</title>
            </path>
          {/each}
        {/if}
        {#each bands as band,i}
          <path class="band" data-direction={band.direction} fill={'url(#'+id+'-band-'+i+')'} d={band.area}/>
          <path class="trace" d={band.trace}/>
        {/each}
      </g>
      {#if !scales.length}<PlotAxes axes={new SolverAxes(hiddenAxis,energyAxis,[])}/>{/if}
      {#each scales as side}
        <g data-sector={side.kind}>
          <PlotAxes axes={side.axes}/>
          {#if side.power}
            <MathPlotLabel label={{kind:'title',axis:side.kind,power:side.power,y:bottom-8,
              x:side.kind==='bound' ? left : right,anchor:side.kind==='bound' ? 'start' : 'end'}}/>
          {/if}
          {#each side.ticks as mark}
            {#if mark.label}
              <MathPlotLabel label={{kind:'tick',axis:side.kind,x:side.X(mark.value*side.factor),y:bottom+19,anchor:'middle',text:mark.label}}/>
            {/if}
          {/each}
        </g>
      {/each}
      <MathPlotLabel label={{kind:'tick',axis:'origin',x:origin,y:bottom+19,anchor:'middle',text:'0'}}/>
      {#each vertical as mark}
        {#if mark.label}
          <MathPlotLabel label={{kind:'tick',axis:'energy',x:origin+(energyTicksLeft ? -10 : 10),y:Y(mark.value)+4,
            anchor:energyTicksLeft ? 'end' : 'start',text:mark.label}}/>
        {/if}
      {/each}
      <MathPlotLabel label={{kind:'title',axis:'energy',x:origin+(hasContinuum ? 7 : -7),y:top-10,
        anchor:hasContinuum ? 'start' : 'end',text:'spectrumEnergy'}}/>
    </svg>
  </div>
  <figcaption style:--origin={origin+'px'}>
    {#if boundScale}
      <span class="bound" data-axis="bound" data-label="title">{@html formula.spectrumWeight}</span>
    {/if}
    <span class="caption" id={id+'-caption'} bind:contentRect={captionSize}>{words.spectrumOf} {@html formula.varphi}</span>
    {#if continuumScale}
      <span class="continuum" data-axis="continuum" data-label="title">{@html formula.spectrumDensity}</span>
    {/if}
  </figcaption>
</figure>
<style>
  figure{display:grid;grid-template-rows:1fr auto;min-width:0;container-type:inline-size;margin:0}
  figcaption{display:grid;grid-template-columns:var(--origin) minmax(0,1fr);align-items:baseline;
    padding:.1rem 0 .3rem;white-space:nowrap;font:clamp(.72rem,4.2cqi,15px)/1.35 Arial,sans-serif}
  .bound{grid-area:1/1;justify-self:start}
  .continuum{grid-area:1/2;justify-self:end}
  .caption{grid-area:1/1;justify-self:end;width:max-content;transform:translateX(50%);
    font:500 clamp(.7rem,4cqi,.9rem)/1.35 system-ui}
  figcaption :global(math){font-family:"STIX Two Math Web","STIX Two Math",math}
  .chart{position:relative;min-width:0;--axis-halo:var(--surface,#f6f7fa)}
  svg{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:hidden;touch-action:none}
  svg:focus-visible{outline:2px solid var(--accent,#235470);outline-offset:-2px}
  .grid,.trace{fill:none;stroke:currentColor;stroke-width:1}.grid{opacity:.13}.trace{opacity:.48;stroke-width:.7}
  .level{stroke-width:2.5}
</style>
