// The remaining English page labels come from the native HTML controls.
export const panelWords = {
  en: { hideWidget: 'Hide widget', showWidget: 'Show', stationarySingle: 'Stationary Wavefunction' },
  de: { hideWidget: 'Widget ausblenden', showWidget: 'Anzeigen', stationarySingle: 'Stationäre Wellenfunktion' },
  ru: { hideWidget: 'Скрыть виджет', showWidget: 'Показать', stationarySingle: 'Стационарная волновая функция' }
};

export const dynamicEnglish = {
  ...panelWords.en,
  state: 'State', energy: 'Energy, eV', fine: 'Fine energy',
  separate: 'Separate the reflected wave', trial: 'Trial energy', unit: 'eV', play: 'Play', pause: 'Pause', incidence: 'Incidence',
  boundary: 'Boundary condition', leftSide: 'from the left', rightSide: 'from the right'
};

export const potentialEnglish = {
  potential: 'Potential', description: 'Potential description',
  freehand: 'Freehand', well: 'Finite well', wall: 'One infinite wall', box: 'Infinite box',
  oscillator: 'Harmonic oscillator', coulomb: 'Coulomb', yukawa: 'Yukawa', morse: 'Morse', mie: 'Lennard-Jones(-Mie)',
  mass: 'Mass, mₑ', width: 'Width ℓ, Å', height: 'Barrier U, eV', spring: 'Stiffness k, N/m',
  charge: 'Charge product q₁q₂, e²', left: 'Left lead U₁, eV', right: 'Right lead U₂, eV',
  depth: 'Well depth D, eV', equilibrium: 'Equilibrium distance rₑ, Å', repulsion: 'Repulsive exp.',
  attraction: 'Attractive exp.', inverseRange: 'Inverse range β,', screening: 'Inverse screening length κ,',
  interpolation: 'Interpolation', smooth: 'Smooth', linear: 'Linear', steps: 'Steps'
};

export const german = {
  ...panelWords.de,
  pageTitle: '1D-Schrödinger-Gleichung',
  yukawa: 'Yukawa', morse: 'Morse', mie: 'Lennard-Jones(-Mie)',
  depth: 'Tiefe D, eV', equilibrium: 'Gleichgewichtsabstand rₑ, Å', repulsion: 'Abstoßungsexp.',
  attraction: 'Anziehungsexp.', inverseRange: 'Inverse Reichweite β,', screening: 'Inverse Abschirmlänge κ,',
  language: 'Sprache', automatic: 'Browsersprache', theme: 'Farbschema',
  crispDark: 'Kontrastreiches dunkles Farbschema', crispLight: 'Kontrastreiches helles Farbschema',
  pastelDark: 'Dunkles Pastellfarbschema', pastelLight: 'Helles Pastellfarbschema',
  potential: 'Potential', freehand: 'Freihand', box: 'Unendlich tiefer Kasten', well: 'Endlicher Topf',
  wall: 'Eine unendliche Wand', oscillator: 'Harmonischer Oszillator', coulomb: 'Coulomb',
  plot: 'Lösungsdiagramm', selected: 'Gewählte Lösung',
  description: 'Potentialbeschreibung',
  mass: 'Masse, mₑ', width: 'Breite ℓ, Å', height: 'Barriere U, eV', spring: 'Federkonstante k, N/m',
  charge: 'Ladungsprodukt q₁q₂, e²', left: 'Linkes Potential U₁, eV', right: 'Rechtes Potential U₂, eV',
  interpolation: 'Interpolation', smooth: 'Glatt', linear: 'Linear', steps: 'Stufen',
  stationary: 'Stationäre Wellenfunktionen', timeControls: 'Zeitsteuerung', play: 'Abspielen', pause: 'Pause', stop: 'Stopp', timeFs: 'Zeit, fs',
  waveDisplay: 'Wellendarstellung', customEnergy: 'Auch eine Lösung bei frei gewählter Energie zeigen',
  incidence: 'Einfall', boundary: 'Randbedingung', leftSide: 'von links', rightSide: 'von rechts', state: 'Zustand', trial: 'Frei wählbare Energie', unit: 'eV',
  energy: 'Energie, eV', fine: 'Energie fein einstellen',
  real: 'Realteil', density: 'Dichte',
  separate: 'Die reflektierte Welle trennen',
  credit: 'Nach der Adobe-Flex-Simulation von Anna Alekseeva aus dem Jahr 2010.',
  paper: 'Gleichungen und Quelltext', listing: 'Quelltextlisting'
};

export const russian = {
  ...panelWords.ru,
  pageTitle: 'Уравнение Шрёдингера (1D)',
  yukawa: 'Юкавы', morse: 'Морзе', mie: 'Леннарда-Джонса (Ми)',
  depth: 'Глубина ямы D, эВ', equilibrium: 'Равновесное расстояние rₑ, Å', repulsion: 'Показ. отталк.',
  attraction: 'Показ. притяж.', inverseRange: 'Обратная длина β,', screening: 'Обратная длина экранирования κ,',
  language: 'Язык', automatic: 'Язык браузера', theme: 'Цветовая тема',
  crispDark: 'Контрастная тёмная тема', crispLight: 'Контрастная светлая тема',
  pastelDark: 'Пастельная тёмная тема', pastelLight: 'Пастельная светлая тема',
  potential: 'Потенциал', freehand: 'Произвольный', box: 'Бесконечная яма', well: 'Конечная яма',
  wall: 'Одна бесконечная стенка', oscillator: 'Гармонический осциллятор', coulomb: 'Кулоновский',
  plot: 'График решений', selected: 'Выбранное решение',
  description: 'Описание потенциала',
  mass: 'Масса, mₑ', width: 'Ширина ℓ, Å', height: 'Высота барьера U, эВ', spring: 'Жёсткость k, Н/м',
  charge: 'Произведение зарядов q₁q₂, e²', left: 'Потенциал слева U₁, эВ', right: 'Потенциал справа U₂, эВ',
  interpolation: 'Интерполяция', smooth: 'Плавно', linear: 'Линейная', steps: 'Ступеньки',
  stationary: 'Стационарные волновые функции', timeControls: 'Управление временем', play: 'Пуск', pause: 'Пауза', stop: 'Стоп', timeFs: 'Время, фс',
  waveDisplay: 'Отображение волны', customEnergy: 'Также показать решение с выбранной энергией',
  incidence: 'Направление', boundary: 'Граничное условие', leftSide: 'слева', rightSide: 'справа', state: 'Состояние', trial: 'Заданная энергия', unit: 'эВ',
  energy: 'Энергия, эВ', fine: 'Точная настройка энергии',
  real: 'Вещественная часть', density: 'Плотность',
  separate: 'Отделить отражённую',
  credit: 'По симуляции Анны Алексеевой, написанной на Adobe Flex в 2010 году.',
  paper: 'Уравнения и исходный текст', listing: 'Листинг программы'
};

export function fixedEnergyWords(language) {
  return ({de:german,ru:russian})[language] ?? dynamicEnglish;
}
