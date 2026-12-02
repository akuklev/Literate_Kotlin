import Component from './HilbertCurve.svelte';
import { createWidget } from './build/js/hilbert.mjs';

const names = createWidget().attributes.map(field => field.name);

export class HilbertCurve extends Component.element {
  static get observedAttributes() { return names; }

  widget = createWidget();

  constructor() {
    super();
    for (const field of this.widget.attributes) {
      const { name } = field;
      field.subscribe(() => {
        const value = field.read();
        if (this.getAttribute(name) === String(value)) return;
        this.setAttribute(name, String(value));
        this.dispatchEvent(new CustomEvent(name + 'change', {
          detail: { [name]: value }, bubbles: true, composed: true
        }));
      });
    }
  }

  attributeChangedCallback(name, previous, text) {
    if (text === previous) return;
    const field = this.widget.attribute(name);
    const parsed = text === null ? field.initial : Number(text);
    const value = Number.isFinite(parsed) ? Math.min(field.maximum, Math.max(field.minimum, Math.round(parsed))) : field.initial;
    if (text === String(value)) field.update(() => value);
    else this.setAttribute(name, String(value));
  }

  connectedCallback() {
    for (const name of names) {
      if (Object.hasOwn(this, name)) {
        // A host can set a property before this element is defined.
        const value = this[name];
        delete this[name];
        this[name] = value;
      } else if (!this.hasAttribute(name)) {
        this.setAttribute(name, String(this[name]));
      }
    }
    return super.connectedCallback();
  }
}

for (const name of names) {
  Object.defineProperty(HilbertCurve.prototype, name, {
    get() { return this.widget.attribute(name).read(); },
    set(value) { this.setAttribute(name, String(value)); },
    configurable: true
  });
}

if (!customElements.get('hilbert-widget')) customElements.define('hilbert-widget', HilbertCurve);
