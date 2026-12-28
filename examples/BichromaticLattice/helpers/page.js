const theme=document.querySelector('#theme');
const language=document.querySelector('#language');
const lattice=document.querySelector('bichromatic-lattice');
const words={
  en:['Bichromatic Lattice','Browser language','Color theme','Language',
      'Crisp dark theme','Crisp light theme','Pastel dark theme','Pastel light theme',
      'Illustrated equations and source','Source listing'],
  de:['Bichromatisches Gitter','Browsersprache','Farbschema','Sprache',
      'Kontrastreich dunkel','Kontrastreich hell','Pastell dunkel','Pastell hell',
      'Gleichungen und Quelltext mit Abbildungen','Quelltext mit Zeilennummern'],
  ru:['Бихроматическая решётка','Язык браузера','Цветовая тема','Язык',
      'Контрастная тёмная','Контрастная светлая','Пастельная тёмная','Пастельная светлая',
      'Уравнения и исходный код с иллюстрациями','Листинг программы']
};
function applyLanguage() {
  const preferred=(navigator.languages?.length ? navigator.languages : [navigator.language])
    .map(tag=>tag.toLowerCase().split('-')[0]).find(tag=>Object.hasOwn(words,tag));
  const lang=language.value==='auto' ? preferred || 'en' : language.value;
  const [title,automatic,colors,languages,...other]=words[lang];
  document.documentElement.lang=lang;
  document.title=title;
  document.querySelector('h1').textContent=title;
  lattice.setAttribute('language',lang);
  language.options[0].textContent=automatic;
  language.setAttribute('aria-label',languages);
  theme.setAttribute('aria-label',colors);
  [...theme.options,...document.querySelectorAll('footer a')].forEach((el,i)=>el.textContent=other[i]);
}
function remember(menu,apply) {
  const key='bichromatic.'+menu.id;
  try {
    const saved=localStorage.getItem(key);
    if ([...menu.options].some(o=>o.value===saved)) menu.value=saved;
  } catch {}
  menu.addEventListener('change',()=>{
    try { localStorage.setItem(key,menu.value); } catch {}
    apply();
  });
  apply();
}
remember(theme,()=>document.documentElement.dataset.theme=theme.value);
remember(language,applyLanguage);
window.addEventListener('languagechange',applyLanguage);
