import { mount, unmount } from 'svelte';
import { writable } from 'svelte/store';
import { browserLanguages, chooseLanguage } from '../locales/language.js';
import { SharedPotential } from './build/js/solver.mjs';
import { join } from './shared-potential.js';
import PotentialSelector from './PotentialSelector.svelte';

class PotentialSelectorElement extends HTMLElement {
  static observedAttributes = ['potential-id', 'lang'];
  #root = this.attachShadow({ mode: 'open' });
  #language = writable('en');
  #component; #explicit; #model; #name; #release;

  connectedCallback() {
    if (this.#component) return;
    const name = this.getAttribute('potential-id') || '';
    const previous = name === this.#name ? this.#model : undefined;
    const sharing = name && !this.#explicit ? join(this.ownerDocument, name, previous) : null;
    const model = this.#explicit ?? sharing?.model ?? previous ?? new SharedPotential();
    this.#name = name;
    this.#model = model;
    this.#release = sharing?.release;
    this.#setLanguage();
    this.#component = mount(PotentialSelector, { target: this.#root, props: {
      model, language: this.#language, choose: kind => {
        const id = this.getAttribute('for');
        const plot = id && this.getRootNode().getElementById(id);
        if (plot?.potential === model && typeof plot.selectPotential === 'function') plot.selectPotential(kind);
        else model.select(kind);
      }
    } });
  }

  disconnectedCallback() {
    if (this.#component) unmount(this.#component);
    this.#component = null;
    this.#release?.();
    this.#release = null;
  }

  attributeChangedCallback(name, before, after) {
    if (before === after || !this.#component) return;
    if (name === 'lang') this.#setLanguage();
    else { this.disconnectedCallback(); this.connectedCallback(); }
  }

  #setLanguage() {
    this.#language.set(chooseLanguage([this.closest('[lang]:not([lang=""])')?.lang, ...browserLanguages()]));
  }

  get potential() { return this.#explicit ?? this.#model; }
  set potential(model) {
    if (model != null && !(model instanceof SharedPotential)) throw new TypeError('Expected a shared Schrödinger potential');
    this.#explicit = model;
    this.#model = undefined;
    if (this.isConnected) { this.disconnectedCallback(); this.connectedCallback(); }
  }
}

if (!customElements.get('potential-selector')) customElements.define('potential-selector', PotentialSelectorElement);
