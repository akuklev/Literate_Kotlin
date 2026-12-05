<script>
  let { id, area, outer } = $props();
</script>

<defs>
  <clipPath id={id+'-plot'}><rect x={area.left} y={area.top} width={area.width} height={area.height}/></clipPath>
  <linearGradient id={id+'-x'} gradientUnits="userSpaceOnUse" x1={outer.left} x2={outer.right} y1="0" y2="0">
    <stop stop-color="white" stop-opacity={outer.left < area.left ? 0 : 1}/>
    <stop offset={(area.left-outer.left)/outer.width} stop-color="white"/>
    <stop offset={(area.right-outer.left)/outer.width} stop-color="white"/>
    <stop offset="1" stop-color="white" stop-opacity={outer.right > area.right ? 0 : 1}/>
  </linearGradient>
  <linearGradient id={id+'-y'} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={outer.top} y2={outer.bottom}>
    <stop stop-color="white" stop-opacity={outer.top < area.top ? 0 : 1}/>
    <stop offset={(area.top-outer.top)/outer.height} stop-color="white"/>
    <stop offset={(area.bottom-outer.top)/outer.height} stop-color="white"/>
    <stop offset="1" stop-color="white" stop-opacity={outer.bottom > area.bottom ? 0 : 1}/>
  </linearGradient>
  <mask id={id+'-horizontal'} maskUnits="userSpaceOnUse" x={outer.left} y={outer.top}
        width={outer.width} height={outer.height} style="mask-type:alpha">
    <rect x={outer.left} y={outer.top} width={outer.width} height={outer.height} fill={'url(#'+id+'-x)'}/>
  </mask>
  <mask {id} maskUnits="userSpaceOnUse" x={outer.left} y={outer.top}
        width={outer.width} height={outer.height} style="mask-type:alpha">
    <rect x={outer.left} y={outer.top} width={outer.width} height={outer.height}
          fill={'url(#'+id+'-y)'} mask={'url(#'+id+'-horizontal)'}/>
  </mask>
</defs>
