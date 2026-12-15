import { getAllWords } from "../catalog.js";

/**
 * @param {{
 *   container: HTMLElement,
 *   progress: import('../progress.js').ProgressStore,
 * }} options
 */
export function renderProgressView({ container, progress }) {
  container.replaceChildren();

  const totalWords = getAllWords().length;
  const learned = progress.learnedCount;
  const percent = totalWords > 0 ? (learned / totalWords) * 100 : 0;

  const title = document.createElement("h1");
  title.className = "panel-title";
  title.textContent = "Прогресс";
  container.append(title);

  const hero = document.createElement("section");
  hero.className = "progress-hero";
  hero.innerHTML = `
    <span class="progress-hero__label">Выучено</span>
    <p class="progress-hero__value">${learned} из ${totalWords}</p>
    <div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(percent)}">
      <div class="progress-bar__fill" style="width: ${percent}%"></div>
    </div>
  `;
  container.append(hero);

  const grid = document.createElement("div");
  grid.className = "stats-grid";
  grid.innerHTML = [
    ["Сегодня выучено", String(progress.learnedTodayCount)],
    ["Повторено сегодня", String(progress.reviewedTodayCount)],
    ["Серия дней", String(progress.streak)],
    ["Осталось новых", String(Math.max(totalWords - learned, 0))],
  ]
    .map(
      ([label, value]) => `
      <article class="stat-card">
        <span class="stat-card__label">${label}</span>
        <p class="stat-card__value">${value}</p>
      </article>
    `,
    )
    .join("");
  container.append(grid);
}
