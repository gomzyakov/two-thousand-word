const KEYS = {
  learnedIds: "progress.learnedIds",
  reviewedTodayCount: "progress.reviewedTodayCount",
  learnedTodayCount: "progress.learnedTodayCount",
  dayStamp: "progress.dayStamp",
  streak: "progress.streak",
  lastActiveDay: "progress.lastActiveDay",
};

function todayStamp(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * @param {string} stamp
 * @returns {Date | null}
 */
function dateFromStamp(stamp) {
  const parts = stamp.split("-").map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

function dayGap(fromStamp, toStamp) {
  const from = dateFromStamp(fromStamp);
  const to = dateFromStamp(toStamp);
  if (!from || !to) return 0;
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

export class ProgressStore {
  constructor(storage = localStorage) {
    this.storage = storage;
    /** @type {Set<string>} */
    this.learnedIds = new Set(JSON.parse(storage.getItem(KEYS.learnedIds) || "[]"));
    this.reviewedTodayCount = Number(storage.getItem(KEYS.reviewedTodayCount) || 0);
    this.learnedTodayCount = Number(storage.getItem(KEYS.learnedTodayCount) || 0);
    this.streak = Number(storage.getItem(KEYS.streak) || 0);
    this.rollDayIfNeeded();
  }

  get learnedCount() {
    return this.learnedIds.size;
  }

  /** @param {string} id */
  isLearned(id) {
    return this.learnedIds.has(id);
  }

  /** @param {string} id */
  markLearned(id) {
    this.rollDayIfNeeded();
    if (this.learnedIds.has(id)) return;
    this.learnedIds.add(id);
    this.learnedTodayCount += 1;
    this.touchActivity();
    this.persist();
  }

  /** @param {string} id */
  unlearn(id) {
    this.rollDayIfNeeded();
    if (!this.learnedIds.delete(id)) return;
    this.persist();
  }

  recordSuccessfulReview() {
    this.rollDayIfNeeded();
    this.reviewedTodayCount += 1;
    this.touchActivity();
    this.persist();
  }

  resetProgress() {
    this.learnedIds = new Set();
    this.reviewedTodayCount = 0;
    this.learnedTodayCount = 0;
    this.streak = 0;
    this.storage.removeItem(KEYS.lastActiveDay);
    this.storage.setItem(KEYS.dayStamp, todayStamp());
    this.persist();
  }

  rollDayIfNeeded() {
    const today = todayStamp();
    const stored = this.storage.getItem(KEYS.dayStamp);
    if (stored === today) return;

    this.reviewedTodayCount = 0;
    this.learnedTodayCount = 0;
    this.storage.setItem(KEYS.dayStamp, today);
    this.storage.setItem(KEYS.reviewedTodayCount, "0");
    this.storage.setItem(KEYS.learnedTodayCount, "0");
  }

  touchActivity() {
    const today = todayStamp();
    const last = this.storage.getItem(KEYS.lastActiveDay);

    if (last === today) return;

    if (last) {
      const gap = dayGap(last, today);
      if (gap === 1) {
        this.streak = Math.max(this.streak, 0) + 1;
      } else if (gap > 1) {
        this.streak = 1;
      } else {
        this.streak = Math.max(this.streak, 1);
      }
    } else {
      this.streak = Math.max(this.streak, 1);
    }

    this.storage.setItem(KEYS.lastActiveDay, today);
    this.storage.setItem(KEYS.streak, String(this.streak));
  }

  persist() {
    this.storage.setItem(KEYS.learnedIds, JSON.stringify([...this.learnedIds].sort()));
    this.storage.setItem(KEYS.reviewedTodayCount, String(this.reviewedTodayCount));
    this.storage.setItem(KEYS.learnedTodayCount, String(this.learnedTodayCount));
    this.storage.setItem(KEYS.streak, String(this.streak));
    this.storage.setItem(KEYS.dayStamp, todayStamp());
  }
}
