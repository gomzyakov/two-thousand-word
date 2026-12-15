/**
 * @param {{
 *   enabled: boolean,
 *   onForgot: () => void,
 *   onRemember: () => void,
 * }} options
 */
export function renderGradeButtons({ enabled, onForgot, onRemember }) {
  const row = document.createElement("div");
  row.className = `grade-row${enabled ? "" : " is-disabled"}`;
  row.innerHTML = `
    <button type="button" class="grade-btn grade-btn--forgot" aria-label="Не помню">
      <span class="grade-btn__circle" aria-hidden="true">✕</span>
      <span class="grade-btn__label">Не помню</span>
    </button>
    <button type="button" class="grade-btn grade-btn--remember" aria-label="Помню">
      <span class="grade-btn__circle" aria-hidden="true">✓</span>
      <span class="grade-btn__label">Помню</span>
    </button>
  `;

  row.querySelector(".grade-btn--forgot")?.addEventListener("click", onForgot);
  row.querySelector(".grade-btn--remember")?.addEventListener("click", onRemember);
  return row;
}
