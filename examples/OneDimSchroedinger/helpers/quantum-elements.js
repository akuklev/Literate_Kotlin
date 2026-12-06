import { mount, unmount } from 'svelte';
import { writable } from 'svelte/store';
import QuantumPlot from './QuantumPlot.svelte';
import { SpatialCamera } from './spatial-camera.js';
import { PhaseViewport, PlotPort, QuantumPort, SharedPotential } from './build/js/solver.mjs';
import { EnergySelection } from './energy-selection.js';
import { join } from './shared-potential.js';
import { browserLanguages, chooseLanguage } from '../locales/language.js';

import { presentations } from './quantum-words.js';

const states = ['auto', 'selected', 'coherent', 'packet', 'custom'];

class QuantumElement extends HTMLElement {
  static observedAttributes = ['potential-id', 'state', 'view', 'contrast', 'lang', 'energy', 'level', 'from-right', 'separate', 'controls', 'collapsed', 'stationary-hidden'];

  #root = this.attachShadow({ mode: 'open' });
  #component; #port; #settings; #release; #unsubscribe;
  #previous; #previousPort; #name; #explicit;
  #clock; #unsubscribeClock; #energyScale;
  #time = writable({running:false, time:0});

  #sharedSelection; #localSelection; #selectionInputs;
  get selection() { return this.#sharedSelection ?? this.#localSelection; }
  #unsubscribeSelection;
  set selection(value) {
    if (this.#sharedSelection === value) return;
    this.#sharedSelection = value;
    if (this.#component) this.#connectSelection();
    this.#refresh();
  }

  #connectSelection() {
    this.#unsubscribeSelection?.();
    this.#unsubscribeSelection = this.#sharedSelection?.subscribe(({separate}) => this.toggleAttribute('separate',separate));
  }

  #selectionFor(state) {
    if (state!=='selected' || !this.#port) return null;
    if (this.#sharedSelection) return this.#sharedSelection;
    if (!this.#localSelection) {
      this.#localSelection = new EnergySelection(new PlotPort(this.potential),(name,value)=>{
        const local = this.#localSelection.port;
        if (name==='level') { local.setLevel(value); this.level=value; }
        else if (name==='energy') { local.setEnergy(value); this.energy=value; }
        else if (name==='separate') { local.setSeparate(value); this.toggleAttribute(name,value); }
        else { local.setFromRight(value); this.toggleAttribute(name,value); }
      });
    }
    const key=[this.energy,this.level,this.hasAttribute('from-right'),this.hasAttribute('separate'),this.#epoch].join('/');
    if (this.#selectionInputs!==key) {
      const p=this.#localSelection.port;
      if (!this.level && (p.energy!==this.energy || p.level)) p.setEnergy(this.energy);
      p.setLevel(this.level); p.setFromRight(this.hasAttribute('from-right')); p.setSeparate(this.hasAttribute('separate'));
      this.#localSelection.refresh();
      this.#selectionInputs=key;
    }
    return this.#localSelection;
  }

  get energyScale() { return this.#energyScale; }
  set energyScale(scale) {
    if (scale != null && !(Number.isFinite(scale.min) && Number.isFinite(scale.max) && scale.max > scale.min &&
        Number.isFinite(scale.pixels) && scale.pixels > 0)) throw new TypeError('Expected an energy interval and its height in pixels');
    this.#energyScale = scale && { min:scale.min, max:scale.max, pixels:scale.pixels };
    this.#refresh();
  }

  get playback() { return this.#clock; }
  set playback(clock) {
    if (clock === this.#clock) return;
    this.#clock = clock;
    if (this.#component) { this.#connectClock(); this.#refresh(); }
  }

  #connectClock() {
    this.#unsubscribeClock?.();
    if (this.#clock?.frames) this.#unsubscribeClock = this.#clock.frames.subscribe(this.#time.set);
    else if (this.#clock) this.#unsubscribeClock = this.#clock.subscribe(time =>
      this.#time.set({running:time !== null, time:time ?? 0}));
    else this.#time.set({running:false, time:0});
  }
  #heatCamera = new PhaseViewport();
  #densityCamera = new PhaseViewport();
  #spatialCameras = {surface:new SpatialCamera(), scatter3d:new SpatialCamera()};
  #epoch = 0;
  #queued = false;

  get phaseSpace() { return this.localName === 'phasespace-widget'; }
  get state() {
    const requested = this.getAttribute('state');
    return states.includes(requested) ? requested : (this.phaseSpace ? 'selected' : 'auto');
  }
  set state(value) { this.setAttribute('state', value); }
  get potential() { return this.#port?.potential ?? this.#explicit ?? this.#previous; }
  set potential(model) {
    if (model != null && !(model instanceof SharedPotential)) throw new TypeError('Expected a shared Schrödinger potential');
    this.#explicit = model;
    if (this.isConnected) {
      this.disconnectedCallback();
      this.connectedCallback();
    }
  }

  get energy() {
    const input = this.getAttribute('energy')?.trim();
    return input && Number.isFinite(Number(input)) ? Number(input) : 8;
  }
  set energy(value) {
    if (!Number.isFinite(value)) return;
    this.removeAttribute('level');
    this.setAttribute('energy', String(value));
  }
  get level() { return Math.max(0, Number.parseInt(this.getAttribute('level'), 10) || 0); }
  set level(value) { this.setAttribute('level', String(value)); }

  #config() {
    const state = this.state, view = this.getAttribute('view');
    return {
      port: this.#port, epoch: this.#epoch, mixVersion: this.#port?.mixVersion, energyScale: this.#energyScale, clock: this.#clock,
      state, selection:this.#selectionFor(state), hasSharedSelection:!!this.#sharedSelection,
      collapsed: this.hasAttribute('collapsed'), stationaryHidden: this.hasAttribute('stationary-hidden'),
      controlsTarget:this.getRootNode().getElementById?.(this.getAttribute('controls') || ''),
      view: view === 'all' || presentations.includes(view) ? view : (this.phaseSpace ? 'heatmap' : 'all'),
      energy: this.energy, level: this.level, right: this.hasAttribute('from-right'), separate: this.hasAttribute('separate'),
      high: this.getAttribute('contrast') === 'high',
      lang: chooseLanguage([this.closest('[lang]:not([lang=""])')?.lang, ...browserLanguages()])
    };
  }

  #refresh() {
    if (this.#queued || !this.#port) return;
    this.#queued = true;
    queueMicrotask(() => {
      this.#queued = false;
      if (this.#port) this.#settings.set(this.#config());
    });
  }

  connectedCallback() {
    if (this.#component) return;
    const name = this.getAttribute('potential-id') || '';
    const previous = name === this.#name ? this.#previous : undefined;
    const sharing = name && !this.#explicit ? join(this.ownerDocument, name, previous) : null;
    const model = this.#explicit ?? sharing?.model ?? previous ?? new SharedPotential();
    this.#previous = model;
    this.#name = name;
    this.#release = sharing?.release;
    this.#port = this.#previousPort?.potential === model ? this.#previousPort : new QuantumPort(model);
    this.#previousPort = this.#port;
    if (this.#localSelection?.port.potential !== model) { this.#localSelection=null; this.#selectionInputs=null; }
    this.#settings = writable(this.#config());
    this.#component = mount(QuantumPlot, {
      target: this.#root,
      props: { settings: this.#settings, playback: this.#time, heatCamera: this.#heatCamera, densityCamera: this.#densityCamera,
        spatialCameras: this.#spatialCameras,
        change: (key, value) => {
          if (key === 'separate' || key === 'collapsed') this.toggleAttribute(key,value);
          else if (key === 'state' && value === this.state && this.hasAttribute('stationary-hidden'))
            this.#announceState();
          else this.setAttribute(key,value);
        },
        mixed: () => this.#refresh() }
    });
    this.#connectSelection();
    this.#connectClock();
    this.#unsubscribe = model.subscribe(() => {
      this.#epoch++;
      this.#refresh();
    });
  }

  disconnectedCallback() {
    this.#unsubscribeSelection?.();
    this.#unsubscribeSelection = null;
    this.#unsubscribeClock?.();
    this.#unsubscribeClock = null;
    this.#unsubscribe?.();
    this.#release?.();
    this.#unsubscribe = this.#release = null;
    if (this.#component) unmount(this.#component);
    this.#component = this.#port = null;
  }

  attributeChangedCallback(name, before, after) {
    if (before === after || !this.#port) return;
    if (name === 'separate' && this.#sharedSelection && this.#sharedSelection.port.separate !== (after !== null))
      this.#sharedSelection.edit('separate',after !== null);
    if (name === 'potential-id') {
      this.disconnectedCallback();
      this.connectedCallback();
    } else this.#refresh();
    if (name === 'state') this.#announceState();
    if (name === 'collapsed')
      this.dispatchEvent(new CustomEvent('collapsechange', {bubbles:true, composed:true}));
  }

  #announceState() {
    this.dispatchEvent(new CustomEvent('statechange', {bubbles:true, composed:true, detail:{state:this.state}}));
  }

  sceneAt(femtoseconds = 0, view = this.#config().view) {
    if (!this.#port) return null;
    const c = this.#config();
    this.#port.configure(c.state, c.energy, c.level, c.right);
    this.#port.separate = c.separate;
    if (this.#port.status) return null;
    const time = femtoseconds / this.#port.femtosecondsPerUnit;
    const snapshot = kind => {
      let scene;
      if (kind === 'phaseDensity') scene = this.#port.densityWindow(this.#densityCamera, time);
      else if (kind === 'heatmap' && this.#heatCamera.moved) scene = this.#port.heatmapWindow(this.#heatCamera, time);
      else if (kind === 'surface' || kind === 'scatter3d') scene = this.#spatialCameras[kind].sample(this.#port,kind,time);
      else scene = this.#port.scene(kind, time);
      if (!scene) return null;
      let contours;
      if (kind === 'heatmap') {
        const c = this.#heatCamera;
        const bounds = c.moved ? [c.xmin,c.xmax,c.ymin,c.ymax] : [scene.x[0],scene.x.at(-1),scene.y[0],scene.y.at(-1)];
        contours = this.#port.planckContours(...bounds).map(({number,energy,eigenEnergy,opacity,paths}) =>
          ({number,energy,eigenEnergy,opacity,paths:paths.map(segment => segment.slice())}));
      }
      return {
        kind: scene.kind, x: scene.x.slice(), y: scene.y.slice(), z: scene.z.slice(),
        marginalX: scene.marginalX.slice(), marginalY: scene.marginalY.slice(),
        positionLimit: scene.positionLimit, momentumLimit: scene.momentumLimit, colorLimit: scene.colorLimit,
        ...(kind === 'heatmap' && {positionRe:scene.positionRe.slice(), positionIm:scene.positionIm.slice(),
          momentumRe:scene.momentumRe.slice(), momentumIm:scene.momentumIm.slice(), contours}),
        ...(kind === 'surface' && {signed:scene.signed}),
        ...(scene.components && {components:Object.fromEntries(['incidentRe','incidentIm','reflectedRe','reflectedIm']
          .map(name=>[name,scene.components[name].slice()]))}),
        ...(scene.potentialCurve && {potentialCurve:{x:scene.potentialCurve.x.slice(), energy:scene.potentialCurve.energy.slice(),
          minimum:scene.potentialCurve.minimum, maximum:scene.potentialCurve.maximum,
          hardWalls:scene.potentialCurve.hardWalls.slice(), diameterScale:scene.potentialCurve.diameterScale,
          boundaries:scene.potentialCurve.boundaries.map(({x, sign}) => ({x, sign}))}})
      };
    };
    return view === 'all' ? Object.fromEntries(presentations.map(kind => [kind, snapshot(kind)])) : snapshot(view);
  }
}

if (!customElements.get('phasespace-widget')) customElements.define('phasespace-widget', class extends QuantumElement {});
if (!customElements.get('superposition-widget')) customElements.define('superposition-widget', class extends QuantumElement {});
