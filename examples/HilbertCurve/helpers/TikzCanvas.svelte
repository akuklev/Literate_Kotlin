<script>
  import stages from './build/stages.json';
  let { view, stage, captionId } = $props();
  let canvas = $state();
  const clipId = $props.id();

  $effect(() => {
    if (!canvas) return;
    const frame = view.frame;
    canvas.pauseAnimations();
    const path = canvas.querySelector('[data-order="' + stage + '"]');
    if (!path.hasAttribute('d')) path.setAttribute('d', frame.path);
    path.setAttribute('stroke-width', frame.width);
    path.setAttribute('stroke-linecap', frame.cap);
    // A time inside this TikZ stage also selects it when moving backwards.
    canvas.setCurrentTime(stage + 0.5);
  });
</script>

<svg bind:this={canvas} viewBox="0 0 1 1" role="img" aria-labelledby={captionId}
     style:width={view.size} style:color={view.frame.ink}
     style:mask-image={view.frame.maskImage} style:mask-composite={view.frame.maskComposite}>
  <defs><clipPath id={clipId}><path d={view.frame.clip} /></clipPath></defs>
  <g clip-path={'url(#' + clipId + ')'} stroke="currentColor">
    {#each stages as entry}
      {@html entry.graphic}
    {/each}
  </g>
</svg>

<style>
  svg {
    display: block; min-width: 0; max-width: 100%; height: auto; aspect-ratio: 1;
    mask-mode: alpha;
  }
</style>
