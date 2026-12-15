import { partOfSpeechLabel } from "../catalog.js";

/**
 * @param {{
 *   word: import('../catalog.js').Word,
 *   index: number,
 *   total: number,
 *   showTranslation: boolean,
 *   onReveal: () => void,
 * }} options
 */
export function renderFlashcard({ word, index, total, showTranslation, onReveal }) {
  const card = document.createElement("article");
  card.className = "flashcard";

  const example = word.example
    ? `<p class="flashcard__example">${escapeHtml(word.example)}</p>`
    : "";

  const translation = showTranslation
    ? `<p class="flashcard__ru">${escapeHtml(word.ru)}</p>`
    : "";

  card.innerHTML = `
    <div class="flashcard__meta">
      <span class="pos-badge">${escapeHtml(partOfSpeechLabel(word))}</span>
      <span class="card-count">Карточка ${index} из ${total}</span>
    </div>
    <div class="flashcard__body">
      <h2 class="flashcard__sr">${escapeHtml(word.sr)}</h2>
      <p class="flashcard__lat">${escapeHtml(word.lat)}</p>
      ${translation}
      ${example}
    </div>
    <button type="button" class="flashcard__reveal" ${showTranslation ? "disabled" : ""}>
      <span aria-hidden="true">${showTranslation ? "◉" : "◎"}</span>
      ${showTranslation ? "Перевод открыт" : "Показать перевод"}
    </button>
  `;

  const revealBtn = card.querySelector(".flashcard__reveal");
  revealBtn?.addEventListener("click", () => {
    if (!showTranslation) onReveal();
  });

  return card;
}

/**
 * @param {string} value
 */
function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
