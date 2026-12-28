<script>
  import { onMount, untrack } from 'svelte';
  import { SpectrumStrokes, clamp, wrap } from './spectrum-strokes.js';
  import { plotSpectrum, previewWave } from './spectrum-plot.js';
  import { plotNavigation } from './plot-navigation.js';
  import { plotResize } from './spectral-graphics.js';
  import { spectralWords } from './spectral-words.js';
  import formula from './phase-labels.tex';

  let { draft, lang, cancel, done, wheelMode }=$props();
  const words=$derived(spectralWords(lang));
  const trace=untrack(()=>new SpectrumStrokes(draft));
  const name=d=>d>0?words.left:words.right;
  const deg=a=>wrap(a)*180/Math.PI;
  let field, preview, panel, wave, drag, pending=0;
  let layout=$state.raw(null), readout=$state.raw(null), view=$state.raw(null);
  const navigation={
    directManipulation:true,
    screenRect() {
      const r=field.getBoundingClientRect();
      return layout ? {left:r.left,width:r.width,top:r.top+layout.y0,height:layout.y1-layout.y0} : r;
    },
    navigate(u,v,du,dv,ratio) {
      // A held pinch owns the gesture. Discard its initial click, which
      // might otherwise deposit a dot or change a selected tangent.
      if (drag) end({pointerId:drag.id},true);
      const {top,low,min}=layout, span=top-low, total=trace.top-min;
      const next=clamp(span*ratio,Math.min(total,6*Math.max(...draft.widths)),total);
      const start=clamp(low+v*(span-next)-dv*span,min,trace.top-next);
      view=next<total*.999999 ? {low:start,top:start+next} : null;
      redraw();
    },
    resetWindow() {view=null;redraw();}
  };
  const number=v=>Number(v.toPrecision(6));
  const direction=$derived(readout?.channel??0);

  function redraw() {
    if (!field || !preview) return;
    layout=plotSpectrum(field,trace,wave,drag?.geometry,view);
    previewWave(preview,wave);
  }
  function render() {
    cancelAnimationFrame(pending);
    pending=0;
    wave=draft.preview();
    const e=trace.energy, s=trace.selected;
    readout={
      channel:trace.channel, e, p:trace.at(e,'density'), a:deg(trace.at(e,'phase')), valid:!!wave,
      undo:trace.undo.length, movable:s && s.i>0 && s.i<trace.active.length-1,
      manual:trace.point?.left!=null || trace.point?.right!=null,
      bound:wave?.boundEnergies.length>0, floor:trace.floor, top:trace.top
    };
    redraw();
  }
  onMount(()=>{
    render();
    const canvas=plotResize(field,redraw), live=plotResize(preview,redraw);
    return ()=>{canvas.destroy();live.destroy();cancelAnimationFrame(pending);};
  });

  function select(index) {view=null;trace.select(index);render();}
  function undo() {const channel=trace.channel;trace.undoLast();if (channel!==trace.channel) view=null;render();}
  function apply() {trace.save();done();}
  function change(action) {
    const before=trace.snapshot();
    action();
    trace.normalize();
    trace.remember(before);
    render();
  }
  function coordinates(event) {
    const box=field.getBoundingClientRect();
    return {x:event.clientX-box.left,y:event.clientY-box.top};
  }
  function begin(event) {
    if (event.button!==0 || event.altKey || !layout || drag || layout.top<=trace.floor) return;
    const {x,y}=coordinates(event);
    const handle=layout.handles[Number(event.target.closest('[data-handle]')?.dataset.handle)];
    const kind=handle?.kind ?? layout.kindAt(x);
    if (!kind || (!handle && (y<layout.y0-3 || y>layout.base+3))) return;
    event.preventDefault();
    panel.focus({preventScroll:true});
    // WebKit can hand the pointer to a native gesture before this listener.
    if (event.isTrusted) {
      try { panel.setPointerCapture(event.pointerId); } catch { return; }
    }
    if (handle && !handle.side) trace.selected={kind,i:handle.i,run:handle.run};
    drag={id:event.pointerId,kind,geometry:layout,handle,before:trace.snapshot(),points:[],x,y,moved:false};
    if (handle) render(); else track(event);
  }
  function track(event) {
    if (!drag || drag.id!==event.pointerId) return;
    const {x,y}=coordinates(event);
    const {kind,handle,geometry:g}=drag;
    if (handle && !drag.moved && Math.hypot(x-drag.x,y-drag.y)<1.5) return;
    drag.moved=true;
    if (handle) {
      // Keep the grab offset so a click on the edge of a handle never jumps.
      const e=g.E(handle.y+y-drag.y), v=g.value(kind,handle.x+x-drag.x);
      trace.restore(drag.before);
      trace.move(e,v,handle.side);
    } else {
      const events=event.getCoalescedEvents?.();
      for (const sample of events?.length ? events : [event]) {
        const pos=coordinates(sample);
        drag.points.push({e:g.E(pos.y),v:g.value(kind,pos.x)});
      }
      trace.restore(drag.before);
      trace.paint(drag.points,g.dy*1.35,g.tolerance(kind),kind);
    }
    if (!pending) pending=requestAnimationFrame(render);
  }
  function end(event,abort=false) {
    if (!drag || drag.id!==event.pointerId) return;
    const previous=drag;
    drag=null;
    if (abort) trace.restore(previous.before);
    else if (previous.moved) {
      trace.normalize();
      trace.remember(previous.before);
    }
    if (panel.hasPointerCapture(previous.id)) panel.releasePointerCapture(previous.id);
    render();
  }
  function numberChanged(key,event) {
    const input=event.currentTarget, n=input.valueAsNumber;
    if (!Number.isFinite(n)) { input.value=number(readout[key]); return; }
    if (key==='e') {
      const e=clamp(n,trace.floor,trace.top);
      if (readout.movable) change(()=>trace.move(e,trace.point.v));
      else { trace.cursor=e; trace.selected=null; render(); }
    } else {
      const kind=key==='a'?'phase':'density';
      const v=kind==='phase' ? clamp(n,-180,180)*Math.PI/180 : clamp(n,0,1e6);
      change(()=>{
        if (trace.selected?.kind===kind) trace.move(trace.energy,v);
        else trace.paint([{e:trace.energy,v}],layout.dy*1.35,0,kind);
      });
    }
    input.value=number(readout[key]);
  }
  function keydown(event) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==='z') {
      event.preventDefault();undo();return;
    }
    if (event.key==='Escape') {
      if (drag) end({pointerId:drag.id},true); else cancel();
      return;
    }
    if (event.target!==panel || !layout) return;
    if (event.key==='Delete' || event.key==='Backspace') {
      if (readout.movable) change(()=>trace.remove());
      event.preventDefault();return;
    }
    if (!event.key.startsWith('Arrow')) return;
    event.preventDefault();
    const step=event.shiftKey?5:1, up=(event.key==='ArrowUp')-(event.key==='ArrowDown');
    const horizontal=(event.key==='ArrowRight')-(event.key==='ArrowLeft');
    const e=clamp(trace.energy+up*step*layout.dy,trace.floor,trace.top);
    if (!trace.selected) {trace.cursor=e;render();return;}
    const amount=trace.selected.kind==='phase' ? Math.PI/180 : layout.units/200;
    change(()=>trace.move(e,trace.point.v+step*amount*horizontal));
  }
</script>

<section class="drawing" data-spectrum-editor aria-label={words.heading} lang={lang}>
  <header>
    <h3>{words.heading}</h3>
    <div class="actions">
      <button type="button" data-spectrum="undo" disabled={!readout?.undo} onclick={undo}>{words.undo}</button>
      <button type="button" data-spectrum="cancel" onclick={cancel}>{words.cancel}</button>
      <button type="button" data-spectrum="done" class="active" disabled={!readout?.valid} onclick={apply}>{words.done}</button>
    </div>
  </header>
  <div class="body">
    <div class="channels">
      {#if draft.bands.length>1}
        <div class="tabs" role="group" aria-label={words.channel}>
          {#each draft.bands as band,i}
            <button type="button" data-lead={band.direction} aria-pressed={i===direction}
              onclick={()=>select(i)}>{band.direction===1 ? words.left+' →' : '← '+words.right}</button>
          {/each}
        </div>
        <span class="other">{name(draft.bands[1-direction].direction)}</span>
      {/if}
      <div class="actions">
        {#if view}<button type="button" data-spectrum="reset" onclick={navigation.resetWindow}>{words.reset}</button>{/if}
        <button type="button" data-spectrum="clear" onclick={()=>change(()=>trace.clearChannel())}>{words.clear}</button>
      </div>
    </div>
    <div class="canvas" bind:this={panel} use:plotNavigation={navigation} data-wheel={wheelMode} role="slider" aria-label={words.editor} tabindex="0" aria-orientation="vertical"
      aria-valuemin={readout?.floor??0} aria-valuemax={readout?.top??draft.upper} aria-valuenow={readout?.e??0}
      onpointerdown={begin} onpointermove={track} onpointerup={e=>end(e)}
      onpointercancel={e=>end(e,true)} onlostpointercapture={e=>end(e,true)} onkeydown={keydown}>
      <canvas bind:this={field} data-stroke-area></canvas>
      {#if layout}
        {#if readout?.bound}<span class="title bound" style:left={layout.axis*.37+'px'}>{words.bound}</span>{/if}
        <span class="title" style:left={layout.axis+'px'}>{@html formula.spectrumEnergy}</span>
        <span class="title" style:left={(layout.axis+layout.end)/2+7+'px'}>{@html formula.spectrumDensity}</span>
        <span class="title" style:left={(layout.start+layout.right)/2+'px'}>{words.phase}</span>
        {#each layout.handles as handle,i}
          <i class="handle" class:tangent={!!handle.side} class:chosen={handle.selected}
             data-handle={i} data-field={handle.kind} data-side={handle.side?.key}
             style:left={handle.x+'px'} style:top={handle.y+'px'}></i>
        {/each}
      {/if}
    </div>
    {#if readout}
      <div class="numbers">
        <label>{words.energy}, eV<input data-number="e" type="number" step="any" min={readout.floor} max={readout.top}
          value={number(readout.e)} onchange={e=>numberChanged('e',e)}></label>
        <label>{words.density}, eV⁻¹<input data-number="p" type="number" step="any" min="0"
          value={number(readout.p)} onchange={e=>numberChanged('p',e)}></label>
        <label>{words.phase}, °<input data-number="a" type="number" step="any" min="-180" max="180"
          value={number(readout.a)} onchange={e=>numberChanged('a',e)}></label>
      </div>
      <div class="point-tools">
        <p>{words.guide}</p>
        <button type="button" disabled={!readout.manual} data-spectrum="smooth" onclick={()=>change(()=>trace.smooth())}>{words.auto}</button>
        <button type="button" disabled={!readout.movable} data-spectrum="remove" onclick={()=>change(()=>trace.remove())}>{words.remove}</button>
      </div>
      {#if !readout.valid}<p role="status">{words.zero}</p>{/if}
      {#if draft.id===-1}<p>{words.copy}</p>{/if}
    {/if}
  </div>
  <header><h4>{words.preview}</h4><span><i>t</i> = 0 fs</span></header>
  <div class="preview"><canvas bind:this={preview} data-preview aria-label={words.preview}></canvas>
    <span>{@html formula.position}</span></div>
</section>
<style>
  .drawing{display:flex;flex-direction:column;container-type:inline-size;min-width:0;border:1px solid var(--schroedinger-border,#a5b4bc);
    border-radius:.45rem;background:var(--surface,#f6f7fa);overflow:clip;align-self:stretch}
  header,.actions,.channels,.tabs,.point-tools,.numbers,label{display:flex;align-items:center;gap:.45rem;flex-wrap:wrap}
  header,.channels{justify-content:space-between}
  header{padding:.4rem .8rem;background:var(--page,#edf0f3);border-bottom:1px solid var(--rule,#a5b4bc)}
  header+div.preview{padding:.4rem .85rem}
  header:has(h4){border-top:1px solid var(--rule,#a5b4bc);font-size:.8rem}
  h3,h4{font:600 .94rem/1.3 system-ui,sans-serif;margin:0}
  h4{font-size:.87rem}
  button,input{font:inherit;font-size:.81rem;padding:.24rem .55rem;min-height:1.75rem;color:inherit;background:var(--field,#fff);
    border:1px solid var(--schroedinger-border,#a5b4bc);border-radius:.25rem;box-sizing:border-box}
  button{cursor:pointer}
  button:disabled{opacity:.5;cursor:default}
  .channels>.actions{margin-inline-start:auto}
  .tabs{gap:0;flex-wrap:nowrap}
  .tabs button:first-child{border-radius:.3rem 0 0 .3rem}
  .tabs button:last-child{border-radius:0 .3rem .3rem 0;margin-left:-1px}
  .active,button[aria-pressed=true]{color:inherit;font-weight:600;position:relative;
    background:color-mix(in srgb,var(--accent,#20658f) 16%,var(--surface,#fff));border-color:var(--accent,#20658f)}
  .body{display:flex;flex:1;flex-direction:column;gap:.55rem;padding:.65rem .85rem}
  .other,.point-tools,p{font:.77rem/1.4 system-ui;color:var(--muted,#455764);margin:0}
  .other:before{display:inline-block;content:"";width:1.4rem;border-top:2px dashed currentColor;vertical-align:middle;margin-right:.35rem}
  canvas{display:block;width:100%;height:100%}
  .canvas{position:relative;min-height:20rem;flex:1;touch-action:none;cursor:crosshair;outline-offset:3px}
  .canvas canvas{position:absolute;inset:0}
  .canvas .title{position:absolute;top:.72rem;transform:translate(-50%,-50%);white-space:nowrap;pointer-events:none;font-size:.83rem;font-weight:550}
  .handle{display:grid;place-items:center;position:absolute;transform:translate(-50%,-50%);width:16px;height:16px;cursor:grab}
  .handle:before{content:"";width:7px;height:7px;border-radius:50%;border:1.5px solid var(--text,#192d39);background:var(--field,white);
    box-shadow:0 0 0 1px var(--surface,#fff)}
  .chosen{z-index:1}
  .chosen:before{width:9px;height:9px;background:var(--accent,#20658f);border-color:var(--field,#fff);box-shadow:0 0 0 1px var(--text,#192d39)}
  .tangent{z-index:2}
  .tangent:before{border-radius:1px;transform:rotate(45deg);background:var(--field,white)}
  .numbers{justify-content:space-evenly;font-size:.81rem;font-variant-numeric:tabular-nums}
  .point-tools p{flex:1 1 11rem}
  .point-tools button{font-size:.77rem}
  input{width:6.25rem;font-size:.8rem;padding:.17rem .3rem;text-align:right;font-variant-numeric:tabular-nums}
  .preview{height:6.5rem;position:relative}
  .preview span{position:absolute;right:1rem;bottom:.6rem;font-size:.84rem}
  @container(max-width:600px){
    .numbers{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem}
    label{display:grid;gap:.12rem;white-space:nowrap;min-width:0}
    input{width:100%;min-width:0}
    .point-tools p{flex:1 0 100%}
  }
  @container(max-width:430px){
    .body{padding:.55rem .5rem}
    .canvas .title{font-size:.75rem}
    .bound{display:none}
    label{font-size:.73rem}
  }
</style>
