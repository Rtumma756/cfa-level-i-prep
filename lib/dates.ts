// Local-timezone dates — Dec 4, 2026 UAT fix.
//
// Every date the app records (mock dates, streak days, guide/topic
// completion dates, bite dates, first-pass date) is a LOCAL calendar
// date ("YYYY-MM-DD" in the user's timezone), never UTC.
// `new Date().toISOString()` is UTC, so an evening session — after
// 7pm EST, 8pm EDT — recorded TOMORROW's date: a mock taken Fri Dec 4
// at 7:29pm EST showed up in mock history as 2026-12-05, and the
// streak broke with it (Dec 4 evening counted as Dec 5, so Dec 3's
// streak day was no longer "yesterday" and the streak reset to 1).
// All recording goes through here; the display side already formats
// locally (fmtDate uses toLocaleDateString, daysUntil parses local
// midnight, the study plan builds from local-midnight day starts).
//
// Pure functions only: no React, no storage, so exactly testable. The
// regression suite pins the Dec 4 7:29pm EST case (TZ=America/Toronto).

/** "YYYY-MM-DD" in the LOCAL timezone of the given date. */
export function localDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Today's local calendar date. */
export function todayLocal(now: number = Date.now()): string {
  return localDateStr(new Date(now));
}

/** Yesterday's local calendar date (calendar-day step, DST-safe). */
export function yesterdayLocal(now: number = Date.now()): string {
  const d = new Date(now);
  d.setDate(d.getDate() - 1);
  return localDateStr(d);
}

/**
 * Streak transition for one activity event. Same rules as before —
 * an event on a new day extends the streak when the last streak day
 * was yesterday, otherwise it restarts at 1; an event on the same day
 * as the last streak day changes nothing — but computed on local
 * dates, so an evening session still counts as today.
 */
export function nextStreak(
  streakLast: string,
  streakCount: number,
  today: string,
  yesterday: string
): { streakLast: string; streakCount: number } {
  if (streakLast === today) return { streakLast, streakCount };
  return {
    streakLast: today,
    streakCount: streakLast === yesterday ? streakCount + 1 : 1,
  };
}
