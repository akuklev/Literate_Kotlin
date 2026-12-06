import { writable } from 'svelte/store';

// The neutral fine thumb is aligned with the coarse thumb, even on a track pinned to an edge.
function sliderWindow(energy, min, max) {
  const coarse = Math.max(min, Math.min(energy, max));
  const position = (coarse - min) / (max - min);
  const fineOffset = Math.max(0, Math.min(position - .25, .5));
  const neutral = 2 * (position - fineOffset);
  const span = (max - min) / 20;
  const low = Math.max(min, coarse - neutral * span);
  const high = Math.min(max, coarse + (1 - neutral) * span);
  return { coarse, fineOffset, fine: [low, high] };
}

export class EnergySelection {
  #values = writable(null);
  subscribe = this.#values.subscribe;
  #previous; #sliders; #adjusting = false;
  constructor(port, write) {
    this.port = port;
    this.write = write;
    this.refresh();
  }
  refresh(recenter = false) {
    const p = this.port, model = p.potential;
    const min = model.ymin, max = model.ymax, energy = p.energy;
    const previous = this.#previous;
    if (recenter || !previous || previous.min !== min || previous.max !== max || previous.kind !== model.kind ||
        (!this.#adjusting && (previous.energy !== energy || previous.level !== p.level))) {
      this.#sliders = sliderWindow(energy, min, max);
    }
    this.#previous = { min, max, energy, kind:model.kind, level:p.level };
    this.#values.set({ min, max, energy, ...this.#sliders, level:p.level, numbers:model.numbers, energies:model.levels,
      matchedLevel:p.matchedLevel, lastBoundLevel:p.lastBoundLevel, fixedEnergyKind:p.fixedEnergyKind, notes:p.solutionNotes,
      direction:p.directionKind, right:p.directionRight, canReverse:p.canReverse, boundary:p.boundaryLabel,
      separate:p.separate, canSeparate:p.canSeparate, abovePotential:energy > model.maximumValue, lang:p.words.language });
  }
  edit(name, value) {
    if (typeof value === 'number' && !Number.isFinite(value)) { this.refresh(); return; }
    this.#adjusting = name === 'fine';
    try {
      this.write(name === 'fine' || name === 'sweep' ? 'energy' : name,value);
      this.refresh(name === 'sweep' || name === 'energy' || name === 'level');
    } finally { this.#adjusting = false; }
  }
}
