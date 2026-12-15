import { getAllWords } from "../catalog.js";
import { renderFlashcard } from "./flashcard.js";
import { renderGradeButtons } from "./grade-buttons.js";

/**
 * @param {{
 *   container: HTMLElement,
 *   progress: import('../progress.js').ProgressStore,
 *   session: import('../session.js').SessionEngine,
 *   onChange: () => void,
 * }} options
 */
export function renderLearnView({ container, progress, session, onChange }) {
  container.replaceChildren();

  const totalNew = session.learnTotalNew;
  const doneToday = progress.learnedTodayCount;
  const remaining = session.learnRemaining;

  const header = document.createElement("header");
  header.className = "study-header";
  header.innerHTML = `
    <div>
      <h1>Учить</h1>
      <p>${subtitle(doneToday, totalNew)}</p>
    </div>
    <span class="chip">RU-SR</span>
  `;
  container.append(header);

  const word = session.currentLearnWord;
  if (word) {
    container.append(
      renderFlashcard({
        word,
        index: Math.max(1, totalNew - remaining + 1),
        total: Math.max(totalNew, 1),
        showTranslation: session.translationRevealed,
        onReveal: () => {
          session.revealTranslation();
          onChange();
        },
      }),
      renderGradeButtons({
        enabled: session.translationRevealed,
        onForgot: () => {
          session.gradeLearnForgot();
          onChange();
        },
        onRemember: () => {
          session.gradeLearnRemember();
          onChange();
        },
      }),
    );
    return;
  }

  const empty = document.createElement("div");
  empty.className = "empty-state";
  const catalogEmpty = getAllWords().length === 0;
  empty.innerHTML = `
    <h2>${catalogEmpty ? "Словарь пуст" : "Новых слов нет"}</h2>
    <p>${
      catalogEmpty
        ? "Добавьте data/words.json в приложение."
        : "Все слова уже в выученных. Перейдите к повторению."
    }</p>
  `;
  container.append(empty);
}

/**
 * @param {number} doneToday
 * @param {number} totalNew
 */
function subtitle(doneToday, totalNew) {
  if (totalNew === 0) return "Все слова выучены";
  return `${doneToday} выучено сегодня · осталось ${totalNew}`;
}
