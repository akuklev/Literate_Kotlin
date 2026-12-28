import { mount, unmount } from 'svelte';
import { writable } from 'svelte/store';
import { SharedPotential } from './build/js/solver.mjs';
import { join } from './shared-potential.js';
import { browserLanguages, chooseLanguage } from '../locales/language.js';
import Orbitals from './Orbitals.svelte';

class OrbitalsWidget extends HTMLElement {
  static observedAttributes = ['potential-id', 'lang', 'contrast', 'collapsed', 'dimensions'];
  #root = this.attachShadow({mode:'open'});
  #component; #model; #explicit; #name; #release; #unsubscribe; #clock;
  #settings = writable();
  #epoch = 0;

  get potential() { return this.#model ?? this.#explicit; }
  set potential(model) {
    if (model != null && !(model instanceof SharedPotential)) throw new TypeError('Expected a shared Schrödinger potential');
    this.#explicit = model;
    if (this.isConnected) this.#connectModel();
  }

  get expanded() { return !this.hidden && !this.hasAttribute('collapsed'); }
  set expanded(open) { this.toggleAttribute('collapsed', !open || this.hidden); }
  get dimensions() { return this.getAttribute('dimensions') === '2' ? 2 : 3; }
  set dimensions(value) { this.setAttribute('dimensions', String(value)); }
  get playback() { return this.#clock; }
  set playback(value) { this.#clock = value; this.#refresh(); }

  #refresh() {
    if (!this.#model) return;
    this.#settings.set({
      potential:this.#model, epoch:this.#epoch, clock:this.#clock,
      expanded:this.expanded, dimensions:this.dimensions, light:this.getAttribute('contrast') === 'high',
      lang:chooseLanguage([this.closest('[lang]:not([lang=""])')?.lang, ...browserLanguages()])
    });
  }

  #changed = () => {
    this.#epoch++;
    this.hidden = !this.#model.radial;
    if (this.hidden) this.expanded = false;
    this.#refresh();
  };

  #connectModel() {
    this.#unsubscribe?.();
    this.#release?.();
    const name = this.getAttribute('potential-id') || '';
    const previous = name === this.#name ? this.#model : undefined;
    const shared = name && !this.#explicit ? join(this.ownerDocument, name, previous) : null;
    this.#model = this.#explicit ?? shared?.model ?? previous ?? new SharedPotential();
    this.#name = name;
    this.#release = shared?.release;
    this.#unsubscribe = this.#model.subscribe(this.#changed);
    this.#changed();
  }

  connectedCallback() {
    if (this.#component) return;
    if (!this.#model) this.setAttribute('collapsed', '');
    this.#connectModel();
    this.#component = mount(Orbitals, { target:this.#root, props:{
      settings:this.#settings,
      toggle:() => { this.expanded = !this.expanded; },
      dimension:value => { this.dimensions = value; }
    }});
  }

  disconnectedCallback() {
    this.#unsubscribe?.();
    this.#release?.();
    this.#release = this.#unsubscribe = null;
    if (this.#component) unmount(this.#component);
    this.#component = null;
  }

  attributeChangedCallback(name, before, after) {
    if (before === after || !this.#component) return;
    if (name === 'potential-id') this.#connectModel();
    else this.#refresh();
    if (name === 'collapsed')
      this.dispatchEvent(new CustomEvent('collapsechange', {bubbles:true, composed:true}));
  }
}

if (!customElements.get('orbitals-widget')) customElements.define('orbitals-widget', OrbitalsWidget);
