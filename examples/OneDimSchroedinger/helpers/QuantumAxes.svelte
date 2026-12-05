<script>
  import { onMount } from 'svelte';
  import { PlotArea } from './build/js/solver.mjs';
  import { spatialAxes } from './spatial-camera.js';
  import { plotNavigation } from './plot-navigation.js';
  import DensityPotential from './DensityPotential.svelte';
  import PlotAxes from './PlotAxes.svelte';

  let { scene, sampleWindow, canvas, camera, plane, signed, lang, draw } = $props();
  let width = $state(720), height = $state(450), revision = $state(0);
  const surface = $derived(scene.kind === 'surface'), spatial = $derived(scene.kind !== 'phaseDensity');
  const area = $derived(spatial ? new PlotArea(width,height,0,0,width,height) :
    new PlotArea(width,height,Math.min(52,width*.16),Math.min(44,height*.23),width-Math.min(72,width*.45),height-Math.min(47,height*.19)));
  const layout = $derived({area, field:area});
  const view = $derived.by(() => {
    revision;
    if (spatial) {
      const projection = camera.projection(width,height,!surface);
      const domains = camera.domains(projection,signed);
      return {projection, waveMargins:surface ? null : [0,1,2].map(i=>camera.waveMargin(projection,i)),
        axes:spatialAxes(projection,width,height,domains,lang,!surface)};
    }
    // At home, unit density reaches the top of the positive energy range.
    const energyPerDensity = scene.potentialCurve.maximum;
    const densityLo = plane.ymin/energyPerDensity, densityHi = plane.ymax/energyPerDensity;
    const energyY = energy => area.bottom-area.height*(energy-plane.ymin)/(plane.ymax-plane.ymin);
    const densityY = value => energyY(value*energyPerDensity);
    // Project into the whole canvas so that fragments can also land in the gutters.
    const sx = 2*area.width/(width*(plane.xmax-plane.xmin)), sy = 2*area.height/(height*(densityHi-densityLo));
    const matrix = new Float32Array([sx,0,0,0, 0,sy,0,0, 0,0,1,0,
      2*area.left/width-1-plane.xmin*sx,1-2*area.bottom/height-densityLo*sy,0,1]);
    return {matrix, outer:plane.fadeArea(area), axes:plane.axes(area,lang),
      xmin:plane.xmin, xmax:plane.xmax, energyY, densityLo, densityHi, densityY,
      densityTop:Math.max(area.top,densityY(1)), densityBottom:Math.min(area.bottom,densityY(0))};
  });
  $effect(() => { if (scene) draw(layout,view); });

  export function resetView() {
    if (spatial) camera.reset();
    else plane.resetWindow();
    sampleWindow();
    revision++;
  }
  const navigation = {
    get rotate() { return spatial ? rotate : undefined; },
    navigate(u,v,du,dv,ratio) {
      if (spatial) camera.navigate(u,v,du,dv,ratio);
      else plane.navigate(u,v,du,dv,ratio);
      sampleWindow();
      revision++;
    },
    resetWindow:resetView,
    resize(w,h) {
      if (w<=0 || h<=0) return;
      width=w; height=h;
      if (spatial ? camera.resize(w,h) && (!surface || camera.moved) : plane.resizePlot(area)) sampleWindow();
    },
    screenRect() {
      const box = canvas.getBoundingClientRect();
      return {left:box.left+area.left, top:box.top+area.top, width:area.width,height:area.height};
    }
  };
  function rotate(dx,dy) { camera.rotate(dx,dy); sampleWindow(); revision++; }
  onMount(() => {
    const box = canvas.getBoundingClientRect();
    navigation.resize(box.width,box.height);
    const action = plotNavigation(canvas,navigation);
    return () => action.destroy();
  });
</script>

<svg class:spatial viewBox="0 0 {width} {height}" aria-hidden="true">
  {#if !spatial && scene.potentialCurve}
    <DensityPotential curve={scene.potentialCurve} {area} {view} {lang}/>
  {/if}
  <PlotAxes axes={view.axes}/>
</svg>
<style>
  svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
  .spatial :global(.axes > g){filter:drop-shadow(0 0 1px var(--axis-halo))}
</style>
