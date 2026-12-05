<script>
  import { phaseWheel } from './quantum-gl.js';
  let { value, label, disabled = false, change } = $props();
  const degrees = $derived(((Math.round(value) % 360) + 360) % 360);
  let pointer = null;
  function point(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = box.top + box.height / 2 - e.clientY;
    if (Math.hypot(x,y) < box.width*.17) return;
    const angle = Math.atan2(y,x)*180/Math.PI;
    const detent = 30*Math.round(angle/30);
    const selected = Math.abs(angle-detent)<=3 ? detent : Math.round(angle);
    change((selected+360)%360);
  }
  function down(e) {
    if (disabled || e.button !== 0 || !e.isPrimary) return;
    e.preventDefault();
    e.currentTarget.focus({preventScroll:true});
    pointer = e.pointerId;
    e.currentTarget.setPointerCapture(pointer);
    point(e);
  }
  function key(e) {
    const step = e.shiftKey ? 15 : 1;
    const angles = {ArrowLeft:degrees-step, ArrowDown:degrees-step, ArrowRight:degrees+step,
      ArrowUp:degrees+step, PageUp:degrees+15, PageDown:degrees-15, Home:0, End:359};
    if (!disabled && Object.hasOwn(angles,e.key)) {
      e.preventDefault();
      change((angles[e.key]+360)%360);
    }
  }
</script>

<span class="dial" class:locked={disabled} style:background={phaseWheel()} style:--angle={-value+'deg'}
  title={label+' · '+degrees+'°'}>
  <i aria-hidden="true"></i>
  <span class="readout" aria-hidden="true">{degrees}<span class="degree">°</span></span>
  <input type="range" min="0" max="359" step="1" value={degrees} {disabled}
    aria-label={label} aria-valuetext={degrees+'°'} onkeydown={key} oninput={e=>change(+e.currentTarget.value)}
    onpointerdown={down} onpointermove={e=>{if(e.pointerId===pointer) point(e);}}
    onlostpointercapture={()=>pointer=null}/>
</span>
<style>
  .dial{display:grid;place-items:center;position:relative;width:3.25rem;aspect-ratio:1;border-radius:50%}
  .dial::before{content:"";position:absolute;inset:14%;border-radius:50%;background:var(--field,#fff)}
  .dial i{position:absolute;inset:0;transform:rotate(var(--angle))}
  .dial i::after{content:"";position:absolute;right:1px;top:calc(50% - 1.5px);width:17%;height:3px;
    border-radius:2px;background:currentColor;box-shadow:0 0 0 1px var(--field,#fff)}
  /* The lining digits sit slightly above the centre of their line box. */
  .readout{position:relative;font-size:.8rem;font-weight:550;line-height:1;
    font-variant-numeric:lining-nums tabular-nums;transform:translateY(.04em)}
  .degree{display:inline-block;width:0;text-align:start}
  .dial input{position:absolute;inset:0;appearance:none;width:100%;height:100%;margin:0;opacity:0;touch-action:none;cursor:crosshair}
  .dial:focus-within{outline:2px solid var(--accent,#4284b1);outline-offset:3px}
  .locked input{cursor:default}
  @media(forced-colors:active){.dial{outline:1px solid CanvasText}.dial i::after{background:CanvasText;forced-color-adjust:none}}
</style>
