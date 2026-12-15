import { getAllWords } from "../catalog.js";
import {
  THEME_LABELS,
  THEME_OPTIONS,
  getStoredTheme,
  setStoredTheme,
} from "../theme.js";

/**
 * @param {{
 *   container: HTMLElement,
 *   progress: import('../progress.js').ProgressStore,
 *   onRequestReset: () => void,
 * }} options
 */
export function renderMoreView({ container, progress, onRequestReset }) {
  container.replaceChildren();

  const title = document.createElement("h1");
  title.className = "panel-title";
  title.textContent = "Ещё";
  container.append(title);

  const stack = document.createElement("div");
  stack.className = "settings-stack";

  const themeCard = document.createElement("section");
  themeCard.className = "settings-card";
  const current = getStoredTheme();
  themeCard.innerHTML = `
    <h2>Оформление</h2>
    <span class="settings-label">Тема</span>
    <div class="theme-picker" role="radiogroup" aria-label="Тема">
      ${THEME_OPTIONS.map(
        (option) => `
        <button
          type="button"
          class="theme-option${option === current ? " is-active" : ""}"
          role="radio"
          aria-checked="${option === current}"
          data-theme-option="${option}"
        >${THEME_LABELS[option]}</button>
      `,
      ).join("")}
    </div>
    <p class="settings-note">Можно зафиксировать светлую или тёмную тему либо следовать системе.</p>
  `;
  themeCard.querySelectorAll("[data-theme-option]").forEach((button) => {
    button.addEventListener("click", () => {
      const value = /** @type {import('../theme.js').ThemePreference} */ (
        button.getAttribute("data-theme-option")
      );
      setStoredTheme(value);
      renderMoreView({ container, progress, onRequestReset });
    });
  });

  const dataCard = document.createElement("section");
  dataCard.className = "settings-card";
  dataCard.innerHTML = `
    <h2>Данные</h2>
    <div class="settings-row"><span>Слов в словаре</span><strong>${getAllWords().length}</strong></div>
    <div class="settings-row"><span>Выучено</span><strong>${progress.learnedCount}</strong></div>
    <div class="settings-row">
      <button type="button" class="btn--danger-outline" data-action="reset">Сбросить прогресс</button>
    </div>
  `;
  dataCard.querySelector("[data-action='reset']")?.addEventListener("click", onRequestReset);

  const aboutCard = document.createElement("section");
  aboutCard.className = "settings-card";
  aboutCard.innerHTML = `
    <h2>О приложении</h2>
    <div class="settings-row"><span>Направление</span><strong>RU → SR</strong></div>
    <div class="settings-row"><span>Скрипт</span><strong>Кириллица + латиница</strong></div>
    <p class="settings-note">Частотный минимум сербского с русским переводом. Прогресс хранится только в этом браузере.</p>
    <p class="settings-note">Разработал <a href="https://github.com/gomzyakov" target="_blank" rel="noopener noreferrer">Александр Гомзяков</a>.</p>
    <p class="settings-note">Доступно по лицензии MIT. Репозиторий: <a href="https://github.com/gomzyakov/two-thousand-words" target="_blank" rel="noopener noreferrer">github.com/gomzyakov/two-thousand-words</a>.</p>
  `;

  stack.append(themeCard, dataCard, aboutCard);
  container.append(stack);
}
