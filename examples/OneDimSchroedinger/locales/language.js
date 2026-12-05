export const languages = ['en', 'de', 'ru'];

export function browserLanguages() {
  return navigator.languages?.length ? navigator.languages : [navigator.language];
}

export function chooseLanguage(preferences) {
  for (const tag of preferences) {
    const base = tag?.toLowerCase().split(/[-_]/)[0];
    if (languages.includes(base)) return base;
  }
  return 'en';
}
