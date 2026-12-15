import { getAllWords } from "./catalog.js";

/**
 * @param {T[]} list
 * @returns {T[]}
 * @template T
 */
function shuffle(list) {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export class SessionEngine {
  /** @param {import('./progress.js').ProgressStore} progress */
  constructor(progress) {
    this.progress = progress;
    /** @type {import('./catalog.js').Word[]} */
    this.learnQueue = [];
    /** @type {import('./catalog.js').Word[]} */
    this.reviewQueue = [];
    this.translationRevealed = false;
    this.rebuildQueues();
  }

  get currentLearnWord() {
    return this.learnQueue[0] ?? null;
  }

  get currentReviewWord() {
    return this.reviewQueue[0] ?? null;
  }

  get learnRemaining() {
    return this.learnQueue.length;
  }

  get reviewRemaining() {
    return this.reviewQueue.length;
  }

  get learnTotalNew() {
    return getAllWords().filter((word) => !this.progress.isLearned(word.id)).length;
  }

  rebuildQueues() {
    const learned = this.progress.learnedIds;
    const all = getAllWords();
    this.learnQueue = shuffle(all.filter((word) => !learned.has(word.id)));
    this.reviewQueue = shuffle(all.filter((word) => learned.has(word.id)));
    this.translationRevealed = false;
  }

  revealTranslation() {
    this.translationRevealed = true;
  }

  hideTranslation() {
    this.translationRevealed = false;
  }

  gradeLearnRemember() {
    const word = this.currentLearnWord;
    if (!word) return;
    this.progress.markLearned(word.id);
    this.learnQueue.shift();
    this.translationRevealed = false;
  }

  gradeLearnForgot() {
    const word = this.currentLearnWord;
    if (!word) return;
    this.learnQueue.shift();
    this.learnQueue.push(word);
    this.translationRevealed = false;
  }

  gradeReviewRemember() {
    if (!this.currentReviewWord) return;
    this.progress.recordSuccessfulReview();
    this.reviewQueue.shift();
    this.translationRevealed = false;
  }

  gradeReviewForgot() {
    const word = this.currentReviewWord;
    if (!word) return;
    this.progress.unlearn(word.id);
    this.reviewQueue.shift();
    this.translationRevealed = false;
    if (!this.learnQueue.some((item) => item.id === word.id)) {
      this.learnQueue.push(word);
    }
  }
}
