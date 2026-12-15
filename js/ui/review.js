import { renderFlashcard } from "./flashcard.js";
import { renderGradeButtons } from "./grade-buttons.js";

/**
 * @param {{
 *   container: HTMLElement,
 *   progress: import('../progress.js').ProgressStore,
 *   session: import('../session.js').SessionEngine,
 *   onChange: () => void,
 *   onGoLearn: () => void,
 * }} options
 */
export function renderReviewView({ container, progress, session, onChange, onGoLearn }) {
  container.replaceChildren();

  const learned = progress.learnedCount;
  const reviewed = progress.reviewedTodayCount;
  const remaining = session.reviewRemaining;

  const header = document.createElement("header");
  header.className = "study-header";
  header.innerHTML = `
    <div>
      <h1>Повторение</h1>
      <p>${subtitle(reviewed, learned)}</p>
    </div>
    <span class="chip">RU-SR</span>
  `;
  container.append(header);

  const word = session.currentReviewWord;
  if (word) {
    container.append(
      renderFlashcard({
        word,
        index: Math.max(1, learned - remaining + 1),
        total: Math.max(learned, 1),
        showTranslation: session.translationRevealed,
        onReveal: () => {
          session.revealTranslation();
          onChange();
        },
      }),
      renderGradeButtons({
        enabled: session.translationRevealed,
        onForgot: () => {
          session.gradeReviewForgot();
          onChange();
        },
        onRemember: () => {
          session.gradeReviewRemember();
          onChange();
        },
      }),
    );
    return;
  }

  const empty = document.createElement("div");
  empty.className = "empty-state";

  if (learned > 0) {
    empty.innerHTML = `
      <h2>Сессия завершена</h2>
      <p>Вы повторили все выученные слова. Можно начать заново или выучить новые.</p>
      <button type="button" class="btn btn--primary" data-action="reshuffle">Повторить снова</button>
    `;
    empty.querySelector("[data-action='reshuffle']")?.addEventListener("click", () => {
      session.rebuildQueues();
      onChange();
    });
  } else {
    empty.innerHTML = `
      <h2>Пока нечего повторять</h2>
      <p>Сначала отметьте слова как выученные на экране «Учить».</p>
      <button type="button" class="btn btn--primary" data-action="go-learn">К изучению</button>
    `;
    empty.querySelector("[data-action='go-learn']")?.addEventListener("click", onGoLearn);
  }

  container.append(empty);
}

/**
 * @param {number} reviewed
 * @param {number} learned
 */
function subtitle(reviewed, learned) {
  if (learned === 0) return "Нет выученных слов";
  return `${reviewed} из ${learned} повторено за сегодня`;
}
