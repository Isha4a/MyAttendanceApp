/**
 * predictorService.js
 * Implements SRS FR-3: 75% Attendance & Bunk Predictor Engine
 *
 * Formulas:
 *  - Live percentage:            P = (present / total) * 100
 *  - Deficit (below target):     smallest integer x >= 0 such that
 *                                     (present + x) / (total + x) >= target
 *                                 => x = ceil( (target*total - present) / (1 - target) )
 *  - Surplus (at/above target):  largest integer y >= 0 such that
 *                                     present / (total + y) >= target
 *                                 => y = floor( present / target - total )
 *  - Holiday integration (FR-3.4): "future classes" used to sanity-check whether
 *    recovery is even achievable are counted from ClassSession rows that are
 *    SCHEDULED and whose date does NOT fall on a row in the Holiday table.
 */

const TARGET_PERCENTAGE = Number(process.env.TARGET_ATTENDANCE_PERCENTAGE || 75) / 100;

/**
 * @param {number} present - classes attended (LATE counts as present per SRS assumption; adjust if your policy differs)
 * @param {number} total - classes conducted so far
 */
function calculatePercentage(present, total) {
  if (total === 0) return 100; // no classes held yet — nothing to be deficient about
  return Number(((present / total) * 100).toFixed(2));
}

function calculateDeficit(present, total, target = TARGET_PERCENTAGE) {
  // classes needed, attending every one, to climb back to target
  const numerator = target * total - present;
  if (numerator <= 0) return 0;
  return Math.ceil(numerator / (1 - target));
}

function calculateSurplus(present, total, target = TARGET_PERCENTAGE) {
  // classes that can still be skipped while staying at/above target
  const raw = present / target - total;
  return Math.max(0, Math.floor(raw));
}

/**
 * FR-3.4: cross-reference remaining scheduled classes against holidays,
 * so we can tell the student whether their recovery is actually achievable
 * before the semester's remaining sessions run out.
 *
 * @param {Array<{scheduledAt: Date, status: string}>} futureSessions
 * @param {Array<{date: Date}>} holidays
 */
function countAchievableFutureClasses(futureSessions, holidays) {
  const holidayDates = new Set(holidays.map((h) => h.date.toISOString().slice(0, 10)));
  return futureSessions.filter((s) => {
    const day = new Date(s.scheduledAt).toISOString().slice(0, 10);
    return s.status === 'SCHEDULED' && !holidayDates.has(day);
  }).length;
}

/**
 * Full predictor result for one student in one course.
 */
function buildPredictorReport({ present, total, futureSessions = [], holidays = [] }) {
  const percentage = calculatePercentage(present, total);
  const targetPct = TARGET_PERCENTAGE * 100;
  const remainingClasses = countAchievableFutureClasses(futureSessions, holidays);

  if (percentage < targetPct) {
    const required = calculateDeficit(present, total);
    return {
      status: 'DEFICIT',
      percentage,
      message: `Attend ${required} more class${required === 1 ? '' : 'es'} in a row to reach ${targetPct}%.`,
      classesRequired: required,
      achievable: required <= remainingClasses,
      remainingScheduledClasses: remainingClasses,
    };
  }

  const safeToSkip = calculateSurplus(present, total);
  return {
    status: 'SURPLUS',
    percentage,
    message: `Safe to skip ${safeToSkip} class${safeToSkip === 1 ? '' : 'es'} and stay at/above ${targetPct}%.`,
    classesSafeToSkip: safeToSkip,
    remainingScheduledClasses: remainingClasses,
  };
}

module.exports = {
  TARGET_PERCENTAGE,
  calculatePercentage,
  calculateDeficit,
  calculateSurplus,
  countAchievableFutureClasses,
  buildPredictorReport,
};
