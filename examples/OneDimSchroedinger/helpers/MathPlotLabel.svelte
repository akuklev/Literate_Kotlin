<script>
  import formula from './phase-labels.tex';
  let { label } = $props();
  function tickMath(text) {
    // Pandoc supplies the MathML for a signed or unsigned decimal. Only the digits change on zoom.
    const negative = text.startsWith('-');
    return (negative ? formula.negativeTick : formula.tick).replaceAll('12.34', negative ? text.slice(1) : text);
  }
  const scale = $derived(label.power ? (label.power<0 ? formula.axisNegativePower : formula.axisPower)
    .replaceAll('12',String(Math.abs(label.power))) : '');
  const title = $derived(label.kind === 'title');
  const width = 168;
  const offset = $derived(label.anchor === 'end' ? width : label.anchor === 'middle' ? width/2 : 0);
</script>

<foreignObject class:title x={label.x-offset} y={label.y-(title?16:13)} {width} height={title?24:18}
               data-axis={label.axis} data-label={label.kind}>
  <div style:text-align={label.anchor === 'middle' ? 'center' : label.anchor}>
    {@html title ? (formula[label.formula ?? label.text] ?? '') : tickMath(label.text)}{#if scale} {@html scale}{/if}
  </div>
</foreignObject>

<style>
  foreignObject{overflow:visible;pointer-events:none}
  div{color:inherit;white-space:nowrap;font:12px/16px Arial,sans-serif;
    text-shadow:1px 0 var(--axis-halo,white),-1px 0 var(--axis-halo,white),0 1px var(--axis-halo,white),0 -1px var(--axis-halo,white)}
  .title div{font-size:15px;line-height:20px}
  div :global(math){font-family:"STIX Two Math Web","STIX Two Math","Cambria Math",math}
</style>
