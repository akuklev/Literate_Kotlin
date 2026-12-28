// The remaining English page labels come from the native HTML controls.
export const panelWords = {
  en: { hideWidget: 'Hide widget', showWidget: 'Show', stationarySingle: 'Stationary Wavefunction' },
  de: { hideWidget: 'Widget ausblenden', showWidget: 'Anzeigen', stationarySingle: 'Stationäre Wellenfunktion' },
  ru: { hideWidget: 'Скрыть виджет', showWidget: 'Показать', stationarySingle: 'Стационарная волновая функция' }
};

export const dynamicEnglish = {
  ...panelWords.en,
  state: 'State', energy: 'Energy,\u00a0eV', fine: 'Fine energy',
  separate: 'Separate reflected wave', trial: 'Trial energy', unit: 'eV', play: 'Play', pause: 'Pause', incidence: 'Incidence',
  boundary: 'Boundary condition', leftSide: 'from the left', rightSide: 'from the right'
};

export const potentialEnglish = {
  potential: 'Potential', description: 'About this potential',
  freehand: 'Freehand', well: 'Finite well', wall: 'One infinite wall', box: 'Infinite box',
  bottom: 'Bottom level V₀,\u00a0eV', diffuseness: 'Diffuseness s,\u00a0Å',
  oscillator: 'Oscillator', shape: 'Oscillator type', harmonic: 'Harmonic oscillator',
  anharmonic: 'ϕ⁴-anharmonic oscillator', parabolic: 'Harmonic double well', higgs: 'Higgs double well',
  offset: 'Half-separation d,\u00a0Å', quartic: 'Quartic coefficient β,',
  coulomb: 'Coulomb', yukawa: 'Yukawa', morse: 'Morse', mie: 'Lennard-Jones(-Mie)',
  mass: 'Mass,\u00a0mₑ', width: 'Width ℓ,\u00a0Å', height: 'Barrier U,\u00a0eV', spring: 'Stiffness k,\u00a0N/m',
  charge: 'Charge product q₁q₂,\u00a0e²', left: 'Left lead U₁,\u00a0eV', right: 'Right lead U₂,\u00a0eV',
  depth: 'Well depth D,\u00a0eV', equilibrium: 'Equilibrium distance rₑ,\u00a0Å', repulsion: 'Repulsive exp.',
  attraction: 'Attractive exp.', inverseRange: 'Inverse range β,', screening: 'Inverse screening length κ,',
  interpolation: 'Interpolation', smooth: 'Smooth', linear: 'Linear', steps: 'Steps'
};

export const german = {
  ...panelWords.de,
  bottom: 'Bodenniveau V₀,\u00a0eV', diffuseness: 'Diffusität s,\u00a0Å',
  pageTitle: '1D-Schrödinger-Gleichung',
  yukawa: 'Yukawa', morse: 'Morse', mie: 'Lennard-Jones(-Mie)',
  depth: 'Tiefe D,\u00a0eV', equilibrium: 'Gleichgewichtsabstand rₑ,\u00a0Å', repulsion: 'Abstoßungsexp.',
  attraction: 'Anziehungsexp.', inverseRange: 'Inverse Reichweite β,', screening: 'Inverse Abschirmlänge κ,',
  language: 'Sprache', automatic: 'Browsersprache', theme: 'Farbschema',
  crispDark: 'Kontrastreiches dunkles Farbschema', crispLight: 'Kontrastreiches helles Farbschema',
  pastelDark: 'Dunkles Pastellfarbschema', pastelLight: 'Helles Pastellfarbschema',
  potential: 'Potential', freehand: 'Freihand', box: 'Unendlich tiefer Kasten', well: 'Endlicher Topf',
  wall: 'Eine unendliche Wand', oscillator: 'Oszillator', coulomb: 'Coulomb',
  shape: 'Oszillatortyp', harmonic: 'Harmonischer Oszillator', anharmonic: 'ϕ⁴-anharmonischer Oszillator',
  parabolic: 'Harmonischer Doppeltopf', higgs: 'Higgs-Doppeltopf',
  offset: 'Halber Abstand d,\u00a0Å', quartic: 'Koeffizient β von x⁴,',
  plot: 'Lösungsdiagramm', selected: 'Gewählte Lösung',
  description: 'Zu diesem Potential',
  mass: 'Masse,\u00a0mₑ', width: 'Breite ℓ,\u00a0Å', height: 'Barriere U,\u00a0eV', spring: 'Federkonstante k,\u00a0N/m',
  charge: 'Ladungsprodukt q₁q₂,\u00a0e²', left: 'Linkes Potential U₁,\u00a0eV', right: 'Rechtes Potential U₂,\u00a0eV',
  interpolation: 'Interpolation', smooth: 'Glatt', linear: 'Linear', steps: 'Stufen',
  stationary: 'Stationäre Wellenfunktionen', timeControls: 'Zeitsteuerung', play: 'Abspielen', pause: 'Pause', stop: 'Stopp', timeFs: 'Zeit,\u00a0fs',
  waveDisplay: 'Wellendarstellung', customEnergy: 'Auch eine Lösung bei frei gewählter Energie zeigen',
  incidence: 'Einfall', boundary: 'Randbedingung', leftSide: 'von links', rightSide: 'von rechts', state: 'Zustand', trial: 'Frei wählbare Energie', unit: 'eV',
  energy: 'Energie,\u00a0eV', fine: 'Energie fein einstellen',
  real: 'Realteil', density: 'Dichte',
  separate: 'Die reflektierte Welle trennen',
  credit: 'Nach der Adobe-Flex-Simulation von', originalAuthor: 'Anna Alekseeva',
  creditEnd: ' aus dem Jahr 2010',
  paper: 'Gleichungen und Quelltext', listing: 'Quelltextlisting'
};

export const russian = {
  ...panelWords.ru,
  bottom: 'Уровень дна V₀,\u00a0эВ', diffuseness: 'Диффузность s,\u00a0Å',
  pageTitle: 'Уравнение Шрёдингера (1D)',
  yukawa: 'Юкавы', morse: 'Морзе', mie: 'Леннарда-Джонса(-Ми)',
  depth: 'Глубина ямы D,\u00a0эВ', equilibrium: 'Равновесное расстояние rₑ,\u00a0Å', repulsion: 'Показ. отталк.',
  attraction: 'Показ. притяж.', inverseRange: 'Обратная длина β,', screening: 'Обратная длина экранирования κ,',
  language: 'Язык', automatic: 'Язык браузера', theme: 'Цветовая тема',
  crispDark: 'Контрастная тёмная тема', crispLight: 'Контрастная светлая тема',
  pastelDark: 'Пастельная тёмная тема', pastelLight: 'Пастельная светлая тема',
  potential: 'Потенциал', freehand: 'Произвольный', box: 'Бесконечная яма', well: 'Конечная яма',
  wall: 'Бесконечная стенка', oscillator: 'Осциллятор', coulomb: 'Кулона',
  shape: 'Тип осциллятора', harmonic: 'Гармонический осциллятор', anharmonic: 'ϕ⁴-ангармонический осциллятор',
  parabolic: 'Две параболические ямы', higgs: 'Двойная яма Хиггса',
  offset: 'Половина расстояния d,\u00a0Å', quartic: 'Коэффициент β при x⁴,',
  plot: 'График решений', selected: 'Выбранное решение',
  description: 'Об этом потенциале',
  mass: 'Масса,\u00a0mₑ', width: 'Ширина ℓ,\u00a0Å', height: 'Высота барьера U,\u00a0эВ', spring: 'Жёсткость k,\u00a0Н/м',
  charge: 'Произведение зарядов q₁q₂,\u00a0e²', left: 'Потенциал слева U₁,\u00a0эВ', right: 'Потенциал справа U₂,\u00a0эВ',
  interpolation: 'Интерполяция', smooth: 'Плавно', linear: 'Линейная', steps: 'Ступеньки',
  stationary: 'Стационарные волновые функции', timeControls: 'Управление временем', play: 'Пуск', pause: 'Пауза', stop: 'Стоп', timeFs: 'Время,\u00a0фс',
  waveDisplay: 'Отображение волны', customEnergy: 'Также показать решение с выбранной энергией',
  incidence: 'Направление', boundary: 'Граничное условие', leftSide: 'слева', rightSide: 'справа', state: 'Состояние', trial: 'Заданная энергия', unit: 'эВ',
  energy: 'Энергия,\u00a0эВ', fine: 'Точная настройка энергии',
  real: 'Вещественная часть', density: 'Плотность',
  separate: 'Отделить отражённую',
  credit: 'По симуляции', originalAuthor: 'Анны Алексеевой',
  creditEnd: ', написанной на Adobe Flex в 2010 году',
  paper: 'Уравнения и исходный текст', listing: 'Листинг программы'
};

export function fixedEnergyWords(language) {
  return ({de:german,ru:russian})[language] ?? dynamicEnglish;
}
