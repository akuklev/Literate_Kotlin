import en from '../locales/states/en.html';
import de from '../locales/states/de.html';
import ru from '../locales/states/ru.html';

const notes = { en, de, ru };
export function stateNotes(language) {
  return notes[language] ?? en;
}
