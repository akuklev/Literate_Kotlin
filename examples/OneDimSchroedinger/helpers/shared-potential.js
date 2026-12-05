import { SharedPotential } from './build/js/solver.mjs';

const experiments = new WeakMap();
export function join(document, name, previous) {
  let names = experiments.get(document);
  if (!names) experiments.set(document, names = new Map());
  let entry = names.get(name);
  if (!entry) names.set(name, entry = { model: previous ?? new SharedPotential(), readers: 0 });
  entry.readers++;
  return { model: entry.model, release() { if (--entry.readers === 0) names.delete(name); } };
}
