import { mount, unmount } from 'svelte';
import { readonly, writable } from 'svelte/store';
import FixedEnergy from './FixedEnergy.svelte';
import { EnergySelection } from './energy-selection.js';
import Plot from './SchroedingerPlot.svelte';
import { PlotPort, SharedPotential } from './build/js/solver.mjs';
import { browserLanguages, chooseLanguage } from '../locales/language.js';

import { join } from './shared-potential.js';
import './quantum-elements.js';
import './potential-selector.js';
import './orbitals-element.js';

class SchroedingerWidget extends HTMLElement {
  static observedAttributes = ['potential-id', 'view', 'energy', 'level', 'separate', 'from-right', 'bound-only', 'lang'];
  static createPotential() { return new SharedPotential(); }

  #root = this.attachShadow({ mode: 'open' });
  #port; #component; #frames; #unwatch; #unshare; #release; #pendingPlaying;
  #explicit; #previous; #name; #reflecting = false;
  #time = writable(null);
  #snapshot = { running:false, time:0 };
  #clockFrames = writable(this.#snapshot);
  #playback = Object.freeze({
    ...readonly(this.#time),
    frames: readonly(this.#clockFrames),
    play: time => {
      if (time !== undefined) this.#seek(time);
      this.#setPlaying(true);
    },
    pause: () => this.#setPlaying(false),
    seek: time => this.#seek(time)
  });
  #selection;
  get selection() { return this.#selection; }
  get playback() { return this.#playback; }

  #tick = 0; #lastTick; #seconds = 0; #lastView; #energyScale;

  connectedCallback() {
    if (this.#component) return;
    const name = this.getAttribute('potential-id') || '';
    const previous = this.#name === name ? this.#previous : undefined;
    const sharing = name && !this.#explicit ? join(this.ownerDocument, name, previous) : null;
    const model = this.#explicit ?? sharing?.model ?? previous ?? new SharedPotential();
    this.#previous = model;
    this.#name = name;
    this.#release = sharing?.release;
    this.#port = new PlotPort(model);
    for (const key of SchroedingerWidget.observedAttributes.slice(1)) this.#apply(key);
    if (this.#pendingPlaying !== undefined) this.#port.setPlaying(this.#pendingPlaying);
    this.#pendingPlaying = undefined;
    this.#selection = new EnergySelection(this.#port,(name,value)=>{
      if (name==='level' || name==='energy') this[name]=value;
      else this.toggleAttribute(name,value);
    });
    this.#frames = writable(this.#port.frame(this.#seconds));
    this.#component = mount(Plot, { target: this.#root, props: { frames: this.#frames, interact: this.#port, selection: this.#selection } });
    this.#unwatch = this.#port.watch(() => this.#changed());
    this.#unshare = model.subscribe(() => this.#event('potentialchange'));
    this.#changed();
    this.#event('selectionready');
  }

  disconnectedCallback() {
    this.#unwatch?.(); this.#unshare?.(); this.#release?.();
    this.#release = this.#unwatch = this.#unshare = null;
    if (this.#port) this.#pendingPlaying = this.#port.animated;
    cancelAnimationFrame(this.#tick);
    this.#tick = 0; this.#lastTick = undefined;
    this.#publishClock(false, this.#snapshot.time);
    if (this.#component) unmount(this.#component);
    this.#component = this.#port = null;
  }

  attributeChangedCallback(name, before, after) {
    if (this.#reflecting || before === after) return;
    if (!this.#port) {
      if (name === 'view') this.#pendingPlaying = undefined;
      return;
    }
    if (name === 'potential-id') { this.disconnectedCallback(); this.connectedCallback(); }
    else this.#apply(name);
  }

  #apply(name) {
    const p = this.#port;
    const value = this.getAttribute(name);
    if (name === 'view') p.setView(value || 'real');
    if (name === 'level') p.setLevel(Math.max(0, Number.parseInt(value, 10) || 0));
    if (name === 'energy' && value !== null && value.trim() !== '' && Number.isFinite(Number(value))) p.setEnergy(Number(value));
    if (name === 'separate') p.setSeparate(value !== null);
    if (name === 'from-right') p.setFromRight(value !== null);
    if (name === 'bound-only') p.setBoundOnly(value !== null);
    if (name === 'lang') p.setLanguage(chooseLanguage([
      this.closest('[lang]:not([lang=""])')?.lang, ...browserLanguages()
    ]));
  }

  #event(type) {
    this.dispatchEvent(new CustomEvent(type, { bubbles: true, composed: true, detail: { potential: this.potential } }));
  }

  #changed() {
    const p = this.#port;
    if (!p) return;
    this.#reflecting = true;
    try {
      if (p.level) this.setAttribute('level', String(p.level));
      else this.removeAttribute('level');
      if (!p.level) this.setAttribute('energy', String(p.energy));
      this.setAttribute('view', p.view);
    } finally { this.#reflecting = false; }
    this.#selection.refresh();
    const frame = p.frame(this.#seconds);
    this.#frames.set(frame);
    const previous = this.#energyScale;
    if (!previous || previous.min !== p.ymin || previous.max !== p.ymax || previous.pixels !== frame.area.height) {
      this.#energyScale = Object.freeze({ min:p.ymin, max:p.ymax, pixels:frame.area.height });
      this.#event('energyscalechange');
    }
    this.#publishClock(p.animated, p.timeAt(this.#seconds));
    if (p.animated && !this.#tick) {
      this.#lastTick = performance.now();
      this.#tick = requestAnimationFrame(this.#animate);
    } else if (!p.animated) {
      cancelAnimationFrame(this.#tick);
      this.#tick = 0;
    }
    const key = [p.energy, p.level, p.view, p.separate, p.fromRight, p.boundOnly, p.words.language].join('/');
    if (key !== this.#lastView) { this.#lastView = key; this.#event('viewchange'); }
  }

  #setPlaying(value) {
    if (this.#port) this.#port.setPlaying(value);
    else this.#pendingPlaying = value;
  }

  #publishClock(running, time) {
    if (this.#snapshot.running === running && this.#snapshot.time === time) return;
    this.#snapshot = { running, time };
    this.#time.set(running ? time : null);
    this.#clockFrames.set(this.#snapshot);
  }

  #seek(time) {
    if (!this.#port || !Number.isFinite(time)) return;
    const seconds = time / this.#port.timeAt(1);
    if (!Number.isFinite(seconds)) return;
    this.#seconds = seconds;
    this.#lastTick = performance.now();
    this.#frames.set(this.#port.frame(this.#seconds));
    this.#publishClock(this.#port.animated, time);
  }

  #animate = now => {
    if (!this.#port?.animated) return;
    const elapsed = (now - this.#lastTick) / 1000;
    // Two 60 Hz frame timestamps can differ by 33.3 ms after rounding.
    // Advance by the actual elapsed time even when accepting that frame.
    if (elapsed >= 1 / 30 - .00025) {
      this.#lastTick = now;
      this.#seconds += elapsed;
      this.#frames.set(this.#port.frame(this.#seconds));
      this.#publishClock(true, this.#port.timeAt(this.#seconds));
    }
    this.#tick = requestAnimationFrame(this.#animate);
  };

  get potential() { return this.#port?.potential ?? this.#explicit ?? this.#previous; }
  set potential(model) {
    if (model != null && !(model instanceof SharedPotential)) throw new TypeError('Expected a shared Schrödinger potential');
    this.#explicit = model;
    if (this.isConnected) { this.disconnectedCallback(); this.connectedCallback(); }
  }
  selectPotential(kind) { this.#port.selectPotential(kind); }
  get canSeparate() { return this.#port?.canSeparate ?? false; }
  get selectedCurveLabel() { return this.#port?.selectedCurveLabel; }
  get directionKind() { return this.#port?.directionKind; }
  get directionRight() { return this.#port?.directionRight ?? false; }
  get boundaryLabel() { return this.#port?.boundaryLabel; }
  get femtosecondsPerUnit() { return this.#port?.femtosecondsPerUnit; }
  get presentation() { return this.#port?.presentation ?? this.view.replace('time', 'real'); }
  set presentation(value) {
    if (this.#port) this.#port.setPresentation(value);
    else {
      const playing = this.#pendingPlaying ?? this.view.split(/\s+/).includes('time');
      this.setAttribute('view', value);
      this.#pendingPlaying = playing;
    }
  }
  get canReverse() { return this.#port?.canReverse ?? false; }
  get view() { return this.#port?.view ?? this.getAttribute('view') ?? 'real'; }
  set view(value) {
    if (this.#port) this.#port.setView(value);
    else this.setAttribute('view', value);
  }
  // Older embeds can still read and assign this property.
  get grid() { return true; }
  set grid(value) {}
  get boundOnly() { return this.hasAttribute('bound-only'); }
  set boundOnly(value) { this.toggleAttribute('bound-only', Boolean(value)); }
  get energy() { return this.#port?.energy ?? Number(this.getAttribute('energy') ?? 8); }
  set energy(value) {
    if (!Number.isFinite(value)) return;
    if (this.#port) this.#port.setEnergy(value);
    else { this.removeAttribute('level'); this.setAttribute('energy', String(value)); }
  }
  get level() { return this.#port?.level ?? Number(this.getAttribute('level')); }
  set level(value) { this.setAttribute('level', String(value)); }
  get energyScale() { return this.#energyScale; }
  get viewport() {
    const p = this.#port;
    return p && { xmin: p.xmin, xmax: p.xmax, ymin: p.ymin, ymax: p.ymax };
  }
  resetView() { this.#port?.resetWindow(); }
  samples() { return this.#port.samples(); }
  toTikz() { return this.#port.tikzAt(this.#seconds); }
}
if (!customElements.get('schroedinger-widget')) customElements.define('schroedinger-widget', SchroedingerWidget);

class FixedEnergyControls extends HTMLElement {
  static observedAttributes = ['hide-level-selector'];
  #component; #plot;
  #bind = () => {
    if (this.#component) unmount(this.#component);
    if (this.#plot.selection) this.#component = mount(FixedEnergy, {target:this, props:{
      selection:this.#plot.selection, showLevelSelector:!this.hasAttribute('hide-level-selector')
    }});
  };
  attributeChangedCallback() { if (this.#component) this.#bind(); }
  connectedCallback() {
    this.#plot = this.ownerDocument.getElementById(this.getAttribute('for'));
    if (!this.#plot) return;
    this.#plot.addEventListener('selectionready',this.#bind);
    this.#bind();
  }
  disconnectedCallback() {
    this.#plot?.removeEventListener('selectionready',this.#bind);
    if (this.#component) unmount(this.#component);
    this.#component = null;
  }
}
if (!customElements.get('fixed-energy-controls')) customElements.define('fixed-energy-controls',FixedEnergyControls);
