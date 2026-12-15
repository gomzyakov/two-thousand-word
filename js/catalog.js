/** @typedef {{ id: string, sr: string, lat: string, ru: string, pos?: string, example?: string, rank?: number, freq?: number, corpusRank?: number }} Word */

/** @type {Word[]} */
let words = [];

/**
 * @param {Word} word
 * @returns {string}
 */
export function partOfSpeechLabel(word) {
  if (!word.pos) return "?";
  return word.pos.charAt(0).toUpperCase();
}

export async function loadCatalog() {
  const response = await fetch("./data/words.json");
  if (!response.ok) {
    throw new Error(`Не удалось загрузить словарь (${response.status})`);
  }
  words = await response.json();
  return words;
}

export function getAllWords() {
  return words;
}

/**
 * @param {string} id
 * @returns {Word | undefined}
 */
export function getWordById(id) {
  return words.find((word) => word.id === id);
}
