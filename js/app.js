import { loadCatalog } from "./catalog.js";
import { ProgressStore } from "./progress.js";
import { SessionEngine } from "./session.js";
import { applyTheme, watchSystemTheme } from "./theme.js";
import { renderLearnView } from "./ui/learn.js";
import { renderReviewView } from "./ui/review.js";
import { renderProgressView } from "./ui/progress-view.js";
import { renderMoreView } from "./ui/more.js";

/** @typedef {'learn' | 'review' | 'progress' | 'more'} TabId */

const panels = {
  learn: /** @type {HTMLElement} */ (document.getElementById("panel-learn")),
  review: /** @type {HTMLElement} */ (document.getElementById("panel-review")),
  progress: /** @type {HTMLElement} */ (document.getElementById("panel-progress")),
  more: /** @type {HTMLElement} */ (document.getElementById("panel-more")),
};

const tabButtons = /** @type {NodeListOf<HTMLButtonElement>} */ (
  document.querySelectorAll(".tab-btn")
);
const reviewBadge = /** @type {HTMLElement} */ (document.getElementById("review-badge"));
const confirmDialog = /** @type {HTMLElement} */ (document.getElementById("confirm-dialog"));
const confirmResetBtn = /** @type {HTMLButtonElement} */ (document.getElementById("confirm-reset"));

/** @type {TabId} */
let activeTab = "learn";
const progress = new ProgressStore();
/** @type {SessionEngine | null} */
let session = null;

applyTheme();
watchSystemTheme();

async function boot() {
  showLoading(panels.learn, "Загрузка словаря…");

  try {
    await loadCatalog();
  } catch (error) {
    showError(panels.learn, error instanceof Error ? error.message : "Ошибка загрузки");
    return;
  }

  session = new SessionEngine(progress);
  bindTabs();
  bindDialog();
  renderAll();
}

/**
 * @param {HTMLElement} container
 * @param {string} message
 */
function showLoading(container, message) {
  container.innerHTML = `<div class="loading">${message}</div>`;
}

/**
 * @param {HTMLElement} container
 * @param {string} message
 */
function showError(container, message) {
  container.innerHTML = `<div class="error-state">${message}</div>`;
}

function bindTabs() {
  tabButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const tab = /** @type {TabId} */ (button.dataset.tab);
      setActiveTab(tab);
    });
  });
}

function bindDialog() {
  confirmDialog.querySelectorAll("[data-dialog-dismiss]").forEach((el) => {
    el.addEventListener("click", closeResetDialog);
  });
  confirmResetBtn.addEventListener("click", () => {
    if (!session) return;
    progress.resetProgress();
    session.rebuildQueues();
    closeResetDialog();
    renderAll();
  });
}

function openResetDialog() {
  confirmDialog.hidden = false;
}

function closeResetDialog() {
  confirmDialog.hidden = true;
}

/** @param {TabId} tab */
function setActiveTab(tab) {
  activeTab = tab;

  tabButtons.forEach((button) => {
    const selected = button.dataset.tab === tab;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-selected", String(selected));
  });

  /** @type {TabId[]} */
  const ids = ["learn", "review", "progress", "more"];
  ids.forEach((id) => {
    const panel = panels[id];
    const isActive = id === tab;
    panel.classList.toggle("is-active", isActive);
    panel.hidden = !isActive;
  });

  if (session) {
    if (tab === "learn" && session.learnQueue.length === 0 && session.learnTotalNew > 0) {
      session.rebuildQueues();
    }
    if (tab === "review" && session.reviewQueue.length === 0 && progress.learnedCount > 0) {
      session.rebuildQueues();
    }
  }

  renderAll();
}

function renderAll() {
  if (!session) return;

  renderLearnView({
    container: panels.learn,
    progress,
    session,
    onChange: renderAll,
  });

  renderReviewView({
    container: panels.review,
    progress,
    session,
    onChange: renderAll,
    onGoLearn: () => setActiveTab("learn"),
  });

  renderProgressView({
    container: panels.progress,
    progress,
  });

  renderMoreView({
    container: panels.more,
    progress,
    onRequestReset: openResetDialog,
  });

  updateReviewBadge();
}

function updateReviewBadge() {
  const count = progress.learnedCount;
  if (count > 0) {
    reviewBadge.hidden = false;
    reviewBadge.textContent = String(count);
  } else {
    reviewBadge.hidden = true;
  }
}

boot();
