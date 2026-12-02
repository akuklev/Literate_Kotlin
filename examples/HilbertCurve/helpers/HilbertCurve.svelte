<script>
  import { createSubscriber } from 'svelte/reactivity';
  import TikzCanvas from './TikzCanvas.svelte';

  const widget = $host().widget;
  const captionId = $props.id();
  const subscriptions = new WeakMap();

  function track(cell) {
    if (!subscriptions.has(cell)) {
      subscriptions.set(cell, createSubscriber(update => cell.subscribe(update)));
    }
    subscriptions.get(cell)();
  }

  const layout = $derived(widget.render(track));
  const orderAttr = widget.attribute('order');
  const stage = $derived.by(() => {
    track(orderAttr);
    return orderAttr.read();
  });
</script>

{#snippet children(group)}
  {#each group.children as child}
    {@render item(child)}
  {/each}
{/snippet}

{#snippet item(node)}
  {#if node.kind === 'column'}
    <div class="column" role="figure" aria-labelledby={captionId}>{@render children(node)}</div>
  {:else if node.kind === 'row'}
    <div class="row">{@render children(node)}</div>
  {:else if node.kind === 'slider'}
    <input type="range" min={node.minimum} max={node.maximum}
           step="1" value={node.value} list={captionId + '-orders'}
           aria-label="Order" aria-orientation="vertical"
           onchange={(event) => node.onValueChange(event.currentTarget.valueAsNumber)} />
    <datalist id={captionId + '-orders'}>
      {#each Array.from({ length: node.maximum - node.minimum + 1 }, (_, i) => i + node.minimum) as tick}
        <option value={tick}></option>
      {/each}
    </datalist>
  {:else if node.kind === 'canvas'}
    <TikzCanvas view={node} {stage} {captionId} />
  {:else if node.kind === 'text'}
    <p class="caption" id={captionId} aria-live="polite">{node.text}</p>
  {/if}
{/snippet}

{@render item(layout)}

<style>
  :host { display: inline-block; max-width: 100%; vertical-align: top; }
  .column {
    --gap: 10px;
    --radius: 8px;
    margin: 0;
    max-width: 100%;
    border-radius: var(--radius);
    background: var(--hilbert-background, silver);
    color: CanvasText;
    font: var(--hilbert-font, 13px/1.4 system-ui, sans-serif);
  }
  .row, .caption { border: 1px solid var(--hilbert-border, darkblue); }
  .row {
    display: flex;
    align-items: flex-start;
    gap: var(--gap);
    padding: var(--gap);
    border-radius: var(--radius) var(--radius) 0 0;
    background: var(--hilbert-paper, white);
  }
  input[type="range"] {
    writing-mode: vertical-lr;
    direction: rtl;
    flex: none;
    width: 1.5rem;
    height: 150px;
    margin: 0;
  }
  .caption {
    margin: 0;
    padding: 5px var(--gap);
    border-top: 0;
    border-radius: 0 0 var(--radius) var(--radius);
  }
</style>
