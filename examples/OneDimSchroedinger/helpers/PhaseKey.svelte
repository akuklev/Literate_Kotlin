<script>
  import formula from './phase-labels.tex';
  import { phaseWheel } from './quantum-gl.js';
  let { label } = $props();
</script>

<span class="dial" role="group" aria-label={label}>
  <span class="zero">{@html formula.phaseZero}</span>
  <span class="quarter">{@html formula.phaseQuarter}</span>
  <span class="half">{@html formula.phaseHalf}</span>
  <i style:background={phaseWheel()}></i>
</span>
<style>
  .dial{position:absolute;top:var(--ring-top);right:var(--ring-right);
    --diameter:min(3.5rem,max(5px,calc(125cqi - 2.5em)),max(5px,calc(125cqb - 3em)),
      calc(100cqi - var(--ring-right) - 1.15em),calc(100cqb - var(--ring-top)));
    width:var(--diameter);height:var(--diameter);line-height:1;font-size:clamp(7px,15cqb,.83rem)}
  .dial :global(math){font-family:"STIX Two Math Web","STIX Two Math","Cambria Math",math}
  i{display:block;width:100%;height:100%;border-radius:50%;mask-image:radial-gradient(circle,transparent 39%,black 42%)}
  .quarter,.half,.zero{position:absolute;display:flex}
  .quarter{bottom:100%;left:50%;transform:translateX(-50%)}
  .half,.zero{top:50%;transform:translateY(-50%)}
  .half{right:calc(100% + .15em)}.zero{left:calc(100% + .15em)}
</style>
