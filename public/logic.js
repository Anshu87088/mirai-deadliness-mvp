// Pure rules for the app. No browser or Firebase calls here, so the tests can run in Node.

export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

export const LIMITS = { subject: 60, title: 120, note: 200 };

// "2026-12-04" for the local calendar day of a Date.
export function localDayKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// Badge for one deadline: "overdue", "today", "soon", or null.
// Overdue comes first, then due today. "Soon" means due within the next 24 hours.
export function badgeFor(dueMs, nowMs) {
  if (dueMs < nowMs) {
    return "overdue";
  }
  if (localDayKey(new Date(dueMs)) === localDayKey(new Date(nowMs))) {
    return "today";
  }
  if (dueMs - nowMs <= DAY_MS) {
    return "soon";
  }
  return null;
}

// Counts for the daily summary: how many pending items are overdue and how many are due today.
export function summaryCounts(pending, nowMs) {
  let overdue = 0;
  let dueToday = 0;
  for (const item of pending) {
    const badge = badgeFor(item.dueMs, nowMs);
    if (badge === "overdue") {
      overdue += 1;
    }
    if (badge === "today") {
      dueToday += 1;
    }
  }
  return { overdue, dueToday };
}

// Removes completed items and sorts the rest by due time, earliest first.
export function pendingSorted(deadlines, completedIds) {
  return deadlines
    .filter((item) => !completedIds.includes(item.id))
    .sort((a, b) => a.dueMs - b.dueMs);
}

// True from hoursBefore hours before the due time, until the due time itself.
export function inReminderWindow(dueMs, nowMs, hoursBefore) {
  return nowMs >= dueMs - hoursBefore * HOUR_MS && nowMs < dueMs;
}

// Checks the form values. Returns { value } when valid, or { error } with a message for the user.
export function validateDeadline(form, expectedPasscode) {
  const passcode = (form.passcode || "").trim();
  const subject = (form.subject || "").trim();
  const title = (form.title || "").trim();
  const note = (form.note || "").trim();

  if (passcode !== expectedPasscode) {
    return { error: "Wrong class passcode." };
  }
  if (subject.length < 1 || subject.length > LIMITS.subject) {
    return { error: `Subject must be 1 to ${LIMITS.subject} characters.` };
  }
  if (title.length < 1 || title.length > LIMITS.title) {
    return { error: `Title must be 1 to ${LIMITS.title} characters.` };
  }
  if (!form.date || !form.time) {
    return { error: "Pick a due date and a due time." };
  }
  const dueMs = new Date(`${form.date}T${form.time}`).getTime();
  if (Number.isNaN(dueMs)) {
    return { error: "The due date or time is not valid." };
  }
  if (note.length > LIMITS.note) {
    return { error: `Note must be ${LIMITS.note} characters or fewer.` };
  }
  return { value: { subject, title, dueMs, note } };
}
