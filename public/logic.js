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
export function validateDeadline(form) {
  const subject = (form.subject || "").trim();
  const title = (form.title || "").trim();
  const note = (form.note || "").trim();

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

// Sample deadlines for demo mode, placed around nowMs so every badge shows up:
// one overdue, one due today, one due soon, and two later in the week.
export function demoDeadlines(nowMs) {
  const now = new Date(nowMs);
  const at = (dayOffset, hour, minute) =>
    new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, hour, minute).getTime();

  // Due today: 11:30 PM tonight, or 45 minutes from now if that time has already passed.
  let todayMs = at(0, 23, 30);
  if (todayMs <= nowMs) {
    todayMs = nowMs + 45 * 60 * 1000;
  }

  return [
    {
      id: "demo-1",
      subject: "Engineering Chemistry",
      title: "Corrosion assignment video",
      note: "Upload the MP4 on the class portal.",
      dueMs: nowMs - 5 * HOUR_MS
    },
    {
      id: "demo-2",
      subject: "DSA using C++",
      title: "Lab file: Experiments 7 to 12",
      note: "Print and get it signed.",
      dueMs: todayMs
    },
    {
      id: "demo-3",
      subject: "Product Development",
      title: "MVP demo video (2 minutes)",
      note: "",
      dueMs: nowMs + 20 * HOUR_MS
    },
    {
      id: "demo-4",
      subject: "Web Development Lab",
      title: "Practical 4: registration form",
      note: "",
      dueMs: at(3, 17, 0)
    },
    {
      id: "demo-5",
      subject: "Mathematics-I",
      title: "Class test: differentiation",
      note: "Units 1 and 2.",
      dueMs: at(5, 10, 0)
    }
  ].sort((a, b) => a.dueMs - b.dueMs);
}
