import { languages } from './locales/language.js';
import { localize, preference, savePreference } from './locales/page.js';
import { playbackIcons } from './helpers/playback-icons.js';

const plot = document.querySelector('#primary');
const viewer = document.querySelector('#packets');
const orbitals = document.querySelector('#orbitals');
const observers = [...document.querySelectorAll('superposition-widget')];
const form = document.querySelector('#controls');
const fields = form.elements;
const displays = [...form.querySelectorAll('input[name=display]')];
const selectLanguage = document.querySelector('#language');
const theme = document.querySelector('#theme');
const selection = document.querySelector('#selection');
const customEnergy = document.querySelector('#custom-energy');
const stationaryButton = document.querySelector('#stationary-visibility');
const stationaryOptions = document.querySelector('#stationary-options');
const stationaryTitle = document.querySelector('#stationary-title');
const plotBox = plot.closest('.plot');
let clock = { running:false, time:0 }, editingTime = false;
let page, previousBoundOnly;

fields.play.innerHTML = playbackIcons.play;
fields.resetTime.innerHTML = playbackIcons.stop;

function updateStationaryHeading() {
  const hidden = plotBox.hidden;
  const action = hidden ? page.words.showWidget : page.words.hideWidget;
  stationaryTitle.textContent = hidden ? page.words.stationarySingle : page.words.stationary;
  if (hidden) stationaryTitle.title = stationaryTitle.textContent;
  else stationaryTitle.removeAttribute('title');
  stationaryButton.textContent = hidden ? action : '—';
  stationaryButton.title = action;
  stationaryButton.setAttribute('aria-label', action);
  stationaryButton.setAttribute('aria-expanded', String(!hidden));
}

function setStationaryHidden(hidden) {
  if (hidden === plotBox.hidden) return;
  plotBox.hidden = stationaryOptions.hidden = hidden;
  viewer.toggleAttribute('stationary-hidden', hidden);
  if (hidden) {
    viewer.removeAttribute('collapsed');
    if (viewer.state === 'selected' && !plot.level) viewer.state = 'coherent';
  }
  updateStationaryHeading();
}

stationaryButton.addEventListener('click', () => setStationaryHidden(!plotBox.hidden));
let restoreEvolving = false;
orbitals.addEventListener('collapsechange', () => {
  if (orbitals.expanded) {
    restoreEvolving = !viewer.hasAttribute('collapsed');
    viewer.setAttribute('collapsed', '');
  } else if (restoreEvolving) {
    restoreEvolving = false;
    viewer.removeAttribute('collapsed');
  }
});
viewer.addEventListener('collapsechange', () => {
  if (viewer.hasAttribute('collapsed')) setStationaryHidden(false);
  else if (orbitals.expanded) orbitals.expanded = false;
});

function updateView() {
  const e = plot.energy;
  for (const widget of observers) {
    widget.setAttribute('energy', String(e));
    widget.level = plot.level;
    widget.toggleAttribute('from-right', plot.hasAttribute('from-right'));
  }
  if (plotBox.hidden && viewer.state === 'selected' && !plot.level) viewer.state = 'coherent';
  const modes = plot.presentation.split(' ');
  for (const box of displays) box.checked = modes.includes(box.value);
  selection.disabled = plot.boundOnly;
  if (previousBoundOnly !== plot.boundOnly) {
    previousBoundOnly = plot.boundOnly;
    customEnergy.open = !plot.boundOnly;
    if (customEnergy.open) viewer.state = 'selected';
    else if (viewer.state === 'selected') viewer.state = 'coherent';
  }
}

function showClock(frame, refreshInput = false) {
  clock = frame;
  const action = clock.running ? 'pause' : 'play';
  if (fields.play.ariaPressed !== String(clock.running)) {
    fields.play.innerHTML = playbackIcons[action];
    fields.play.setAttribute('aria-pressed',String(clock.running));
  }
  if (fields.play.title !== page.words[action]) {
    fields.play.title = page.words[action];
    fields.play.setAttribute('aria-label', page.words[action]);
  }
  if (refreshInput || (!editingTime && document.activeElement !== fields.time)) {
    const fs = clock.time*plot.femtosecondsPerUnit;
    fields.time.value = Number(clock.running ? fs.toFixed(5) : fs.toPrecision(14));
  }
}

function commitTime() {
  const tau = fields.time.valueAsNumber/plot.femtosecondsPerUnit;
  editingTime = false;
  if (Number.isFinite(tau)) plot.playback.seek(tau);
  showClock(clock,true);
}

fields.time.addEventListener('input', () => { editingTime = true; });
fields.time.addEventListener('blur', () => { if (editingTime) commitTime(); else showClock(clock,true); });
fields.time.addEventListener('keydown', event => {
  if (event.key === 'Enter') { event.preventDefault(); commitTime(); }
  if (event.key === 'Escape') { editingTime = false; showClock(clock,true); }
});
fields.play.addEventListener('click', () => {
  if (clock.running) plot.playback.pause(); else plot.playback.play();
});
fields.resetTime.addEventListener('click', () => {
  plot.playback.pause();
  plot.playback.seek(0);
});
customEnergy.addEventListener('toggle', () => {
  if (plot.boundOnly === customEnergy.open) plot.boundOnly = !customEnergy.open;
});
viewer.addEventListener('statechange', ({detail}) => {
  if (detail.state === 'selected') setStationaryHidden(false);
  const boundOnly = detail.state !== 'selected';
  if (plot.boundOnly !== boundOnly) plot.boundOnly = boundOnly;
});
form.addEventListener('change', ({ target }) => {
  if (selection.contains(target)) return;
  const { name } = target;
  if (name === 'time') commitTime();
  else if (name === 'display') {
    if (!displays.some(box => box.checked)) displays.find(box => box !== target).checked = true;
    plot.presentation = displays.filter(box => box.checked).map(box => box.value).join(' ');
  }
});

function changeLanguage() {
  page = localize(selectLanguage.value);
  updateStationaryHeading();
  fields.resetTime.title = page.words.stop;
  for (const widget of document.querySelectorAll('potential-selector, schroedinger-widget, superposition-widget, orbitals-widget')) widget.lang = page.language;
  updateView();
  showClock(clock);
}
const saved = preference('language');
selectLanguage.value = languages.includes(saved) ? saved : 'auto';
selectLanguage.addEventListener('change', () => {
  savePreference('language', selectLanguage.value === 'auto' ? null : selectLanguage.value);
  changeLanguage();
});
window.addEventListener('languagechange', () => { if (selectLanguage.value === 'auto') changeLanguage(); });

function applyTheme() {
  document.documentElement.dataset.theme = theme.value;
  const light = getComputedStyle(document.documentElement).colorScheme === 'light';
  for (const widget of [...observers, orbitals]) widget.setAttribute('contrast', light ? 'high' : 'low');
}
const savedTheme = preference('theme');
theme.value = [...theme.options].some(option => option.value === savedTheme) ? savedTheme : 'monitor';
theme.addEventListener('change', () => { applyTheme(); savePreference('theme', theme.value); });
applyTheme();

customElements.whenDefined('schroedinger-widget').then(() => {
  const shareEnergyScale = () => { for (const widget of observers) widget.energyScale = plot.energyScale; };
  function linkSelection() { for (const widget of observers) widget.selection = plot.selection; }
  plot.addEventListener('selectionready',linkSelection);
  linkSelection();
  for (const widget of [...observers, orbitals]) widget.playback = plot.playback;
  plot.addEventListener('energyscalechange',shareEnergyScale);
  shareEnergyScale();
  changeLanguage();
  plot.playback.frames.subscribe(showClock);
  plot.addEventListener('potentialchange', updateView);
  plot.addEventListener('viewchange', updateView);
  plot.playback.play();
});
