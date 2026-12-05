import { intro as en } from './en.html';
import { intro as de } from './de.html';
import { intro as ru } from './ru.html';
import { 'real-part' as realPart, density } from './equations.html';
import { dynamicEnglish, german, russian } from './controls.js';
import { browserLanguages, chooseLanguage, languages } from './language.js';

const introductions = { en, de, ru };
const displayFormulas = { 'real-part': realPart, density };
const textNodes = [...document.querySelectorAll('[data-text]')];
const namedNodes = [...document.querySelectorAll('[data-aria]')];
const english = { ...dynamicEnglish };
for (const node of textNodes) english[node.dataset.text] = node.textContent.trim().replace(/\s+/g, ' ');
for (const node of namedNodes) english[node.dataset.aria] = node.getAttribute('aria-label');
const messages = { en: english, de: german, ru: russian };

export function preference(key) {
  try { return localStorage.getItem('schroedinger.' + key); } catch { return null; }
}

export function savePreference(key, value) {
  try {
    if (value === null) localStorage.removeItem('schroedinger.' + key);
    else localStorage.setItem('schroedinger.' + key, value);
  } catch { /* The current page still uses the selected setting. */ }
}

for (const slot of document.querySelectorAll('.modes [data-equation]'))
  slot.outerHTML = displayFormulas[slot.dataset.equation];

export function localize(preferred) {
  const current = chooseLanguage(languages.includes(preferred) ? [preferred] : browserLanguages());
  const words = messages[current];
  document.documentElement.lang = current;
  for (const node of textNodes) node.textContent = words[node.dataset.text];
  for (const node of namedNodes) node.setAttribute('aria-label', words[node.dataset.aria]);
  document.getElementById('introduction').innerHTML = introductions[current];
  document.title = document.querySelector('h1').textContent;
  return { language: current, words };
}
